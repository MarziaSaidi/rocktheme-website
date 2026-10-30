import { Vector3 } from "three";
import type { CameraPose } from "./cameraJourney";

/*
 * The bio's story is directed, not held: a small move for each beat on top
 * of the camera's rest at the mountain, keyed to the story's progress (see
 * bioPacing). Every key is a hold, so each beat's move eases in and settles.
 *
 *   draw    a slow push, the look lifted to the peak and following the pen down
 *   build   a crane: low as the print starts, rising with its front
 *   light   a step toward the moon's side, so the light rakes across the rock
 *   inside  a push toward the way in
 *
 * Moves are shares of the eye's distance to its target, so they keep their
 * size on every screen, and they stay far under the 0.2°/px comfort limit.
 */
type Key = readonly [at: number, push: number, rise: number, truck: number, aim: number];
const KEYS: readonly Key[] = [
  [0, 0, 0, 0, 0],
  [0.2, 0, 0, 0, 0],
  [0.3, 0.06, 0, 0, 0.06],
  [0.42, 0.06, -0.05, 0, 0],
  [0.58, 0.06, 0.04, 0, 0],
  [0.7, 0.06, 0.01, -0.07, 0],
  [0.8, 0.06, 0, -0.05, 0],
  [0.95, 0.16, 0, 0, 0],
  [1, 0.16, 0, 0, 0],
  // The story is over; the camera hands back to the journey as it leaves.
  [1.25, 0, 0, 0, 0],
];

const ease = (t: number) => t * t * (3 - 2 * t);

function sample(progress: number) {
  const last = KEYS[KEYS.length - 1]!;
  if (progress <= 0 || progress >= last[0]) return KEYS[0]!;
  let i = 1;
  while (KEYS[i]![0] < progress) i++;
  const a = KEYS[i - 1]!,
    b = KEYS[i]!;
  const t = ease((progress - a[0]) / (b[0] - a[0]));
  return a.map((value, k) => value + (b[k]! - value) * t) as unknown as Key;
}

const forward = new Vector3();
const right = new Vector3();
const UP = new Vector3(0, 1, 0);

/** Moves `pose` for the story's progress; nothing outside the story. */
export function applyBioShot(pose: CameraPose, progress: number) {
  const [, push, rise, truck, aim] = sample(progress);
  if (push === 0 && rise === 0 && truck === 0 && aim === 0) return;
  forward.copy(pose.target).sub(pose.eye);
  const distance = forward.length();
  forward.divideScalar(distance);
  right.crossVectors(forward, UP).normalize();
  pose.eye
    .addScaledVector(forward, push * distance)
    .addScaledVector(UP, rise * distance)
    .addScaledVector(right, truck * distance);
  pose.target.addScaledVector(UP, (aim + rise) * distance);
}
