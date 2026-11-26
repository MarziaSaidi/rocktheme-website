import {
  BufferAttribute,
  CatmullRomCurve3,
  Color,
  CustomBlending,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  OneFactor,
  PlaneGeometry,
  PointLight,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  type Material,
} from "three";

import { createCrackEnergy } from "./crackEnergy";
import { createFlagstones } from "./flagstones";
import { createRiftVapour, type RiftVapour } from "./riftVapour";

/*
 * The lantern path beyond the doorway.
 *
 * A crazy-paved path in the doorway's own stone leaves its step and runs out
 * over the lake between five glass lamps on glass stalks, alternating sides.
 * Nothing of it shows before entry: on entry the paving rises out of the
 * water from the doorway outward, and each lamp grows just ahead of the light.
 *
 * The light, made of grains, comes from behind the viewer, overtakes them past
 * the lens and lands in the first lamp; then it gathers on the rim, shoots up
 * and arcs over into the next. Each lamp it lights fills with the
 * About rift's vapour. After the last lamp the paving sinks into the water.
 *
 * The motion is measured from the reference shot, the lantern path in Mary and
 * the Witch's Flower (shot ledger in
 * design/screenshots/stage-108-lantern-path/reference). Everything is a pure
 * function of one clock: seconds since the journey began.
 */

/*
 * The site's own light: white at the heart, moonlit #c4aaf0 in the body,
 * lavender #b793d2 at the edges. The reference's fire, in the site's colours.
 * (Named for the reference: the light is a fire spirit there.)
 */
const FIRE_CORE = new Color(0xf6f1ff);
const FIRE = new Color(0xc4aaf0);
const FIRE_EDGE = new Color(0xb793d2);
const BULB_LIT = new Color(0xe2d6ff);
const GLASS_COLD = new Color(0xd8cdf5);
const WHITE_HOT = new Color(0xfbf8ff);

/**
 * One hop, from landing to landing, in seconds, as measured in the reference:
 * the lamp catches and flares, the light swells on its rim, it shoots
 * straight up, then turns over and dives into the next lamp, gathering speed.
 */
const HOP = { rest: 0.2, swell: 0.1, climb: 0.17, arc: 0.45 } as const;
const HOP_LENGTH = HOP.rest + HOP.swell + HOP.climb + HOP.arc;
/** When the light lands in the first lamp, from when it sets off past the lens. */
const FIRST_LANDING = 0.54;
const LAMPS = 5;
const FINAL_HOLD = 0.28;

export type LanternPathOptions = Readonly<{
  /** The doorway's centre line and its plane. */
  doorX: number;
  doorZ: number;
  /** Stone to pave with: the doorway's own, so the path is of a piece with it. */
  stone: Material | null;
  /** Seconds into the journey when the light sets off past the lens. */
  lightStart: number;
}>;

export type LanternPath = Readonly<{
  group: Group;
  /**
   * Seconds since the journey began (negative before), a clock for flicker,
   * where the light passes the lens, the camera, and the mouse on the path.
   */
  update: (
    time: number,
    elapsed: number,
    from: Vector3,
    eye: Vector3,
    pointer: Vector3 | null,
  ) => void;
  /**
   * Where the light comes from before it passes the lens: behind the camera,
   * as in the reference, where it overtakes the viewer. Null: it starts at the lens.
   */
  setApproach: (behind: Vector3 | null) => void;
  /** The fifth lamp dissolves and its grains gather into the passage. */
  portalStartsAt: number;
  /** The path's centre line, doorway to the water. */
  curve: CatmullRomCurve3;
  /** Where each lamp stands, in path order, on the water. */
  lamps: readonly Vector3[];
  /** Each lamp as a light on the water: the lake's reflection of it, dark until it is lit. */
  beacons: () => readonly { world: Vector3; intensity: number; color: Color }[];
  dispose: () => void;
}>;

function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/*
 * Added light over the page's sky. The canvas is transparent where the sky
 * shows, and its colour is premultiplied: a pixel may never be brighter than
 * it is opaque. Light added with no alpha is invalid there, and a browser
 * that composites strictly drops it, so the light vanished over open sky
 * and was cut off where the horizon haze began. Each layer therefore adds
 * as much alpha as it adds light (its brightest channel): dark fragments
 * add none, so no dark quad ever covers the sky.
 */
const ADD = {
  transparent: true,
  depthWrite: false,
  blending: CustomBlending,
  blendSrc: OneFactor,
  blendDst: OneFactor,
  blendSrcAlpha: OneFactor,
  blendDstAlpha: OneFactor,
} as const;
/** The alpha that goes with added light: as opaque as it is bright. */
const ADD_ALPHA = "gl_FragColor.a = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));";

/* ------------------------------------------------------------- the glass */

