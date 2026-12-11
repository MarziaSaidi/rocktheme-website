import type { CameraPose } from "./cameraJourney";
import type { PosePoint } from "./chapterFrame";
import type { Vector3Tuple } from "../sceneTypes";

/*
 * PROTOTYPE "Upriver" (storyboard stage-137).
 *
 * The About page as one valley. The willow river is moved under the hero, so
 * the approved robot framing opens onto it; the rift stands at the river's
 * head with the moon behind its peak. The camera goes up the river through
 * "In short" and the bio's beats, then on past the rift to the valley's
 * head for Contact. Every key is authored in the river's own frame (it looks down -z
 * from its mouth); the robot's perch sits at local (0, -0.5, -24).
 */

/*
 * Where the valley stands in the world: yaw 0, so local + origin = world. The
 * robot's perch is fixed in the world, so the valley is set where the perch
 * lands on the right bank of the original river view, in the right foreground,
 * at local (11.5, 28.7). The river, its moon and its willows stay exactly as
 * they were; only a pool is cut in the bank for the perch to stand in.
 */
export const UPRIVER_ORIGIN: Vector3Tuple = [-34.5, 0, 0.7];

const world = ([x, y, z]: Vector3Tuple): Vector3Tuple => [
  x + UPRIVER_ORIGIN[0],
  y + UPRIVER_ORIGIN[1],
  z + UPRIVER_ORIGIN[2],
];

export const UPRIVER_RIVER = {
  origin: UPRIVER_ORIGIN,
  yaw: 0,
  clearing: { x: 14.2, z: 28.7, radius: 16 },
  // A portrait screen keeps both willows clear of the rift and of the last shot.
  treesNarrow: {
    right: {
      position: [16, 1.0, -40] as Vector3Tuple,
      scale: [13, 24, 8] as Vector3Tuple,
      yaw: -0.22,
    },
    left: {
      position: [-26, 0.5, -64] as Vector3Tuple,
      scale: [6.5, 8.5, 6.5] as Vector3Tuple,
      yaw: 0.35,
    },
  },
};

/*
 * The robot and its rock, the same models, grown to read at your mark's size
 * from the river view. A portrait screen shows the same picture smaller, so
 * they grow less there and stay inside its narrower frame.
 */
export const upriverPerchScale = (aspect: number) => (aspect < 1.2 ? 2.2 : 3.2);

/*
 * The original river view, exactly as the old About page showed it the moment
 * before "In short" arrived (read off the live site): low over the water far
 * down the river, the moon over its vanishing point, a willow either side, on
 * the river's own lens plus the 1.5 degrees it arrived wide by.
 */
export function riverView(aspect: number): Key {
  /*
   * A portrait screen keeps the desktop's eye and its picture: a wider lens
   * makes the robot, the river and the moon smaller, a small turn right keeps
   * the moon at the left edge and the robot at the right, and a tilt up sets
   * the world under the words.
   */
  if (aspect < 1.2) {
    const eye: Vector3Tuple = [0.4, 5.34, 51.42];
    const look: Vector3Tuple = [0.2334, 0.34, -0.965];
    return key(eye, [eye[0] + look[0] * 55, eye[1] + look[1] * 55, eye[2] + look[2] * 55], 83);
  }
  const fov =
    (2 * Math.atan((Math.tan((43 * Math.PI) / 360) * (1850 / 850)) / aspect) * 180) / Math.PI;
  const eye: Vector3Tuple = [0.4, 5.34, 51.42];
  const look: Vector3Tuple = [-0.0247, 0.12, -0.9925];
  return key(
    eye,
    [eye[0] + look[0] * 55, eye[1] + look[1] * 55, eye[2] + look[2] * 55],
    Math.max(43, fov) + 1.5,
  );
}

/*
 * The rift on the right bank, halfway up the river: the camera comes up the
 * water to it, and the river's line to the moon stays open on its left.
 */
const RIFT_AT: Vector3Tuple = [4, 0, -48];
export const UPRIVER_RIFT = {
  position: [world(RIFT_AT)[0], world(RIFT_AT)[2]] as const,
  height: 10.5 * 1.6,
  sink: 0.3 * 1.6,
  // Its opening faces down the river, toward the camera coming up it.
  face: world([-7, 1.4, -29]),
};

