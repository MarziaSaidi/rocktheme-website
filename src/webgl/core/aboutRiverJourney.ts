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
/** Quintic Hermite from 0 to 1 with zero acceleration at both ends and the given end speeds. */
function glide(t: number, v0 = 0, v1 = 0) {
  const p = Math.max(0, Math.min(1, t));
  const p3 = p * p * p,
    p4 = p3 * p,
    p5 = p4 * p;
  return (
    v0 * (p - 6 * p3 + 8 * p4 - 3 * p5) +
    v1 * (-4 * p3 + 7 * p4 - 3 * p5) +
    (10 * p3 - 15 * p4 + 6 * p5)
  );
}
/** Turns at an even angular rate between two view directions. */
function slerpDirection(a: Vector3, b: Vector3, t: number) {
  const angle = a.angleTo(b);
  if (angle < 1e-6) return a.clone();
  const s = Math.sin(angle);
  return a
    .clone()
    .multiplyScalar(Math.sin((1 - t) * angle) / s)
    .addScaledVector(b, Math.sin(t * angle) / s)
    .normalize();
}
function aim(pose: PosePoint) {
  const eye = new Vector3(...pose.eye);
  const target = new Vector3(...pose.target);
  return {
    dir: target.sub(eye).normalize(),
    distance: eye.distanceTo(new Vector3(...pose.target)),
  };
}
function frameView(
  eye: Vector3,
  a: PosePoint,
  b: PosePoint,
  t: number,
  fov: number,
  out: CameraPose,
) {
  const from = aim(a),
    to = aim(b);
  out.eye.copy(eye);
  out.target
    .copy(eye)
    .addScaledVector(
      slerpDirection(from.dir, to.dir, t),
      from.distance + (to.distance - from.distance) * t,
    );
  out.fov = fov;
}

/*
 * Beats of the river route, as shares of its progress.
 * The look leads the body on the way in: the turn toward the valley starts
 * with the move and is finished before the camera lands, at an even rate
 * well under the 0.2°/px comfort limit. The camera never parks: it lands
 * into a slow push (a short dolly plus a slightly longer lens) while
 * "In short" is read, and comes to rest only where it must reverse.
 */
const LOOK_IN = [0.02, 0.47] as const;
/** Narrow screens see less sideways, so the look turns a little sooner to find the moon. */
const LOOK_IN_NARROW = [0, 0.36] as const;
const LAND = 0.55;
const SETTLE = 0.72;
/** World units the push travels through the hold; the reference frame sits at its middle. */
const PUSH = 1.6;
/** Lens change across the push, in degrees: wider on arrival, tighter as it settles. */
const LENS_PUSH = [1.5, -0.5] as const;

/** Scroll offsets of the river route; `hold` is the stretch "In short" is pinned for. */
export type RiverStops = Readonly<{
  start: number;
  end: number;
  hold?: readonly [number, number];
}>;

/**
 * Where on the river route a scroll offset is. Without a hold, progress is
 * even across the route. With one, the flight in fills the scroll before it,
 * the push fills the hold, and the departure the scroll after it, so the
 * camera lands as the facts arrive and leaves as they let go. The push takes
 * over at the flight's own speed and spends most of its travel early, then
 * settles for the rest of the hold. Beyond the end it runs on at the
 * departure's rate, for the footer.
 */
export function riverProgressAt(scroll: number, stops: RiverStops) {
  const { start, end, hold } = stops;
  if (!hold || !(hold[0] > start && hold[1] > hold[0] && end > hold[1])) {
    return Math.max(0, (scroll - start) / Math.max(1, end - start));
  }
  const [from, to] = hold;
  if (scroll < from) return Math.max(0, (LAND * (scroll - start)) / (from - start));
  if (scroll > to) return SETTLE + ((1 - SETTLE) * (scroll - to)) / (end - to);
  const u = (scroll - from) / (to - from);
  const landing = (LAND / (from - start)) * ((to - from) / (SETTLE - LAND));
  const settle = landing > 1 ? 1 - Math.pow(1 - u, landing) : u;
  return LAND + (SETTLE - LAND) * settle;
}

/** The scroll offset at a river progress: the inverse of riverProgressAt. */
export function riverScrollAt(progress: number, stops: RiverStops) {
  let low = stops.start;
  let high = Math.max(stops.end, stops.start + 1);
  while (riverProgressAt(high, stops) < progress) high += high - low;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (riverProgressAt(mid, stops) < progress) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

/** Hold weight for the breathing drift: the push and its settle, not the flight. */
export function riverHoldWeight(progress: number) {
  return ease((progress - 0.5) / 0.1) * (1 - ease((progress - SETTLE) / 0.08));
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
  // The push runs from pushFrom to pushTo; three quarters of the way along
  // (its middle in time, as it decelerates) is the reference composition.
  const pushFrom = finalEye.clone().addScaledVector(forward, -PUSH * 0.75);
  const pushTo = finalEye.clone().addScaledVector(forward, PUSH * 0.25);
  const pushRate = (2 * PUSH) / (SETTLE - LAND);

  if (progress < LAND) {
    // Truck sideways round the mountain's outer right flank in one curve,
    // with no intermediate stop, and land on the push at its own speed.
    const approach = new CubicBezierCurve3(
      startEye,
      new Vector3(startEye.x, config.start.eye[1], 46),
      finalEye.clone().addScaledVector(forward, -70),
      pushFrom,
    );
    const landing = (pushRate * LAND) / approach.getLength();
    const travel = glide(progress / LAND, 0, landing);
    const [lookFrom, lookTo] = config.portrait ? LOOK_IN_NARROW : LOOK_IN;
    const look = glide((progress - lookFrom) / (lookTo - lookFrom));
    const fov = config.start.fov + (reference.fov + LENS_PUSH[0] - config.start.fov) * look;
    frameView(approach.getPointAt(travel), config.start, reference, look, fov, out);
  } else if (progress <= SETTLE) {
    // Decelerating push: leaves the landing at its speed, rests at SETTLE.
    const s = (progress - LAND) / (SETTLE - LAND);
    const push = 1 - (1 - s) * (1 - s);
    const fov = reference.fov + LENS_PUSH[0] + (LENS_PUSH[1] - LENS_PUSH[0]) * push;
    frameView(pushFrom.clone().lerp(pushTo, push), reference, reference, 0, fov, out);
  } else {
    // Look first, then move: the view starts toward Contact a beat before
    // the body follows, and both arrive together.
    const t = (progress - SETTLE) / ((config.footerProgress ?? 1) - SETTLE);
    const look = glide(t / 0.85);
    const travel = glide((t - 0.06) / 0.94);
    const settled: PosePoint = { ...reference, fov: reference.fov + LENS_PUSH[1] };
    const departure = new CubicBezierCurve3(
      pushTo,
      new Vector3(pushTo.x, pushTo.y, 25),
      new Vector3(40, config.footer.eye[1], 38),
      new Vector3(...config.footer.eye),
    );
    const fov = settled.fov + (config.footer.fov - settled.fov) * look;
    frameView(departure.getPointAt(travel), settled, config.footer, look, fov, out);
  }
}

/** The landscape stays solid while the camera passes it. */
export function riverDeparturePresence(progress: number) {
  void progress;
  return 1;
}
