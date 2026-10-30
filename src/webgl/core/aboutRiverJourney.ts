import { CubicBezierCurve3, Vector3 } from "three";
import { toWorld, type ChapterFrame, type PosePoint } from "./chapterFrame";
import type { CameraPose } from "./cameraJourney";

export type AboutRiverJourney = Readonly<{
  frame: ChapterFrame;
  start: PosePoint;
  footer: PosePoint;
  portrait: boolean;
  aspect?: number;
  /** Footer content and the final camera composition arrive together here. */
  footerProgress?: number;
}>;
const ease = (value: number) => {
  const p = Math.max(0, Math.min(1, value));
  return p * p * p * (p * (p * 6 - 15) + 10);
};
export function referenceArrival(progress: number) {
  return ease((progress - 0.25) / 0.3);
}
/** Lighting blend only; surfaces remain fully opaque. */
export function riverScenePresence(progress: number) {
  return referenceArrival(progress) * (1 - ease((progress - 0.72) / 0.2));
}
function compose(a: PosePoint, b: PosePoint, t: number, out: CameraPose) {
  const eyeA = new Vector3(...a.eye),
    eyeB = new Vector3(...b.eye);
  const aimA = new Vector3(...a.target),
    aimB = new Vector3(...b.target);
  const distanceA = eyeA.distanceTo(aimA),
    distanceB = eyeB.distanceTo(aimB);
  const dir = aimA.sub(eyeA).normalize().lerp(aimB.sub(eyeB).normalize(), t).normalize();
  out.eye.copy(eyeA).lerp(eyeB, t);
  out.target.copy(out.eye).addScaledVector(dir, distanceA + (distanceB - distanceA) * t);
  out.fov = a.fov + (b.fov - a.fov) * t;
}
/** Pass the existing cracked mountain first, visit the intact composition, then Contact. */
export function sampleAboutRiverJourney(
  progress: number,
  config: AboutRiverJourney,
  out: CameraPose,
) {
  const reference: PosePoint = {
    eye: toWorld(config.frame, config.portrait ? [0, 7, 43] : [0, 5.5, 25]),
    target: toWorld(config.frame, config.portrait ? [0, 16, -35] : [0, 12, -30]),
    fov: config.portrait
      ? 58
      : Math.max(
          43,
          (2 *
            Math.atan(
              (Math.tan((43 * Math.PI) / 360) * (1850 / 850)) / (config.aspect ?? 1850 / 850),
            ) *
            180) /
            Math.PI,
        ),
  };
  const startEye = new Vector3(...config.start.eye);
  const finalEye = new Vector3(...reference.eye);
  const forward = new Vector3(...reference.target).sub(finalEye);
  forward.y = 0;
  forward.normalize();
  if (progress < 0.55) {
    const t = ease(progress / 0.55);
    // First move sideways around the mountain's outer right flank.
    // A single curve has no intermediate stop or reset at the mountain.
    const approach = new CubicBezierCurve3(
      startEye,
      new Vector3(startEye.x, config.start.eye[1], 46),
      finalEye.clone().addScaledVector(forward, -70),
      finalEye,
    );
    compose(config.start, reference, ease((t - 0.1) / 0.6), out);
    const direction = out.target.clone().sub(out.eye);
    approach.getPoint(t, out.eye);
    out.target.copy(out.eye).add(direction);
  } else if (progress <= 0.72) compose(reference, reference, 0, out);
  else {
    const t = ease((progress - 0.72) / ((config.footerProgress ?? 1) - 0.72));
    compose(reference, config.footer, t, out);
    const direction = out.target.clone().sub(out.eye);
    new CubicBezierCurve3(
      finalEye,
      new Vector3(finalEye.x, finalEye.y, 25),
      new Vector3(40, config.footer.eye[1], 38),
      new Vector3(...config.footer.eye),
    ).getPoint(t, out.eye);
    out.target.copy(out.eye).add(direction);
  }
}

/** The landscape stays solid while the camera passes it. */
export function riverDeparturePresence(progress: number) {
  void progress;
  return 1;
}