/** Scroll positions the route is pinned to, measured from the page. */
export type UpriverAnchors = Readonly<{
  /** "In short" starts to come up the screen: the hero hold ends. */
  holdEnd: number;
  /** The pinned facts track: top and last pinned offset. */
  factsStart: number;
  factsEnd: number;
  /** The bio story at progress 0, 0.15, 0.3 … (one per entry in STORY_KEYS). */
  story: readonly number[];
  /** Contact starts to come up the screen, and the page's end. */
  contactStart: number;
  /** PROTOTYPE underwater: low over the water, then just under it. */
  diveStart: number;
  diveMid: number;
  /** Halfway down the reef. */
  reefMid: number;
  end: number;
}>;

type Key = PosePoint & Readonly<{ rest: boolean }>;

const key = (eye: Vector3Tuple, target: Vector3Tuple, fov: number, rest = true): Key => ({
  eye: world(eye),
  target: world(target),
  fov,
  rest,
});

/** Story progress of each bio key: a move in the first part of a beat, a hold after it. */
export const STORY_KEYS = [0, 0.14, 0.3, 0.36, 0.5, 0.56, 0.7, 0.76, 0.9, 1] as const;

/** The rift's footprint in the valley's frame, and the height a shot looks at. */
const RIFT_LOCAL = [RIFT_AT[0], RIFT_AT[2]] as const;

type Shot = Readonly<{
  /** Degrees round the rift; 0 looks straight up the river, negative swings to the left bank. */
  angle: number;
  distance: number;
  height: number;
  /** Where the rift's centre line sits across the screen, 0 left … 1 right. */
  screenX: number;
  /** Height on the rift the shot looks at: lower leaves more sky above the peak. */
  aimY: number;
  fov: number;
  rest?: boolean;
}>;

/*
 * Every shot after the hero is solved, not placed: the camera stands on a
 * circle round the rift and turns until the rift sits at screenX on this
 * screen's shape. Words keep the left of the frame and the world the right,
 * on every beat, at every width.
 */
function solve(shot: Shot, aspect: number): Key {
  const a = (shot.angle * Math.PI) / 180;
  const eye: Vector3Tuple = [
    RIFT_LOCAL[0] + Math.sin(a) * shot.distance,
    shot.height,
    RIFT_LOCAL[1] + Math.cos(a) * shot.distance,
  ];
  const fx = RIFT_LOCAL[0] - eye[0];
  const fz = RIFT_LOCAL[1] - eye[2];
  const length = Math.hypot(fx, fz);
  const halfWidth = Math.tan((shot.fov * Math.PI) / 360) * aspect;
  const turn = Math.atan((shot.screenX * 2 - 1) * halfWidth);
  // Turning the view left by `turn` puts the rift right of centre.
  const c = Math.cos(turn);
  const sn = Math.sin(turn);
  const dx = (fx / length) * c + (fz / length) * sn;
  const dz = (fz / length) * c - (fx / length) * sn;
  const target: Vector3Tuple = [eye[0] + dx * length, shot.aimY, eye[2] + dz * length];
  return { eye: world(eye), target: world(target), fov: shot.fov, rest: shot.rest ?? true };
}

/*
 * The bio is one slow orbit, right bank to left, over the water: each beat a
 * few degrees further round, so the eye reads one continuous move round the
 * thing being made. Build rises a little to show its construction floor;
 * Step inside closes in on the opening, which faces about -23 degrees.
 */
const DESK: Record<string, Shot> = {
  passing: { angle: -6, distance: 80, height: 2.2, screenX: 0.62, aimY: 6, fov: 44, rest: false },
  facts: { angle: -8, distance: 62, height: 2.4, screenX: 0.64, aimY: 7, fov: 44 },
  name: { angle: -12, distance: 38, height: 2.6, screenX: 0.66, aimY: 7.2, fov: 42 },
  draw: { angle: -18, distance: 35, height: 2.4, screenX: 0.66, aimY: 7, fov: 42 },
  build: { angle: -24, distance: 35, height: 5, screenX: 0.66, aimY: 6.6, fov: 42 },
  light: { angle: -30, distance: 32, height: 2.4, screenX: 0.66, aimY: 7, fov: 42 },
  inside: { angle: -30, distance: 22, height: 2.0, screenX: 0.63, aimY: 5.4, fov: 42 },
};

