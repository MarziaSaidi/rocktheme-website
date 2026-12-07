/** Web copies of the approved Blender assets; masters remain unchanged. */
import { mkdir, stat, writeFile } from "node:fs/promises";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, weld, simplify, prune, meshopt } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
await mkdir("public/assets/pavilions", { recursive: true });
const report = [];
for (const [variant, source] of [
  ["desktop", "assets-src/ivy-pavilion/ivy-stone-pavilion.glb"],
  ["mobile", "assets-src/ivy-pavilion-mobile/ivy-stone-pavilion-mobile.glb"],
]) {
  const doc = await io.read(source);
  const count = () =>
    doc
      .getRoot()
      .listMeshes()
      .flatMap((m) => m.listPrimitives())
      .reduce((n, p) => n + p.getIndices().getCount() / 3, 0);
  const originalTriangles = count();
  await doc.transform(
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio: 0.48, error: 0.0005 }),
    dedup(),
    prune(),
    meshopt({ encoder: MeshoptEncoder, level: "high", quantizePosition: 16, quantizeTexcoord: 14 }),
  );
  const destination = `public/assets/pavilions/pavilion-${variant}.glb`;
  await io.write(destination, doc);
  const stone = doc
    .getRoot()
    .listMaterials()
    .find((m) => m.getName().includes("Original arch"));
  const result = {
    variant,
    source,
    destination,
    sourceBytes: (await stat(source)).size,
    webBytes: (await stat(destination)).size,
    originalTriangles,
    webTriangles: count(),
    stoneFactor: stone.getBaseColorFactor(),
  };
  report.push(result);
  console.log(JSON.stringify(result));
}
await writeFile("public/assets/pavilions/manifest.json", JSON.stringify(report, null, 2));
