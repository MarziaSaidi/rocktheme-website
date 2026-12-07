/** Web copies of the approved Blender assets; masters remain unchanged. */
import { mkdir, stat, writeFile } from "node:fs/promises";
import { NodeIO, getBounds } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, weld, simplify, prune, meshopt } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

// Shared leaf UVs follow the original thirteen-vertex lobed leaf fan.
const leafOutline = [
  [0, 0.13],
  [0, -0.46],
  [-0.17, -0.22],
  [-0.46, -0.06],
  [-0.41, 0.19],
  [-0.2, 0.13],
  [-0.22, 0.48],
  [0, 0.78],
  [0.22, 0.48],
  [0.2, 0.13],
  [0.41, 0.19],
  [0.46, -0.06],
  [0.17, -0.22],
];
const leafPalette = {
  "Ivy • forest": [0.025, 0.06, 0.004, 1],
  "Ivy • green": [0.065, 0.14, 0.008, 1],
  "Ivy • new growth": [0.12, 0.23, 0.01, 1],
  "Ivy • shade": [0.014, 0.028, 0.003, 1],
};
const resolution = 256;
const pixels = Buffer.alloc(resolution * resolution * 3);
const segments = [
  [0, -0.46, 0, 0.78],
  [0, -0.18, -0.46, -0.06],
  [0, -0.18, 0.46, -0.06],
  [0, 0.04, -0.41, 0.19],
  [0, 0.04, 0.41, 0.19],
  [0, 0.24, -0.22, 0.48],
  [0, 0.24, 0.22, 0.48],
];
for (let y = 0; y < resolution; y++)
  for (let x = 0; x < resolution; x++) {
    const u = x / (resolution - 1) - 0.5,
      v = 0.78 - (y / (resolution - 1)) * 1.24;
    let distance = 1;
    for (const [ax, ay, bx, by] of segments) {
      const dx = bx - ax,
        dy = by - ay;
      const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy)));
      distance = Math.min(distance, Math.hypot(u - ax - t * dx, v - ay - t * dy));
    }
    const grain = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    const mottle = Math.sin(x * 0.047 + Math.sin(y * 0.08)) * Math.sin(y * 0.066);
    const tone = Math.round(
      211 +
        mottle * 17 +
        (grain - Math.floor(grain) - 0.5) * 9 +
        Math.exp(-distance * 180) * 22 -
        Math.abs(u) * 22,
    );
    pixels.fill(
      Math.max(0, Math.min(255, tone)),
      (y * resolution + x) * 3,
      (y * resolution + x + 1) * 3,
    );
  }
const leafImage = await sharp(pixels, {
  raw: { width: resolution, height: resolution, channels: 3 },
})
  .png()
  .toBuffer();

function refineMaterials(doc) {
  const texture = doc
    .createTexture("Ivy leaf surface • veins and mottling")
    .setImage(leafImage)
    .setMimeType("image/png");
  for (const material of doc.getRoot().listMaterials()) {
    const name = material.getName();
    if (name.includes("Original arch")) material.setBaseColorFactor([0.2, 0.2, 0.2, 1]);
    if (leafPalette[name])
      material
        .setBaseColorFactor(leafPalette[name])
        .setBaseColorTexture(texture)
        .setRoughnessFactor(0.62);
    if (name === "Leaf veins") material.setBaseColorFactor([0.065, 0.105, 0.012, 1]);
    if (name === "Fern pinnae") material.setBaseColorFactor([0.043, 0.085, 0.009, 1]);
    if (name === "Moss in joints") material.setBaseColorFactor([0.033, 0.052, 0.009, 1]);
  }
  for (const mesh of doc.getRoot().listMeshes()) {
    if (!mesh.getName().startsWith("Ivy leaf geometry")) continue;
    for (const primitive of mesh.listPrimitives()) {
      const count = primitive.getAttribute("POSITION").getCount();
      if (count % 13 !== 0) throw new Error("Leaf source topology changed; recheck UV mapping.");
      const indices = primitive.getIndices().getArray();
      for (let i = 0; i < indices.length; i += 36) {
        const start = (i / 36) * 13;
        if (indices[i] !== start || indices[i + 1] !== start + 1 || indices[i + 2] !== start + 2)
          throw new Error("Leaf fan order changed.");
      }
      const uv = new Float32Array(count * 2);
      for (let i = 0; i < count; i++) {
        const [x, y] = leafOutline[i % 13];
        uv[i * 2] = x + 0.5;
        uv[i * 2 + 1] = (0.78 - y) / 1.24;
      }
      primitive.setAttribute(
        "TEXCOORD_0",
        doc
          .createAccessor()
          .setType("VEC2")
          .setArray(uv)
          .setBuffer(primitive.getAttribute("POSITION").getBuffer()),
      );
    }
  }
}
/** Extend only the rear half of the foundation/paving. Front edge, width,
 * height and front architecture remain unchanged. Rear supports and roof
 * follow the separately authorized rear-edge alignment. */