/*
 * A portrait screen: the rift centred on a wider lens, and aimed high enough
 * that the world sits in the lower two thirds and the copy keeps the sky.
 */
const portraitShot = (shot: Shot): Shot => ({
  ...shot,
  screenX: 0.5,
  aimY: shot.aimY + 2 + shot.distance * 0.15,
  fov: shot.fov + 9,
});

/*
 * Contact goes on, never back: from "Step inside" the camera keeps coming up
 * the water, past the rift's left side, and looks ahead down the last of the
 * river to the moon. The rift is beside and behind it, out of frame.
 */
// Kept for reference: the old Contact rest, before the dive.
export const PAST_RIFT = key([-12, 2.6, -42], [-16, 12, -110], 48);
export const PAST_RIFT_PORTRAIT = key([-12, 2.6, -42], [-15, 12, -110], 60);

/** The hero's own rest, a breath forward along its line (as the old About shot held it). */
function heroHold(hero: PosePoint): Key {
  const dx = hero.target[0] - hero.eye[0];
  const dz = hero.target[2] - hero.eye[2];
  const length = Math.hypot(dx, dz) || 1;
  const push = 0.6;
  return {
    eye: [
      hero.eye[0] + (dx / length) * push,
      hero.eye[1] + 0.1,
      hero.eye[2] + (dz / length) * push,
    ],
    target: [
      hero.target[0] - (dz / length) * 0.45,
      hero.target[1] + 0.1,
      hero.target[2] + (dx / length) * 0.45,
    ],
    fov: hero.fov,
    rest: true,
  };
}

/*
 * PROTOTYPE underwater footer. Past the rift the camera settles low over the
 * water, sinks through it slowly, and comes to rest a few metres down,
 * looking up the river under the surface.
 */
const SURFACE = key([-12.5, 1.25, -50], [-16, 2.6, -110], 48, false);
const SURFACE_PORTRAIT = key([-12.5, 1.25, -50], [-15.5, 3.4, -110], 62, false);
const DIP = key([-13, -2.2, -54], [-15.5, -3.6, -110], 48, false);
// A phone sees less sideways: it turns toward the reef on the way down.
const DIP_PORTRAIT = key([-13, -2.2, -54], [-6, -2.4, -110], 64, false);
/*
 * Down past the reef: it stands on the right, the open blue on the left, and
 * the view tips down as the camera sinks toward the sand.
 */
const REEF = key([-14.5, -15, -62], [-17, -24, -110], 50, false);
const REEF_PORTRAIT = key([-14.5, -15, -62], [1, -21, -110], 66, false);
/*
 * Set down on the sand at the end, looking up the whole height of the
 * water: the light overhead, fish crossing it, the reef rising on the right.
 */
const SAND = key([-15.5, -33, -66], [-16.5, -25.2, -110], 74);
const SAND_PORTRAIT = key([-15.5, -33, -66], [-16, -22, -110], 84);

/** The resting camera on the sand, for laying the words out. */
export const upriverSandKey = (aspect: number) => (aspect < 1.2 ? SAND_PORTRAIT : SAND);

/** How far under the camera is: 0 above the water, 1 once the surface has closed over it. */
export function submergeAt(eyeY: number) {
  const t = Math.max(0, Math.min(1, (1.2 - eyeY) / 3.1));
  return t * t * (3 - 2 * t);
}

