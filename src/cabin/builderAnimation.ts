import {
  AnimationClip,
  AnimationMixer,
  Quaternion,
  SkinnedMesh,
  Vector3,
  type Object3D,
} from "three";

/** Prepare a repeatable gait from the supplied take; keep the source clip intact. */
export function createBuilderAnimation(model: Object3D, source: AnimationClip, scale: number) {
  const clip = source.clone();
  const hips = clip.tracks.find((track) => /hips\.position$/i.test(track.name));
  const stride = new Vector3();
  if (hips) {
    const last = hips.values.length - 3;
    stride.set(hips.values[last]! - hips.values[0]!, 0, hips.values[last + 2]! - hips.values[2]!);
  }
  const speed = (stride.length() * scale) / clip.duration || 0.8;
  // This export advances in +Z with some lateral drift. World movement owns
  // translation; retain only bounded lateral sway around the authored trajectory.
  for (const track of clip.tracks) {
    if (!/(hips|root).*\.position$/i.test(track.name)) continue;
    const values = track.values;
    const last = values.length - 3;
    const x = values[0]!;
    const z = values[2]!;
    const dx = values[last]! - x;
    const dz = values[last + 2]! - z;
    for (let i = 0; i < track.times.length; i++) {
      const t = track.times[i]! / clip.duration;
      values[i * 3] = x + Math.max(-0.025, Math.min(0.025, values[i * 3]! - x - dx * t));
      values[i * 3 + 2] = z + Math.max(-0.025, Math.min(0.025, values[i * 3 + 2]! - z - dz * t));
    }
  }
  // The generated take isn't perfectly cyclic. Blend its final 0.2 seconds
  // into the starting pose, including quaternion shortest-path interpolation.
  const from = new Quaternion();
  const to = new Quaternion();
  for (const track of clip.tracks) {
    const size = track.getValueSize();
    for (let i = 0; i < track.times.length; i++) {
      const t = (track.times[i]! - (clip.duration - 0.2)) / 0.2;
      if (t <= 0) continue;
      const blend = Math.min(1, t * t * (3 - 2 * t));
      const offset = i * size;
      if (track.name.endsWith(".quaternion")) {
        from.fromArray(track.values, offset);
        to.fromArray(track.values, 0);
        from.slerp(to, blend).toArray(track.values, offset);
      } else {
        for (let k = 0; k < size; k++) {
          track.values[offset + k] =
            track.values[offset + k]! * (1 - blend) + track.values[k]! * blend;
        }
      }
    }
  }
  const mixer = new AnimationMixer(model);
  const action = mixer.clipAction(clip).play();
  mixer.update(0);
  model.updateWorldMatrix(true, true);

  // Sample the original boot vertices, rather than a bind-pose bounding box.
  // A bounded number of skinning operations keeps this cheap on phones.
  const soles: Array<{ mesh: SkinnedMesh; indices: number[] }> = [];
  const vertex = new Vector3();
  model.traverse((node) => {
    if (!(node instanceof SkinnedMesh)) return;
    const positions = node.geometry.attributes.position!;
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < positions.count; i++) {
      vertex.fromBufferAttribute(positions, i).applyMatrix4(node.matrixWorld);
      min = Math.min(min, vertex.y);
      max = Math.max(max, vertex.y);
    }
    const candidates: number[] = [];
    for (let i = 0; i < positions.count; i++) {
      vertex.fromBufferAttribute(positions, i).applyMatrix4(node.matrixWorld);
      if (vertex.y < min + (max - min) * 0.12) candidates.push(i);
    }
    const indices = candidates.filter(
      (_, i) => i % Math.max(1, Math.ceil(candidates.length / 96)) === 0,
    );
    soles.push({ mesh: node, indices });
  });

  return {
    speed,
    duration: clip.duration,
    update(delta: number, pace: number) {
      action.timeScale = pace;
      mixer.update(delta);
    },
    ground(actor: Object3D, heightAt: (x: number, z: number) => number) {
      // SkinnedMesh.updateMatrixWorld refreshes bindMatrixInverse; updating
      // only Object3D world matrices leaves CPU skinning one render behind.
      actor.updateMatrixWorld(true);
      let correction = -Infinity;
      for (const { mesh, indices } of soles) {
        mesh.skeleton.update();
        for (const index of indices) {
          mesh.getVertexPosition(index, vertex).applyMatrix4(mesh.matrixWorld);
          correction = Math.max(correction, heightAt(vertex.x, vertex.z) - vertex.y);
        }
      }
      if (Number.isFinite(correction)) actor.position.y += correction;
    },
    dispose() {
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
    },
  };
}
