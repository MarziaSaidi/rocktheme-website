import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { Box3, Group, Texture, Vector3, SkinnedMesh } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createBuilderAnimation } from "../src/cabin/builderAnimation";

test("supplied builder gait loops without root travel and stays grounded", async () => {
  const bytes = await readFile("public/assets/cabin/characters/builder.glb");
  // Node has no image decoder. Browser smoke tests exercise the real textures.
  const loader = new GLTFLoader();
  loader.register(() => ({ name: "test-textures", loadTexture: async () => new Texture() }));
  const gltf = await loader.parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    "",
  );
  assert.equal(gltf.animations.length, 1);
  const model = gltf.scene;
  const bounds = new Box3().setFromObject(model, true);
  const scale = 1.65 / (bounds.max.y - bounds.min.y);
  model.scale.setScalar(scale);
  model.position.y = -bounds.min.y * scale;
  const actor = new Group();
  actor.add(model);
  const animation = createBuilderAnimation(model, gltf.animations[0]!, scale);
  assert.ok(animation.speed > 0.5 && animation.speed < 1.5);
  const hips = model.getObjectByName("mixamorigHips")!;
  assert.ok(hips);
  const start = hips.position.clone();
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < 900; i++) {
    animation.update(1 / 60, 1);
    actor.position.x = i / 120;
    actor.rotation.y = i / 100;
    animation.ground(actor, () => 0);
    minY = Math.min(minY, actor.position.y);
    maxY = Math.max(maxY, actor.position.y);
    assert.ok(Math.hypot(hips.position.x - start.x, hips.position.z - start.z) < 0.07);
    assert.ok(Math.abs(actor.position.y) < 0.3, `height drift ${actor.position.y}`);
  }
  // Check actual boot/mesh vertices, not just the grounding helper's samples.
  let bottom = Infinity;
  const vertex = new Vector3();
  actor.updateMatrixWorld(true);
  model.traverse((node) => {
    if (!(node instanceof SkinnedMesh)) return;
    for (let i = 0; i < node.geometry.attributes.position!.count; i++) {
      node.getVertexPosition(i, vertex).applyMatrix4(node.matrixWorld);
      bottom = Math.min(bottom, vertex.y);
    }
  });
  assert.ok(Math.abs(bottom) < 0.06, `boot ground error ${bottom}`);
  const paused = hips.position.clone();
  animation.update(2, 0);
  assert.ok(hips.position.distanceTo(paused) < 1e-6);
  console.log({ speed: animation.speed, duration: animation.duration, minY, maxY, bottom });
  animation.dispose();
});