const GLASS_VERTEX = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;
varying float vHeight;
varying float vWorldY;
varying vec3 vGlassPosition;
void main() {
  vGlassPosition = position;
  vWorldY = (modelMatrix * vec4(position, 1.0)).y;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  vHeight = position.y;
  gl_Position = projectionMatrix * mv;
}
`;
const GLASS_FRAGMENT = /* glsl */ `
precision highp float;
uniform vec3 uCold;
uniform vec3 uLitColour;
uniform vec3 uCore;
uniform float uLit;
uniform float uDissolve;
varying vec3 vNormal;
varying vec3 vView;
varying float vHeight;
varying float vWorldY;
varying vec3 vGlassPosition;
void main() {
  // Into the lake: nothing of the glass shows under the surface.
  if (vWorldY < 0.0) discard;
  float grain = fract(sin(dot(floor(vGlassPosition * 210.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  if (grain < uDissolve) discard;
  float facing = abs(dot(normalize(vNormal), vView));
  float fresnel = pow(1.0 - facing, 2.2);
  // Thin clear glass: the body barely there, the edges and the rim bright.
  float rim = smoothstep(0.86, 0.97, vHeight / 0.34);
  float edge = fresnel + rim * 0.8;
  // Unlit: pale cyan, as in the reference before the light arrives.
  vec3 cold = uCold * (0.03 + edge * 0.85);
  // Lit: still clear; the vapour's light tints it, the rim catches white.
  vec3 warm = uLitColour * (0.08 + fresnel * 0.4) + uCore * rim * 0.7 + uCore * pow(fresnel, 3.0) * 0.5;
  vec3 colour = mix(cold, warm, uLit);
  colour += vec3(0.72, 0.55, 1.0) * (1.0 - smoothstep(0.0, 0.13, grain - uDissolve))
    * step(0.001, uDissolve) * 1.3;
  float alpha = mix(0.05 + edge * 0.6, 0.08 + edge * 0.5, uLit);
  gl_FragColor = vec4(colour * alpha, alpha);
  #include <colorspace_fragment>
}
`;

/**
 * The reference's glass tulip: a point at the bottom, a full round belly, a
 * slight waist, and an open rim that flares out in four soft ruffles. Open at
 * the top, so the vapour can spill over the rim.
 */
const BULB_HEIGHT = 0.34;
function bulbShape() {
  const profile: Vector2[] = [];
  const steps = 40;
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    // Belly widest a little below the middle, drawn in at the waist (t ~ 0.8).
    // A round bowl on a small point, opening straight into a flared mouth.
    let r: number;
    // Rounded cup: full by 40% of the height, easing in only slightly to a
    // mouth nearly as wide as the bowl, then the lip turns out.
    if (t < 0.04) r = 0.004 + (t / 0.04) * 0.05;
    else if (t < 0.42)
      r = 0.14 * Math.pow(Math.sin((Math.PI / 2) * ((t - 0.04) / 0.38)), 0.55) * 0.96 + 0.006;
    else if (t < 0.88) r = 0.14 - Math.pow((t - 0.42) / 0.46, 1.5) * 0.022;
    else r = 0.118 + Math.pow((t - 0.88) / 0.12, 1.4) * 0.026;
    profile.push(new Vector2(r, t * BULB_HEIGHT));
  }
  const bulb = new LatheGeometry(profile, 64);
  const position = bulb.attributes.position as BufferAttribute;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    const t = y / BULB_HEIGHT;
    if (t < 0.86) continue;
    const angle = Math.atan2(position.getZ(i), position.getX(i));
    // Three deep petal waves: the rim rises to soft points and dips between.
    // Peaked, not rolling: the points are narrower than the dips.
    const ruffle = Math.pow(Math.cos(angle * 3) * 0.5 + 0.5, 1.2);
    const amount = Math.pow((t - 0.86) / 0.14, 1.4);
    position.setY(i, y + ruffle * 0.026 * amount);
    const grow = 1 + (ruffle - 0.5) * 0.06 * amount;
    position.setX(i, position.getX(i) * grow);
    position.setZ(i, position.getZ(i) * grow);
  }
  bulb.computeVertexNormals();
  return bulb;
}

/* ------------------------------------------------------------ the glows */

const SPRITE_VERTEX = /* glsl */ `
uniform vec2 uSize;
varying vec2 vUv2;
void main() {
  vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  mv.xy += position.xy * uSize;
  vUv2 = position.xy;
  gl_Position = projectionMatrix * mv;
}
`;
const GLOW_FRAGMENT = /* glsl */ `
precision highp float;
uniform vec3 uColour;
uniform float uStrength;
varying vec2 vUv2;
void main() {
  float r = length(vUv2);
  float glow = exp(-r * r * 9.0) * 0.6 + exp(-r * r * 40.0) * 0.8;
  glow *= 1.0 - smoothstep(0.7, 1.0, r);
  gl_FragColor = vec4(uColour * glow * uStrength, 0.0);
  #include <colorspace_fragment>
  ${ADD_ALPHA}
}
`;
/*
 * The flying light is made of particles, the same kind of grains as the
 * About mountain's rift dust (bioDust), in the doorway's crack violet: each
 * grain is shed where the light passes, then hangs there, drifts up and
 * spreads like smoke as it cools, and fades. Where the light is, they are
 * freshest and packed tight, so the head is a bright knot of grains.
 *
 * The light's recent path is handed in as samples (`uTrail`, newest first,
 * w = how alive the light was there). Every grain cycles: born at the head,
 * it ages back along the samples over `uSpan` seconds, then is born again.
 */
const TRAIL_SAMPLES = 48;
const GRAIN_COUNT = 7000;
const GRAIN_VERTEX = /* glsl */ `
attribute vec2 corner;
attribute vec4 iSeed;
attribute vec4 iScatter;
uniform vec4 uTrail[${TRAIL_SAMPLES}];
uniform float uSpan;
uniform float uTime;
uniform float uElapsed;
uniform vec2 uViewport;
varying vec2 vCorner;
varying float vAlpha;
varying float vSoft;
varying vec3 vColour;

const vec3 CRACK_DEEP = vec3(0.545, 0.361, 0.965);
const vec3 LAVENDER = vec3(0.718, 0.576, 0.824);
const vec3 MOONLIT = vec3(0.769, 0.667, 0.941);
const vec3 PORCELAIN = vec3(0.957, 0.933, 0.98);

void main() {
  // 0 at the head, 1 at the end of its life.
  float age01 = fract(iSeed.x + uTime / uSpan);
  float f = age01 * float(${TRAIL_SAMPLES - 1});
  int i = int(floor(f));
  int j = min(i + 1, ${TRAIL_SAMPLES - 1});
  vec4 a = uTrail[i];
  vec4 b = uTrail[j];
  float fr = f - float(i);
  vec3 base = mix(a.xyz, b.xyz, fr);
  float alive = min(a.w, b.w);
  float age = age01 * uSpan;

  // Packed tight when fresh, spreading out like smoke as it cools.
  float spread = 0.028 + 0.15 * (1.0 - exp(-age * 3.2));
  /*
   * By the lens the same spread in metres fills half the screen: there it
   * stays a tight stream, as the light is one spark and not a spray.
   */
  float nearLens = -(modelViewMatrix * vec4(base, 1.0)).z;
  spread *= mix(0.3, 1.0, smoothstep(0.4, 2.2, nearLens));
  vec3 offset = iScatter.xyz * spread;
  // Rising a little as it cools, and never quite still.
  offset.y += 0.22 * age;
  float s = iScatter.w * 40.0;
  offset += (0.012 + 0.05 * age01) * vec3(
    sin(uElapsed * 1.7 + s),
    sin(uElapsed * 1.3 + s * 1.7),
    cos(uElapsed * 1.9 + s * 0.6));

  vec4 mv = modelViewMatrix * vec4(base + offset, 1.0);
  vec4 clip = projectionMatrix * mv;
  float depth = max(-mv.z, 0.05);
  /*
   * Every grain stays a grain: a small crisp spark, never a blurred disc,
   * even right by the lens. Grown and defocused there, hundreds of them
   * piled into one flat white blob.
   */
  float soft = 0.0;
  float worldSize = mix(0.004, 0.012, iSeed.y * iSeed.y) * (1.0 + age01 * 0.4);
  float px = worldSize * projectionMatrix[1][1] * uViewport.y * 0.5 / depth;
  // Near the lens a little larger, so it keeps its weight, but still sharp.
  px = clamp(px, 1.0, uViewport.y * mix(0.0042, 0.0072, smoothstep(2.0, 0.6, depth)));
  clip.xy += corner * px * 2.0 / uViewport * clip.w;

  vCorner = corner;
  vSoft = soft;
  vAlpha = alive * pow(1.0 - age01, 2.2) * (0.45 + 0.75 * iSeed.y);
  float heat = clamp((1.0 - age01) * 0.85 + iSeed.z * 0.3 - 0.1, 0.0, 1.0);
  vColour = heat < 0.35
    ? mix(CRACK_DEEP, LAVENDER, heat / 0.35)
    : heat < 0.7
      ? mix(LAVENDER, MOONLIT, (heat - 0.35) / 0.35)
      : mix(MOONLIT, PORCELAIN, (heat - 0.7) / 0.3);
  gl_Position = clip;
}
`;
const GRAIN_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uStrength;
varying vec2 vCorner;
varying float vAlpha;
varying float vSoft;
varying vec3 vColour;
void main() {
  float d = length(vCorner);
  // A bright point with a faint glow round it.
  float spark = 1.0 - smoothstep(0.12, 0.5, d);
  float glow = exp(-d * d * 7.0) * 0.3 * (1.0 - smoothstep(0.8, 1.0, d));
  float a = (spark + glow) * vAlpha * uStrength;
  if (a < 0.002) discard;
  gl_FragColor = vec4(vColour * a, 0.0);
  ${ADD_ALPHA}
}
`;

function sprite(fragment: string, size: [number, number], colour: Color) {
  const material = new ShaderMaterial({
    vertexShader: SPRITE_VERTEX,
    fragmentShader: fragment,
    uniforms: {
      uSize: { value: new Vector2(...size) },
      uColour: { value: colour.clone() },
      uStrength: { value: 0 },
      uTime: { value: 0 },
    },
    ...ADD,
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  return { mesh, material };
}

/* ------------------------------------------------------------- the path */

export function createLanternPath(options: LanternPathOptions): LanternPath {
  const rng = seeded(2611);
  const group = new Group();
  const { doorX: x0, doorZ: z0 } = options;

  const curve = new CatmullRomCurve3(
    [
      new Vector3(x0, 0, z0 - 0.7),
      new Vector3(x0, 0, z0 - 6),
      new Vector3(x0, 0, z0 - 12),
      new Vector3(x0, 0, z0 - 18),
      new Vector3(x0, 0, z0 - 25),
    ],
    false,
    "centripetal",
  );
  const length = curve.getLength();
  // A broad, straight causeway meets the gate without sinking at its foot.
  const HALF_WIDTH = 1.55;
  const tangent = new Vector3();
  const frameAt = (s: number) => {
    const u = Math.min(1, Math.max(0, s / length));
    const centre = curve.getPointAt(u);
    curve.getTangentAt(u, tangent);
    const across = new Vector3(tangent.z, 0, -tangent.x).normalize();
    return { centre, across, along: Math.atan2(tangent.x, tangent.z) };
  };

  // ---- the paving: a straight causeway of chipped flagstones to the gate
  const paving = createFlagstones({
    length,
    // The walkable width stays whole; the extra band either side sinks into the lake.
    halfWidth: HALF_WIDTH + 0.26,
    dryHalfWidth: HALF_WIDTH,
    frameAt,
    topAt: () => 0.07,
    rng,
    stone: options.stone instanceof MeshStandardMaterial ? options.stone : null,
  });
  group.add(paving.mesh);
  /*
   * The doorway's own crack light, on the paving: the same shader, the same
   * radius, the same violet, lighting the darkest texels of the doorway's
   * stone where it is near a point: just ahead of the camera as it walks,
   * or the mouse when it is on the path.
   */
  /*
   * On the paving the light is quieter than in the doorway: low, deep in
   * the joints, warming only to the site's lavender, so the bright violet
   * belongs to the lamps. (Pale colours here read as white grout.)
   */
  const crack = createCrackEnergy({ radius: 0.7, colours: [0x8b5cf6, 0x9d7fd0, 0xb793d2] });
  crack.uniforms.uViewAxis.value.set(0, 1, 0);
  // The joints the light has passed keep a low glow, measured from the path's start.
  crack.uniforms.uSpreadOrigin.value.copy(curve.getPointAt(0));
  /** How far along the path the light has been, metres. */
  let litTo = -10;
  crack.apply(paving.mesh.material as MeshStandardMaterial);
  const crackTarget = new Vector3();
  /** The path's centre every 0.2 m, for finding where the camera is along it. */
  const pathSamples = Array.from({ length: Math.ceil(length / 0.2) + 1 }, (_, k) =>
    curve.getPointAt(Math.min(1, (k * 0.2) / length)),
  );
  /*
   * Nothing shows before entry. On entry the paving rises out of the lake
   * from the doorway outward, just ahead of the light, at `RISE_SPEED`.
   */
  // The gate now stands beyond the bridge, so the existing path is visible at entry.

  // ---- five lamps; the fifth marks the final passage onto open water
  // Far enough out to clear the doorway's back step from the gate.
  // The first far enough on that it sits inside the resting frame, not on its edge.
  const lampAt = [4.8, 7.9, 11.0, 14.1, 20.0];
  const lamps = lampAt.map((s, i) => {
    const { centre, across } = frameAt(s);
    // The first on the right, as in the reference, then alternating.
    return centre.addScaledVector(across, (i % 2 === 0 ? -1 : 1) * (HALF_WIDTH + 0.36));
  });
  // Sits almost on the ground, as in the reference: a short stalk, no post.
  const STEM = 0.12;
  const BULB_CENTRE = STEM + BULB_HEIGHT * 0.42;
  const bulbGeometry = bulbShape();
  /*
   * The stalk is glass, one piece with the bowl, as in the reference: a clear
   * stem with a gentle bow, a small knot where it swells into the bowl's point,
   * running on down under the water.
   */
  const stemGeometry = (() => {
    // A rounded knot: a smooth swell just under the bowl, easing into its point.
    const profile: Vector2[] = [];
    for (let k = 0; k <= 48; k++) {
      const y = -0.14 + (k / 48) * (STEM + 0.156);
      const knot = 0.0075 * Math.exp(-Math.pow((y - (STEM - 0.004)) / 0.0075, 2));
      const into = Math.max(0, y - STEM) / 0.016;
      const r = 0.0095 + 0.0015 * Math.min(1, Math.max(0, y / STEM)) + knot - 0.004 * into * into;
      profile.push(new Vector2(Math.max(0.004, r), y));
    }
    const geometry = new LatheGeometry(profile, 24);
    const position = geometry.attributes.position as BufferAttribute;
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i);
      // A slight bow, centred again where it meets the bowl.
      const t = Math.min(1, Math.max(0, (y + 0.14) / (STEM + 0.16)));
      position.setX(i, position.getX(i) + 0.012 * Math.sin(Math.PI * t) * (1 - t));
    }
    geometry.computeVertexNormals();
    return geometry;
  })();
  const EMBERS = 9;

  const parts = lamps.map((at, index) => {
    const lamp = new Group();
    const along = lampAt[index]!;
    // Straight out of the water on its stalk, as the reference's stand in grass.
    lamp.position.copy(at).setY(0.02);
    lamp.rotation.set((rng() - 0.5) * 0.12, 0, (rng() - 0.5) * 0.12);
    const glass = new ShaderMaterial({
      vertexShader: GLASS_VERTEX,
      fragmentShader: GLASS_FRAGMENT,
      uniforms: {
        uCold: { value: GLASS_COLD },
        uLitColour: { value: BULB_LIT },
        uCore: { value: WHITE_HOT },
        uLit: { value: 0 },
        uDissolve: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      premultipliedAlpha: true,
    });
    const stem = new Mesh(stemGeometry, glass);
    const bulb = new Mesh(bulbGeometry, glass);
    bulb.position.y = STEM;
    bulb.rotation.y = rng() * Math.PI;
    // Embers thrown up as the lamp catches: each its own drift and life.
    const embers = Array.from({ length: EMBERS }, () => {
      const ember = sprite(GLOW_FRAGMENT, [0.03, 0.03], FIRE.clone().lerp(FIRE_EDGE, 0.5));
      lamp.add(ember.mesh);
      return {
        ...ember,
        dx: (rng() - 0.5) * 0.5,
        dz: (rng() - 0.5) * 0.5,
        rise: 0.5 + rng() * 0.7,
        life: 0.7 + rng() * 0.6,
      };
    });
    /*
     * No painted glow: the vapour is what shines, and a small real light lets
     * the stones and the water take it. The light stands outside the lamp,
     * which is hidden until it grows: a light that appears changes the light
     * count, and every lit material in the scene (doorway, water, paving)
     * would rebuild its shader on the spot, stalling the walk. It is always
     * there, dark until its lamp is lit.
     */
    /*
     * Raised over the bowl: from the bowl's own height the light grazed the
     * paving's tops and left no pool. From here it lays a pool on the stones
     * beside the lamp, the way a lantern's glow falls on a path.
     */
    const glow = new PointLight(0xc4aaf0, 0, 5.5, 2);
    glow.position.copy(at).setY(0.75);
    group.add(glow);
    lamp.add(stem, bulb);
    group.add(lamp);
    lamp.visible = false;
    // Its reflection: a column of light on the water under it.
    const beacon = {
      world: at.clone().setY(0.02 + BULB_CENTRE + 0.1),
      intensity: 0,
      color: BULB_LIT.clone(),
    };
    return { lamp, along, glass, embers, glow, beacon, grown: 0 };
  });

  /*
   * The About rift itself in every lamp: createRiftVapour, unchanged, with the
   * glass standing in for the crack. Its strands, current of wisps, glitter,
   * motes, mist and shafts flow up inside the bowl exactly as they do through
   * the mountain. The "crack" is a narrow, peaked opening inside the glass,
   * in the rift's own units; each copy turns to face the viewer, as the
   * mountain's opening faces the About camera.
   */
  const RIFT_APEX = 0.5;
  /** Metres per rift unit: the current from the bowl's floor to just over its rim. */
  const RIFT_SCALE = (BULB_HEIGHT * 1.04) / (RIFT_APEX + 0.14);
  const riftRows: [number, number, number][] = [];
  for (let k = 0; k <= 24; k++) {
    const y = (k / 24) * RIFT_APEX;
    const u = y / RIFT_APEX;
    // Narrow at the floor, fullest low in the bowl, drawn to a point at the peak.
    const half =
      0.016 +
      0.125 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(u, 0.7))), 0.8) * (1 - u * 0.25);
    riftRows.push([y, -half, half]);
  }
  const riftCopies: { holder: Group; vapour: RiftVapour }[] = lamps.map((at) => {
    const holder = new Group();
    holder.position.set(at.x, 0.02 + STEM + 0.01, at.z);
    const vapour = createRiftVapour(riftRows, false);
    // The rift's lanes come forward of the opening; set back so they stay in the glass.
    vapour.group.position.z = -0.12;
    /*
     * The rift's water-line layers (mist, motes, the glow across the floor)
     * belong on the lake, where the glass stalk enters it, not at the bowl's
     * floor: dropped by the stalk's height. Everything inside the glass stays.
     */
    const toWater = (0.02 + STEM + 0.01) / RIFT_SCALE;
    for (const child of vapour.group.children) {
      if (["rift-vapour-mist", "rift-vapour-threshold", "rift-vapour-motes"].includes(child.name)) {
        child.position.y -= toWater;
      }
    }
    holder.add(vapour.group);
    holder.visible = false;
    group.add(holder);
    return { holder, vapour };
  });
  let lastElapsed = -1;

  // ---- the light
  const { lightStart } = options;
  /** Landing in lamp `index`, in light time (seconds since it set off). */
  const landsAt = (index: number) => FIRST_LANDING + Math.min(index, LAMPS - 1) * HOP_LENGTH;
  const landing = (index: number) => lightStart + landsAt(index);
  const heart = (i: number) => lamps[i]!.clone().setY(0.02 + BULB_CENTRE);
  /** Just over the rim, where the light gathers before it leaps. */
  const mouth = (i: number) => lamps[i]!.clone().setY(0.02 + STEM + BULB_HEIGHT + 0.05);
  const c1 = new Vector3();
  const c2 = new Vector3();
  const cubic = (p0: Vector3, p1: Vector3, p2: Vector3, p3: Vector3, u: number, out: Vector3) => {
    const v = 1 - u;
    return out
      .copy(p0)
      .multiplyScalar(v * v * v)
      .addScaledVector(p1, 3 * v * v * u)
      .addScaledVector(p2, 3 * v * u * u)
      .addScaledVector(p3, u * u * u);
  };

  /**
   * Where the light is at light-time `time`. Returns 1 while it flies, the
   * swell (0 to 1) while it gathers on a rim, and 0 while it sits in a lamp.
   */
  const FLYING = 2;
  /** Seconds from behind the camera to the lens, when it comes from behind. */
  const APPROACH = 0.16;
  const approach = new Vector3();
  let approaching = false;
  const lightAt = (time: number, from: Vector3, out: Vector3): number => {
    if (approaching && time > -APPROACH && time <= 0) {
      // Up from behind the viewer, overtaking them past the lens.
      const u = (time + APPROACH) / APPROACH;
      out.lerpVectors(approach, from, u * (0.6 + 0.4 * u));
      return FLYING;
    }
    if (time <= 0) {
      out.copy(from);
      return 0;
    }
    if (time < FIRST_LANDING) {
      // In past the lens, away up over the path, then down into the first lamp.
      const t = time / FIRST_LANDING;
      const u = t * (1.3 - 0.3 * t);
      const target = heart(0);
      c1.copy(from)
        .lerp(target, 0.55)
        .setY(from.y + 0.5);
      c2.copy(target).setY(target.y + 1.1);
      cubic(from, c1, c2, target, u, out);
      return FLYING;
    }
    const hop = Math.floor((time - FIRST_LANDING) / HOP_LENGTH);
    if (hop >= LAMPS - 1) {
      const depart = time - landsAt(LAMPS - 1) - FINAL_HOLD;
      // The fifth lantern now becomes the passage; no separate light drops
      // into the water after it. Its living grains continue in entryVortex.
      if (depart >= 0) {
        out.copy(mouth(LAMPS - 1));
        return 0;
      }
      out.copy(heart(LAMPS - 1));
      return 0;
    }
    const local = time - landsAt(hop);
    if (local < HOP.rest) {
      out.copy(heart(hop));
      return 0;
    }
    const rim = mouth(hop);
    if (local < HOP.rest + HOP.swell) {
      out.copy(rim);
      return Math.max(0.001, (local - HOP.rest) / HOP.swell);
    }
    // Low enough that the whole hop, climb and arc, stays inside the resting frame.
    const top = rim.clone().setY(rim.y + 0.8);
    if (local < HOP.rest + HOP.swell + HOP.climb) {
      // Straight up out of the lamp, slowing toward the top.
      const u = (local - HOP.rest - HOP.swell) / HOP.climb;
      out.lerpVectors(rim, top, 1 - Math.pow(1 - u, 2));
      return FLYING;
    }
    // Over the top and down into the next lamp, steeply, gathering speed.
    const u = Math.pow((local - HOP.rest - HOP.swell - HOP.climb) / HOP.arc, 1.35);
    const next = heart(hop + 1);
    c1.copy(top)
      .lerp(next, 0.3)
      .setY(top.y + 0.35);
    c2.copy(next).setY(next.y + 1.3);
    cubic(top, c1, c2, next, u, out);
    return FLYING;
  };

  // A soft glow under the head's knot of grains, so it lights the air.
  const HEAD = 0.22;
  const head = sprite(GLOW_FRAGMENT, [HEAD, HEAD], FIRE.clone().lerp(FIRE_CORE, 0.4));
  const headCore = sprite(GLOW_FRAGMENT, [HEAD * 0.35, HEAD * 0.35], FIRE_CORE);

  // The grains.
  const TRAIL_SPAN = 0.42;
  const trailSamples = Array.from({ length: TRAIL_SAMPLES }, () => new Vector4());
  const grainGeometry = new InstancedBufferGeometry();
  grainGeometry.setAttribute(
    "corner",
    new BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2),
  );
  grainGeometry.setIndex([0, 1, 2, 0, 2, 3]);
  {
    const seeds = new Float32Array(GRAIN_COUNT * 4);
    const scatter = new Float32Array(GRAIN_COUNT * 4);
    const gaussian = () =>
      Math.sqrt(-2 * Math.log(Math.max(1e-6, rng()))) * Math.cos(2 * Math.PI * rng());
    for (let g = 0; g < GRAIN_COUNT; g++) {
      seeds[g * 4] = rng();
      seeds[g * 4 + 1] = Math.pow(rng(), 1.6);
      seeds[g * 4 + 2] = rng();
      seeds[g * 4 + 3] = rng();
      scatter[g * 4] = gaussian() * 0.6;
      scatter[g * 4 + 1] = gaussian() * 0.6;
      scatter[g * 4 + 2] = gaussian() * 0.6;
      scatter[g * 4 + 3] = rng();
    }
    grainGeometry.setAttribute("iSeed", new InstancedBufferAttribute(seeds, 4));
    grainGeometry.setAttribute("iScatter", new InstancedBufferAttribute(scatter, 4));
    grainGeometry.instanceCount = GRAIN_COUNT;
  }
  const grainMaterial = new ShaderMaterial({
    vertexShader: GRAIN_VERTEX,
    fragmentShader: GRAIN_FRAGMENT,
    uniforms: {
      uTrail: { value: trailSamples },
      uSpan: { value: TRAIL_SPAN },
      uTime: { value: 0 },
      uElapsed: { value: 0 },
      uViewport: { value: new Vector2(1, 1) },
      uStrength: { value: 1 },
    },
    ...ADD,
  });
  const grains = new Mesh(grainGeometry, grainMaterial);
  grains.frustumCulled = false;
  grains.onBeforeRender = (renderer) => {
    renderer.getDrawingBufferSize(grainMaterial.uniforms.uViewport!.value as Vector2);
  };

  group.add(grains, head.mesh, headCore.mesh);
  const lightLamp = new PointLight(0xd8c8ff, 0, 9, 2);
  group.add(lightLamp);
  const here = new Vector3();
  const past = new Vector3();

  const update = (
    time: number,
    elapsed: number,
    from: Vector3,
    eye: Vector3,
    pointer: Vector3 | null,
  ) => {
    const front = length + 2;
    paving.setFront(front);
    // The joints wake behind the light as it passes, and under the mouse.
    if (time <= 0) {
      litTo = -10;
      crack.uniforms.uPresence.value = 0;
      crack.uniforms.uEnergy.value = 0;
    }
    parts.forEach((part) => {
      // Each lamp grows up out of the water just before the light reaches it.
      const u = Math.min(1, Math.max(0, (front - (part.along - 1.2)) / 1.4));
      const grow = u <= 0 ? 0 : 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
      part.lamp.visible = grow > 0.001;
      part.lamp.scale.setScalar(Math.max(0.001, grow));
      part.grown = grow;
    });

    const light = time - lightStart;
    const state = lightAt(light, from, here);
    const flying = state === FLYING;
    const swelling = state > 0 && state < 1;
    const flicker = 0.92 + 0.08 * Math.sin(elapsed * 23) * Math.sin(elapsed * 7);
    // Gathering on the rim it grows from a lick to a full ball, then leaps.
    const size = flying ? 1 : swelling ? 0.35 + 0.65 * Math.pow(state, 0.7) : 0;
    head.mesh.position.copy(here);
    headCore.mesh.position.copy(here);
    head.material.uniforms.uSize!.value.setScalar(HEAD * Math.max(0.001, size));
    headCore.material.uniforms.uSize!.value.setScalar(HEAD * 0.35 * Math.max(0.001, size));
    // By the lens the grains alone carry it; a glow there reads as a flat disc.
    const away = light < FIRST_LANDING ? Math.min(1, Math.max(0, (light - 0.12) / 0.2)) : 1;
    head.material.uniforms.uStrength!.value = size * 0.45 * flicker * away;
    headCore.material.uniforms.uStrength!.value = size * 0.9 * away;
    lightLamp.position.copy(here);
    lightLamp.intensity = size * 3.5;

    /*
     * The reveal: the path is dark until the light has been over it. Where
     * the light is over the paving its joints flare under it; behind it they
     * keep a low lavender glow. Nothing glows ahead of it.
     */
    if (time > 0 && light > 0) {
      let best = 0;
      let bestD = Infinity;
      for (let k = 0; k < pathSamples.length; k++) {
        const p = pathSamples[k]!;
        const d = (p.x - here.x) ** 2 + (p.z - here.z) ** 2;
        if (d < bestD) {
          bestD = d;
          best = k;
        }
      }
      litTo = Math.max(litTo, best * 0.2);
    }
    paving.setLit(time > 0 ? litTo : 1000);
    crack.uniforms.uSpread.value = litTo + 0.6;
    crack.uniforms.uEnergy.value = time > 0 ? Math.min(1, Math.max(0, light / 0.4)) * 0.3 : 0;
    const point = crack.uniforms.uPoint.value;
    if (pointer && pointer.distanceTo(curve.getPointAt(0)) < litTo + 0.6) {
      // The mouse on the lit paving: it wakes the joints under it.
      crackTarget.copy(pointer);
      if (point.y < -50) point.copy(crackTarget);
      point.lerp(crackTarget, 0.15);
      crack.uniforms.uPresence.value = Math.min(1, crack.uniforms.uPresence.value + 0.08);
    } else {
      // Under the flying light: the joints flare as it goes over them.
      point.copy(here).setY(0);
      crack.uniforms.uPresence.value = flying || swelling ? size * 0.9 : 0;
    }

    // The light's recent path, newest first, for the grains to hang along.
    for (let k = 0; k < TRAIL_SAMPLES; k++) {
      const at = light - (k / (TRAIL_SAMPLES - 1)) * TRAIL_SPAN;
      const state = lightAt(at, from, past);
      // Gathering on a rim it is as alive as it has swelled; by the lens it thins in.
      const alive =
        state === FLYING
          ? at < FIRST_LANDING && !approaching
            ? Math.min(1, at / 0.12)
            : 1
          : state > 0
            ? state
            : 0;
      trailSamples[k]!.set(past.x, past.y, past.z, alive);
    }
    grainMaterial.uniforms.uTime!.value = light;
    grainMaterial.uniforms.uElapsed!.value = elapsed;

    parts.forEach((part, i) => {
      const age = time - landing(i);
      const dissolve = i === LAMPS - 1 ? Math.min(1, Math.max(0, (age - FINAL_HOLD) / 0.75)) : 0;
      part.glass.uniforms.uDissolve!.value = dissolve;
      if (dissolve === 1) part.lamp.visible = false;
      // Catches, flares a little past full, and settles to a steady burn.
      const catching = age <= 0 ? 0 : Math.min(1, age / 0.1);
      const flare = age > 0 ? 0.6 * Math.exp(-age * 4) : 0;
      const steady = 0.93 + 0.07 * Math.sin(elapsed * 2.1 + i * 1.9);
      const level = catching * (steady + flare) * (1 - dissolve);
      // Clear glass: it only catches a little of the vapour's light.
      part.glass.uniforms.uLit!.value = Math.min(1, level) * 0.3;
      part.glow.intensity = level * 9 * part.grown;
      part.beacon.intensity = Math.min(1.4, level) * 2.4 * part.grown;
      {
        const copy = riftCopies[i]!;
        copy.holder.visible = level > 0.01 && part.grown > 0.01;
        copy.holder.scale.setScalar(RIFT_SCALE * Math.max(0.001, part.grown));
        // Turned to the viewer, as the mountain's opening faces the About camera.
        copy.holder.rotation.y = Math.atan2(
          eye.x - copy.holder.position.x,
          eye.z - copy.holder.position.z,
        );
        if (copy.holder.visible) {
          copy.vapour.update({
            delta: lastElapsed < 0 ? 1 / 60 : Math.max(0, elapsed - lastElapsed),
            time: elapsed + i * 7.3,
            // Fuller as the lamp catches, settling to the rift's held glow.
            energy: Math.min(2, 0.7 + flare * 2),
            go: dissolve,
            cursor: null,
          });
        }
      }
      part.embers.forEach((ember, k) => {
        const life = Math.max(0, age / ember.life);
        const alive = age > 0 && life < 1;
        // Up and out, slowly, fading as they cool.
        ember.mesh.position.set(
          ember.dx * Math.sqrt(life),
          BULB_CENTRE + 0.15 + ember.rise * (1 - Math.pow(1 - Math.min(1, life), 2)),
          ember.dz * Math.sqrt(life),
        );
        ember.material.uniforms.uStrength!.value = alive
          ? (1 - life) * (0.8 + 0.2 * Math.sin(elapsed * 30 + k))
          : 0;
      });
    });
  };

  const tick: typeof update = (time, elapsed, from, eye, pointer) => {
    update(time, elapsed, from, eye, pointer);
    lastElapsed = elapsed;
  };

  return {
    group,
    update: tick,
    setApproach: (behind) => {
      approaching = Boolean(behind);
      if (behind) approach.copy(behind);
    },
    portalStartsAt: lightStart + landsAt(LAMPS - 1) + FINAL_HOLD,
    curve,
    lamps,
    beacons: () => parts.map((part) => part.beacon),
    dispose: () => {
      paving.dispose();
      bulbGeometry.dispose();
      stemGeometry.dispose();
      grainGeometry.dispose();
      grainMaterial.dispose();
      riftCopies.forEach((copy) => copy.vapour.dispose());
      group.traverse((item) => {
        if (item instanceof Mesh && item.material instanceof ShaderMaterial) {
          item.material.dispose();
          item.geometry.dispose();
        }
      });
    },
  };
}