export function upriverKeys(_hero: PosePoint, anchors: UpriverAnchors, aspect: number) {
  const narrow = aspect < 1.2;
  const hero = riverView(aspect);
  const shot = (name: keyof typeof DESK) =>
    solve(narrow ? portraitShot(DESK[name]!) : DESK[name]!, aspect);
  const beats = [shot("name"), shot("draw"), shot("build"), shot("light"), shot("inside")];
  const keys: { at: number; pose: Key }[] = [
    { at: 0, pose: { ...hero, rest: true } },
    { at: anchors.holdEnd, pose: heroHold(hero) },
    { at: anchors.factsStart, pose: shot("passing") },
    { at: anchors.factsEnd, pose: shot("facts") },
    ...STORY_KEYS.map((_, i) => ({ at: anchors.story[i]!, pose: beats[i >> 1]! })),
    { at: anchors.diveStart, pose: narrow ? SURFACE_PORTRAIT : SURFACE },
    { at: anchors.diveMid, pose: narrow ? DIP_PORTRAIT : DIP },
    { at: anchors.reefMid, pose: narrow ? REEF_PORTRAIT : REEF },
    { at: anchors.end, pose: narrow ? SAND_PORTRAIT : SAND },
  ];
  // Keep them strictly increasing whatever the layout measured.
  for (let i = 1; i < keys.length; i++) {
    if (keys[i]!.at <= keys[i - 1]!.at) keys[i] = { ...keys[i]!, at: keys[i - 1]!.at + 1 };
  }
  return keys;
}

/** Quintic Hermite 0 → 1 with zero acceleration at both ends and the given end speeds. */
function glide(t: number, v0: number, v1: number) {
  const p = Math.max(0, Math.min(1, t));
  const p3 = p * p * p;
  const p4 = p3 * p;
  const p5 = p4 * p;
  return (
    v0 * (p - 6 * p3 + 8 * p4 - 3 * p5) +
    v1 * (-4 * p3 + 7 * p4 - 3 * p5) +
    (10 * p3 - 15 * p4 + 6 * p5)
  );
}

const LOOK_REACH = 60;

/** Catmull-Rom through four points, on one axis. */
function spline(a: number, b: number, c: number, d: number, u: number) {
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3)
  );
}

/**
 * The camera for a page offset. Between two keys the camera follows a smooth
 * curve through its neighbours; it comes to rest on a resting key and passes
 * through a moving one at speed. A resting key repeated holds the camera.
 */
export function upriverPose(
  scroll: number,
  keys: readonly { at: number; pose: Key }[],
  out: CameraPose,
) {
  const last = keys.length - 1;
  let i = 0;
  while (i < last - 1 && scroll > keys[i + 1]!.at) i++;
  const k0 = keys[Math.max(0, i - 1)]!.pose;
  const k1 = keys[i]!.pose;
  const k2 = keys[Math.min(last, i + 1)]!.pose;
  const k3 = keys[Math.min(last, i + 2)]!.pose;
  const span = keys[Math.min(last, i + 1)]!.at - keys[i]!.at;
  const t = span > 0 ? (scroll - keys[i]!.at) / span : 1;
  const u = glide(t, k1.rest ? 0 : 1, k2.rest ? 0 : 1);
  const same = (a: Key, b: Key) =>
    a.eye.every((v, n) => v === b.eye[n]) && a.target.every((v, n) => v === b.target[n]);
  if (same(k1, k2)) {
    out.eye.set(...k1.eye);
    out.target.set(...k1.target);
    out.fov = k1.fov;
    return;
  }
  out.eye.set(
    spline(k0.eye[0], k1.eye[0], k2.eye[0], k3.eye[0], u),
    spline(k0.eye[1], k1.eye[1], k2.eye[1], k3.eye[1], u),
    spline(k0.eye[2], k1.eye[2], k2.eye[2], k3.eye[2], u),
  );
  /*
   * Spline where each key looks at a fixed reach, not its target point: a
   * near target (the robot) next to a far one (the rift) would swing the view
   * past both and back.
   */
  const reach = (k: Key, n: number) => {
    const d = [k.target[0] - k.eye[0], k.target[1] - k.eye[1], k.target[2] - k.eye[2]];
    return k.eye[n]! + (d[n]! / (Math.hypot(d[0]!, d[1]!, d[2]!) || 1)) * LOOK_REACH;
  };
  const aim = [0, 1, 2].map((n) =>
    spline(reach(k0, n), reach(k1, n), reach(k2, n), reach(k3, n), u),
  );
  out.target.set(aim[0]!, aim[1]!, aim[2]!);
  out.fov = k1.fov + (k2.fov - k1.fov) * u;
}
