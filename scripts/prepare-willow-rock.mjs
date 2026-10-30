/** Retain the scanned stone's maps while reducing repeated bank geometry. */
import { NodeIO } from "@gltf-transform/core";
import { simplify } from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";

await MeshoptSimplifier.ready;
const io = new NodeIO();
const document = await io.read("public/assets/rocks/footer-rock.glb");
await document.transform(simplify({ simplifier: MeshoptSimplifier, ratio: 0.22, error: 0.008 }));
await io.write("public/assets/willow/river-rock.glb", document);
