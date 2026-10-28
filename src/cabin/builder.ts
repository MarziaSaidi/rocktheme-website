import { Box3, Group, Mesh, Quaternion, Raycaster, Texture, Vector3, type Object3D } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import { createBuilderAnimation } from "./builderAnimation";
import { createCollider } from "./collision";
import { BLOCK } from "./paths";

export const BUILDER_ASSET = "/assets/cabin/characters/builder.glb";

/** One actor, owned by the world. No timers, RAFs, material replacement or cloned rigs. */
export async function loadBuilder(
  scene: Object3D,
  trees: ReadonlyArray<readonly [number, number, number]>,
  heightAt: (x: number, z: number) => number,
  mobile: boolean,
) {
  const gltf = await new GLTFLoader().loadAsync(BUILDER_ASSET);
  const model = gltf.scene;
  const actor = new Group();
  actor.name = "Cabin builder";
  actor.userData.kind = "prop";
  actor.add(model);
  model.updateMatrixWorld(true);
  const bounds = new Box3().setFromObject(model, true);
  const scale = 1.65 / (bounds.max.y - bounds.min.y);
  model.scale.setScalar(scale);
  model.position.set(
    -(bounds.min.x + bounds.max.x) * 0.5 * scale,
    -bounds.min.y * scale,
    -(bounds.min.z + bounds.max.z) * 0.5 * scale,
  );
  model.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.castShadow = !mobile;
    node.receiveShadow = true;
    // Animated bounds otherwise retain the bind pose and can cull moving limbs.
    node.frustumCulled = false;
  });

  // Use actual scenery triangles as well as the world's obstacle footprints.
  // All clearance sampling happens once, before the actor enters the scene.
  scene.updateMatrixWorld(true);
  const solids: Object3D[] = [];
  scene.traverse((node) => {
    if (!(node instanceof Mesh) || !node.visible) return;
    for (let parent: Object3D | null = node; parent; parent = parent.parent) {
      if (parent.userData.kind === "ground") return;
    }
    solids.push(node);
  });
  const solidBounds = solids.map((object) => ({ object, box: new Box3().setFromObject(object) }));
  const collider = createCollider(trees, 0.5);
  const probe = new Vector3();
  const ray = new Raycaster();
  const up = new Vector3(0, 1, 0);
  const clear = (a: Vector3, b: Vector3) => {
    const length = a.distanceTo(b);
    const steps = Math.max(1, Math.ceil(length / 0.15));
    for (let i = 0; i <= steps; i++) {
      probe.lerpVectors(a, b, i / steps);
      const x = probe.x;
      const z = probe.z;
      collider.resolve(probe);
      if (Math.hypot(probe.x - x, probe.z - z) > 0.001) return false;
      // Vertical rays at a capsule's centre and perimeter detect steps, rocks,
      // branches and props without treating the snow itself as an obstacle.
      for (let k = 0; k < 9; k++) {
        const angle = (k * Math.PI) / 4;
        const px = x + (k === 8 ? 0 : Math.cos(angle) * 0.45);
        const pz = z + (k === 8 ? 0 : Math.sin(angle) * 0.45);
        ray.set(probe.set(px, heightAt(px, pz) + 0.08, pz), up);
        ray.far = 1.65;
        const nearby = solidBounds
          .filter(
            ({ box }) =>
              px >= box.min.x &&
              px <= box.max.x &&
              pz >= box.min.z &&
              pz <= box.max.z &&
              box.max.y >= ray.ray.origin.y &&
              box.min.y <= ray.ray.origin.y + ray.far,
          )
          .map(({ object }) => object);
        if (ray.intersectObjects(nearby, false).length) return false;
      }
    }
    return true;
  };
  // Derive a perimeter from the same cabin/porch bounds used by visitor routing.
  const margin = 1.2;
  const points = [
    new Vector3(BLOCK.minX - margin, 0, BLOCK.maxZ + margin),
    new Vector3(BLOCK.maxX + margin, 0, BLOCK.maxZ + margin),
    new Vector3(BLOCK.maxX + margin, 0, BLOCK.minZ - margin),
    new Vector3(BLOCK.minX - margin, 0, BLOCK.minZ - margin),
  ];
  const safe = points.filter((p) => clear(p, p));
  const edges = safe.map((a) => safe.map((b) => a !== b && clear(a, b)));
  const start = safe.findIndex((_, i) => edges[i]!.some(Boolean));
  const initial = safe[Math.max(0, start)];
  if (initial) {
    actor.position.copy(initial);
    actor.position.y = heightAt(initial.x, initial.z);
    scene.add(actor);
  }

  const source = gltf.animations.find((clip) => /walk/i.test(clip.name)) ?? gltf.animations[0];
  const animation = source ? createBuilderAnimation(model, source, scale) : null;
  const speed = animation?.speed ?? 0;
  animation?.ground(actor, heightAt);
  const direction = new Vector3();
  const rotation = new Quaternion();
  let current = Math.max(0, start);
  let target = current;
  let previous = -1;
  let pause = 1.5;
  let pace = 0;
  performance.mark(animation ? "cabin:builder-animated" : "cabin:builder-no-animation", {
    detail: {
      position: actor.position.toArray(),
      safePoints: safe.length,
      visible: actor.parent !== null,
      speed,
      duration: animation?.duration,
      routes: edges,
    },
  });

  return {
    update(delta: number) {
      // A rig without a clip must never glide through the world in a fixed pose.
      if (!animation || !initial) return;
      if (pause > 0) {
        pause -= delta;
        if (pause <= 0) {
          const choices = safe.map((_, i) => i).filter((i) => edges[current]![i]);
          const onward = choices.filter((index) => index !== previous);
          const next = onward.length ? onward : choices;
          target = next[Math.floor(Math.random() * next.length)] ?? current;
        }
      }
      const destination = safe[target]!;
      direction.subVectors(destination, actor.position).setY(0);
      const distance = direction.length();
      const moving = pause <= 0 && distance > 0.01;
      if (moving) {
        rotation.setFromAxisAngle(up, Math.atan2(direction.x, direction.z));
        actor.quaternion.rotateTowards(rotation, delta * 2.5);
      }
      // Turn on the spot before starting a new leg; then ease into the gait.
      const aligned = actor.quaternion.angleTo(rotation) < 0.12;
      const desired = moving && aligned ? Math.min(1, distance / 0.4) : 0;
      pace += (desired - pace) * (1 - Math.exp(-delta * 6));
      const step = Math.min(distance, speed * pace * delta);
      if (moving) actor.position.addScaledVector(direction, step / distance);
      actor.position.y = heightAt(actor.position.x, actor.position.z);
      animation.update(delta, moving ? pace : 0);
      animation.ground(actor, heightAt);
      if (moving && distance - step < 0.01) {
        previous = current;
        current = target;
        pause = 1.5 + Math.random() * 2;
        if (process.env.NODE_ENV !== "production") {
          performance.mark("cabin:builder-arrival", {
            detail: {
              position: actor.position.toArray(),
              target: current,
              pause,
            },
          });
        }
      }
    },
    dispose() {
      animation?.dispose();
      actor.removeFromParent();
      const resources = new Set<{ dispose(): void }>();
      model.traverse((node) => {
        if (!(node instanceof Mesh)) return;
        resources.add(node.geometry);
        for (const material of [node.material].flat()) {
          resources.add(material);
          for (const value of Object.values(material)) {
            if (value instanceof Texture) {
              resources.add(value);
              const bitmap = value.source.data;
              if (typeof ImageBitmap !== "undefined" && bitmap instanceof ImageBitmap)
                bitmap.close();
            }
          }
        }
        if ("skeleton" in node) resources.add((node as import("three").SkinnedMesh).skeleton);
      });
      resources.forEach((resource) => resource.dispose());
    },
  };
}