function extendBaseBackward(doc, variant) {
  let changedVertices = 0;
  const depthFactor = 1.5;
  const rearPierX = variant === "mobile" ? 3.18 : 6.28;
  const rearPierZ = variant === "mobile" ? -1.52 : -2.32;
  const pierShift = (-(variant === "mobile" ? 4.22 : 5.82) / 2) * (depthFactor - 1);
  const rearBeamZ = variant === "mobile" ? -1.53 : -2.33;
  const roofDepthFactor = (rearPierZ + pierShift) / rearBeamZ;
  let movedRearVertices = 0,
    extendedRoofVertices = 0;
  for (const mesh of doc.getRoot().listMeshes())
    for (const primitive of mesh.listPrimitives()) {
      const name = primitive.getMaterial()?.getName() ?? "";
      const masonry = name.includes("Original arch") || name.includes("closed cores");
      const position = primitive.getAttribute("POSITION"),
        points = position.getArray();
      const count = position.getCount(),
        parent = Int32Array.from({ length: count }, (_, i) => i);
      const find = (i) => {
        while (parent[i] !== i) {
          parent[i] = parent[parent[i]];
          i = parent[i];
        }
        return i;
      };
      const join = (a, b) => {
        parent[find(a)] = find(b);
      };
      const seams = new Map();
      for (let i = 0; i < count; i++) {
        const key = [0, 1, 2].map((a) => Math.round(points[i * 3 + a] * 1e5)).join(",");
        if (seams.has(key)) join(i, seams.get(key));
        else seams.set(key, i);
      }
      const indices = primitive.getIndices().getArray();
      for (let i = 0; i < indices.length; i += 3) {
        join(indices[i], indices[i + 1]);
        join(indices[i], indices[i + 2]);
      }
      const highest = new Map();
      for (let i = 0; i < count; i++)
        highest.set(find(i), Math.max(highest.get(find(i)) ?? -Infinity, points[i * 3 + 1]));
      const boxes = new Map();
      for (let i = 0; i < count; i++) {
        const id = find(i);
        let box = boxes.get(id);
        if (!box) {
          box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
          boxes.set(id, box);
        }
        for (let axis = 0; axis < 3; axis++) {
          box[axis] = Math.min(box[axis], points[i * 3 + axis]);
          box[axis + 3] = Math.max(box[axis + 3], points[i * 3 + axis]);
        }
      }
      const rearPiers = new Set(),
        roof = new Set();
      for (const [id, box] of boxes) {
        const x = (box[0] + box[3]) / 2,
          z = (box[2] + box[5]) / 2;
        if (
          Math.abs(Math.abs(x) - rearPierX) < 0.95 &&
          Math.abs(z - rearPierZ) < 0.85 &&
          box[4] > 0.74 &&
          box[4] < 8.93 &&
          box[3] - box[0] < 1.8 &&
          box[5] - box[2] < 1.8
        )
          rearPiers.add(id);
        else if (masonry && box[1] >= 8.7 && box[4] > 8.93) roof.add(id);
      }
      const normal = primitive.getAttribute("NORMAL"),
        normals = normal?.getArray();
      const tangent = primitive.getAttribute("TANGENT"),
        tangents = tangent?.getArray();
      for (let i = 0; i < count; i++) {
        const id = find(i);
        if (rearPiers.has(id)) {
          points[i * 3 + 2] += pierShift;
          movedRearVertices++;
          continue;
        }
        if (points[i * 3 + 2] >= 0) continue;
        let factor;
        if (masonry && highest.get(id) < 0.74) {
          factor = depthFactor;
          changedVertices++;
        } else if (roof.has(id)) {
          factor = roofDepthFactor;
          extendedRoofVertices++;
        } else continue;
        points[i * 3 + 2] *= factor;
        if (normals) {
          const x = normals[i * 3],
            y = normals[i * 3 + 1],
            z = normals[i * 3 + 2] / factor;
          const length = Math.hypot(x, y, z) || 1;
          normals.set([x / length, y / length, z / length], i * 3);
        }
        if (tangents) {
          const x = tangents[i * 4],
            y = tangents[i * 4 + 1],
            z = tangents[i * 4 + 2] * factor;
          const length = Math.hypot(x, y, z) || 1;
          tangents.set([x / length, y / length, z / length], i * 4);
        }
      }
      position.setArray(points);
      if (normals) normal.setArray(normals);
      if (tangents) tangent.setArray(tangents);
    }
  return {
    rearBaseDepthFactor: depthFactor,
    changedBaseVertices: changedVertices,
    rearPierShift: pierShift,
    rearPierZ: rearPierZ + pierShift,
    rearRoofDepthFactor: roofDepthFactor,
    movedRearVertices,
    extendedRoofVertices,
  };
}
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
  refineMaterials(doc);
  const previous = await io.read(`public/assets/pavilions/pavilion-${variant}.glb`);
  const previousScene = previous.getRoot().listScenes()[0];
  const fitBounds = previousScene.getExtras().pavilionFitBounds ?? getBounds(previousScene);
  doc
    .getRoot()
    .listScenes()[0]
    .setExtras({ ...doc.getRoot().listScenes()[0].getExtras(), pavilionFitBounds: fitBounds });
  const baseExtension = extendBaseBackward(doc, variant);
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
    ...baseExtension,
    leafSurface: "UV-mapped veins and mottling, olive palette",
  };
  report.push(result);
  console.log(JSON.stringify(result));
}
await writeFile("public/assets/pavilions/manifest.json", JSON.stringify(report, null, 2));
