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
  Points,
  PointLight,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  ZeroFactor,
  type Material,
} from "three";

import { createCrackEnergy } from "./crackEnergy";
import { createFlagstones } from "./flagstones";
import { createRiftVapour, type RiftVapour } from "./riftVapour";

/*
 * PROTOTYPE: the lantern path beyond the doorway.
 *
 * A paved path leaves the doorway's step and runs out over the lake between
 * four glass lamps, two on each side. On entry a light comes in past the lens, lands in
 * the first lamp and lights it; a tongue of flame climbs out of the lit lamp
 * and arcs over to the next, on the other side of the path, four times. After
 * the last lamp the paving sinks into the water.
 *
 * The hop is measured from the reference shot (shot ledger in
 * design/screenshots/stage-108-lantern-path/reference): a rest while the lamp
 * catches, a climb straight up, then an arc that dives into the next lamp.
 * Everything is a pure function of one clock: seconds since the light set off.
 */

/*
 * The site's own light: white at the heart, moonlit #c4aaf0 in the body,
 * lavender #b793d2 at the edges. The reference's fire, in the site's colours.
 */
const FIRE_CORE = new Color(0xf6f1ff);
const FIRE = new Color(0xc4aaf0);
const FIRE_EDGE = new Color(0xb793d2);
const BULB_LIT = new Color(0xe2d6ff);
const GLASS_COLD = new Color(0xd8cdf5);
const WHITE_HOT = new Color(0xfbf8ff);

/**
 * One hop, from landing to landing, in seconds, as measured in the reference:
 * the lamp catches and flares, a blob of flame swells on its rim, it shoots
 * straight up, then turns over and dives into the next lamp, gathering speed.
 */
const HOP = { rest: 0.2, swell: 0.1, climb: 0.17, arc: 0.45 } as const;
const HOP_LENGTH = HOP.rest + HOP.swell + HOP.climb + HOP.arc;
/** When the light lands in the first lamp, from when it sets off past the lens. */
const FIRST_LANDING = 0.54;
const LAMPS = 4;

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
  /** Seconds since the click (negative before), a clock for flicker, and where the light comes in from. */
  update: (time: number, elapsed: number, from: Vector3, eye?: Vector3, pointer?: Vector3 | null) => void;
  /**
   * Where the light comes from before it passes the lens: behind the camera,
   * as in the reference, where it overtakes the viewer. Null: it starts at the lens.
   */
  setApproach: (behind: Vector3 | null) => void;
  /** When the light lands in lamp `index`, in seconds since the click. */
  landing: (index: number) => number;
  lamps: readonly Vector3[];
  /** The path's centre line, doorway to the water. */
  curve: CatmullRomCurve3;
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

/** Added light that leaves the canvas's alpha to the page's sky behind it. */
const ADD = {
  transparent: true,
  depthWrite: false,
  blending: CustomBlending,
  blendSrc: OneFactor,
  blendDst: OneFactor,
  blendSrcAlpha: ZeroFactor,
  blendDstAlpha: OneFactor,
} as const;

/* ------------------------------------------------------------- the glass */

const GLASS_VERTEX = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;
varying float vHeight;
varying float vWorldY;
void main() {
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
varying vec3 vNormal;
varying vec3 vView;
varying float vHeight;
varying float vWorldY;
void main() {
  // Into the lake: nothing of the glass shows under the surface.
  if (vWorldY < 0.0) discard;
  float facing = abs(dot(normalize(vNormal), vView));
  float fresnel = pow(1.0 - facing, 2.2);
  // Thin clear glass: the body barely there, the edges and the rim bright.
  float rim = smoothstep(0.86, 0.97, vHeight / 0.34);
  float edge = fresnel + rim * 0.8;
  // Unlit: pale cyan, as in the reference before the light arrives.
  vec3 cold = uCold * (0.03 + edge * 0.85);
  // Lit: still clear; the flame's light tints it warm, the rim catches white.
  vec3 warm = uLitColour * (0.08 + fresnel * 0.4) + uCore * rim * 0.7 + uCore * pow(fresnel, 3.0) * 0.5;
  vec3 colour = mix(cold, warm, uLit);
  float alpha = mix(0.05 + edge * 0.6, 0.08 + edge * 0.5, uLit);
  gl_FragColor = vec4(colour * alpha, alpha);
  #include <colorspace_fragment>
}
`;

/**
 * The reference's glass tulip: a point at the bottom, a full round belly, a
 * slight waist, and an open rim that flares out in four soft ruffles. Open at
 * the top, so the flame's tip can rise out of it.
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
    else if (t < 0.42) r = 0.14 * Math.pow(Math.sin((Math.PI / 2) * ((t - 0.04) / 0.38)), 0.55) * 0.96 + 0.006;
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
}
`;
/** A flame: an upright teardrop of light that wavers. */
const FLAME_FRAGMENT = /* glsl */ `
precision highp float;
uniform vec3 uColour;
uniform float uStrength;
uniform float uTime;
varying vec2 vUv2;
void main() {
  vec2 p = vUv2;
  // Licks: the flame leans and wobbles more toward its tip.
  float lift = (p.y + 1.0) * 0.5;
  p.x += (sin(p.y * 4.0 + uTime * 7.0) * 0.12 + sin(uTime * 3.1) * 0.06) * lift;
  // A round body low down, drawn up into a leaning tip.
  float width = mix(0.55, 0.08, pow(clamp((p.y + 0.6) / 1.6, 0.0, 1.0), 1.8));
  float body = exp(-pow(p.x / width, 2.0) * 2.2);
  body *= smoothstep(-0.95, -0.45, p.y) * (1.0 - smoothstep(0.7, 1.0, p.y));
  body *= 1.0 - smoothstep(0.85, 1.0, abs(vUv2.x));
  // Yellow-white at the heart, orange round the edges, as in the reference.
  vec3 colour = mix(vec3(0.72, 0.58, 0.82), vec3(0.98, 0.96, 1.0), smoothstep(0.2, 0.75, body));
  colour = mix(colour, uColour, 0.25);
  gl_FragColor = vec4(colour * body * uStrength, 0.0);
  #include <colorspace_fragment>
}
`;
const POOL_VERTEX = /* glsl */ `
varying vec2 vUv2;
void main() {
  vUv2 = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
const POOL_FRAGMENT = /* glsl */ `
precision highp float;
uniform vec3 uColour;
uniform float uStrength;
varying vec2 vUv2;
void main() {
  float r = length(vUv2);
  // Soft all the way out: light spilling on wet stone, not a painted disc.
  float pool = exp(-r * r * 5.5) * (1.0 - smoothstep(0.5, 1.0, r));
  gl_FragColor = vec4(uColour * pool * uStrength, 0.0);
  #include <colorspace_fragment>
}
`;

/*
 * The flying light is made of particles, the same grains as the doorway's
 * passage (entryVortex) and the About mountain's rift dust (bioDust): each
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
  // Nearer the lens a grain grows and goes out of focus, as the rift's dust does.
  float soft = smoothstep(2.6, 0.7, depth);
  float worldSize = mix(0.005, 0.02, iSeed.y * iSeed.y) * (1.0 + age01 * 0.5);
  float px = worldSize * projectionMatrix[1][1] * uViewport.y * 0.5 / depth;
  px = clamp(px * (1.0 + soft * 1.6), 0.75, 70.0);
  clip.xy += corner * px * 2.0 / uViewport * clip.w;

  vCorner = corner;
  vSoft = soft;
  vAlpha = alive * pow(1.0 - age01, 2.2) * (0.35 + 0.65 * iSeed.y) / (1.0 + soft * 2.5);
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
  float a = (1.0 - smoothstep(mix(0.3, 0.0, vSoft), 1.0, d)) * vAlpha * uStrength;
  if (a < 0.002) discard;
  // Added light; the canvas's alpha stays the sky's.
  gl_FragColor = vec4(vColour * a, 0.0);
}
`;

/*
 * The rift's vapour, held in each lamp: the About mountain's wisps
 * (riftVapour.ts), small enough for the glass. Soft quads filled with flowing
 * noise filaments and bright threads where they fold, rising in a slow swirl
 * from the bottom of the bowl, a few spilling over the rim, in the rift's own
 * violet, ice, cyan, lavender and pink. Pure functions of time: each wisp
 * cycles up the bowl forever, so nothing is simulated.
 */
const LAMP_WISPS = 44;
const LAMP_GLITTER = 40;
const LAMP_VAPOUR_HEAD = /* glsl */ `
uniform float uTime;
uniform vec4 uLamp[4];
uniform float uLevel[4];
uniform float uBulbBase;
uniform float uBulbHeight;
// The glass's inner radius at a height (0 bottom, 1 rim), a little inside it.
float bowl(float t) {
  float r = t < 0.42 ? 0.135 * pow(sin(1.5708 * clamp(t / 0.42, 0.0, 1.0)), 0.55) : 0.135 - pow((t - 0.42) / 0.46, 1.5) * 0.02;
  return max(r, 0.01) * 0.62;
}
// Where wisp (seed) is in lamp k at a moment, at About's pace (riftVapour.ts):
// a slow upward current, about 0.066 of the height a second, each wisp living
// 7 to 13 s and fading in over 1.6 s, held on its own line round the bowl and
// swaying on the rift's gentle curl. No spin.
vec3 vapourPlace(vec4 seed, float k, float time, out float fade) {
  float life = 7.0 + seed.z * 6.0;
  float age = fract(seed.x + time / life) * life;
  float rate = 0.066 * (0.75 + seed.w * 0.5) * 1.15;
  // Born low in the bowl, a few higher, rising from there.
  float t = 0.05 + seed.y * seed.y * 0.45 + rate * age;
  float phase = seed.w * 6.28;
  // The rift's curl, with height and slowly in time.
  float y = t * 0.82;
  float curlA = sin(y * 19.0 + time * 0.55 + phase) * 0.9 + sin(y * 43.0 - time * 0.9 + phase * 2.0) * 0.45;
  float curlB = cos(y * 17.0 - time * 0.5 + phase) * 0.5;
  float angle = seed.x * 6.2832 * 7.0 + curlB * 0.35 + time * 0.03;
  float inner = bowl(min(t, 1.0)) * (0.3 + 0.7 * fract(seed.w * 5.3));
  // Over the rim it opens out and thins, as the rift's does near the peak.
  float r = inner + curlA * 0.012 + max(0.0, t - 1.0) * 0.25;
  vec3 local = vec3(cos(angle) * r, uBulbBase + t * uBulbHeight, sin(angle) * r);
  fade = min(1.0, age / 1.6) * (1.0 - smoothstep(life * 0.8, life, age)) * (1.0 - smoothstep(0.9, 1.15, t));
  vec4 lamp = uLamp[int(k)];
  return lamp.xyz + local * lamp.w;
}
vec3 vapourAt(vec4 seed, float k, float time, out vec3 velocity, out float fade) {
  float before;
  vec3 here = vapourPlace(seed, k, time, fade);
  velocity = (here - vapourPlace(seed, k, time - 0.1, before)) / 0.1;
  // Across the wrap from one life to the next, no streak.
  if (length(velocity) > 0.5) velocity = vec3(0.0, 0.03, 0.0);
  return here;
}
`;
const LAMP_WISP_VERTEX = /* glsl */ `
attribute vec4 iSeed;
attribute float iLampIndex;
varying vec2 vUv;
varying vec4 vData;
varying float vHeat;
${LAMP_VAPOUR_HEAD}
void main() {
  vec3 velocity;
  float fade;
  vec3 world = vapourAt(iSeed, iLampIndex, uTime, velocity, fade);
  vec4 centre = modelViewMatrix * vec4(world, 1.0);
  vec3 motion = (modelViewMatrix * vec4(velocity, 0.0)).xyz;
  vec2 along = length(motion.xy) > 0.00001 ? normalize(motion.xy) : vec2(0.0, 1.0);
  vec2 across = vec2(along.y, -along.x);
  float size = (0.026 + iSeed.w * 0.03) * (0.6 + min(1.0, (world.y - uLamp[int(iLampIndex)].y) / 0.2) * 0.7) * uLamp[int(iLampIndex)].w;
  float stretch = 1.6 + min(0.8, length(velocity) * 4.0);
  centre.xy += (across * position.x + along * position.y * stretch) * size;
  vUv = position.xy * 2.0;
  vData = vec4(size, fade * 0.38 * uLevel[int(iLampIndex)], fract(iSeed.y * 3.7 + iLampIndex * 0.23), iSeed.w);
  vHeat = clamp(length(velocity) * 6.0, 0.0, 1.0);
  gl_Position = projectionMatrix * centre;
}
`;
const LAMP_WISP_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec3 uLavender;
uniform vec3 uViolet;
uniform vec3 uIce;
uniform vec3 uCyan;
uniform vec3 uPink;
uniform vec3 uCore;
varying vec2 vUv;
varying vec4 vData;
varying float vHeat;
float vHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(vHash(i), vHash(i + vec2(1.0, 0.0)), u.x), mix(vHash(i + vec2(0.0, 1.0)), vHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float vFbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * vNoise(p);
    p = p * 2.07 + vec2(3.1, 7.7);
    amplitude *= 0.5;
  }
  return value;
}
void main() {
  float r = length(vUv);
  if (r > 1.0) discard;
  float seed = vData.w * 31.0;
  // The rift's filaments: noise drawn out along the wisp, flowing.
  vec2 q = vec2(vUv.x * 1.3, vUv.y * 0.55 - uTime * 0.3) + seed;
  float filaments = vFbm(q + vec2(vFbm(q * 0.7 + seed), 0.0) * 1.6);
  float falloff = 1.0 - smoothstep(0.15, 1.0, r);
  float shape = falloff * smoothstep(0.4, 0.72, filaments);
  float threads = (1.0 - smoothstep(0.0, 0.045, abs(filaments - 0.55))) * falloff;
  float alpha = (shape * 0.6 + threads * 0.15) * vData.y;
  if (alpha < 0.003) discard;
  float c = fract(vData.z + filaments * 0.35);
  vec3 colour = mix(uViolet, uIce, smoothstep(0.0, 0.25, c));
  colour = mix(colour, uCyan, smoothstep(0.25, 0.45, c));
  colour = mix(colour, uLavender, smoothstep(0.45, 0.65, c));
  colour = mix(colour, uPink, smoothstep(0.65, 0.85, c));
  colour = mix(colour, uViolet, smoothstep(0.85, 1.0, c));
  colour = mix(colour, uCore, clamp(threads * (0.3 + vHeat * 0.2), 0.0, 0.55));
  // Added light only: the gate canvas keeps its alpha for the sky.
  gl_FragColor = vec4(colour * alpha * 1.35, 0.0);
  #include <colorspace_fragment>
}
`;
const LAMP_GLITTER_VERTEX = /* glsl */ `
attribute vec4 iSeed;
attribute float iLampIndex;
uniform float uPixels;
varying float vAlpha;
${LAMP_VAPOUR_HEAD}
void main() {
  vec3 velocity;
  float fade;
  vec3 world = vapourAt(iSeed, iLampIndex, uTime, velocity, fade);
  vec4 view = modelViewMatrix * vec4(world, 1.0);
  float twinkle = pow(0.5 + 0.5 * sin(uTime * (2.0 + iSeed.w * 5.0) + iSeed.w * 40.0), 4.0);
  vAlpha = twinkle * fade * uLevel[int(iLampIndex)];
  gl_PointSize = uPixels * 0.02 / max(0.05, -view.z) * (0.6 + twinkle * 1.2);
  gl_Position = projectionMatrix * view;
}
`;
const LAMP_GLITTER_FRAGMENT = /* glsl */ `
precision highp float;
varying float vAlpha;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p);
  float glint = smoothstep(0.5, 0.0, d);
  glint += (smoothstep(0.06, 0.0, abs(p.x)) + smoothstep(0.06, 0.0, abs(p.y))) * smoothstep(0.5, 0.1, d) * 0.6;
  float a = glint * vAlpha;
  gl_FragColor = vec4(vec3(0.93, 0.92, 1.0) * a, 0.0);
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
      new Vector3(x0 + 0.25, 0, z0 - 6),
      new Vector3(x0 - 0.3, 0, z0 - 12),
      new Vector3(x0 + 0.2, 0, z0 - 18),
      new Vector3(x0, 0, z0 - 25),
    ],
    false,
    "centripetal",
  );
  const length = curve.getLength();
  /** Where the paving starts to go under, and how far it takes to vanish. */
  const SINK_FROM = 14.6;
  const SINK_SPAN = 6.5;
  const HALF_WIDTH = 0.78;
  const tangent = new Vector3();
  const frameAt = (s: number) => {
    const u = Math.min(1, Math.max(0, s / length));
    const centre = curve.getPointAt(u);
    curve.getTangentAt(u, tangent);
    const across = new Vector3(tangent.z, 0, -tangent.x).normalize();
    return { centre, across, along: Math.atan2(tangent.x, tangent.z) };
  };

  // ---- the paving: crazy-paved flagstones, sinking past the last lamp
  const paving = createFlagstones({
    length,
    // The walkable width stays whole; the extra band either side sinks into the lake.
    halfWidth: HALF_WIDTH + 0.26,
    dryHalfWidth: HALF_WIDTH,
    frameAt,
    topAt: (s) => 0.07 - Math.pow(Math.max(0, s - SINK_FROM) / SINK_SPAN, 1.3) * 0.34,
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
  const crack = createCrackEnergy({ radius: 0.7 });
  crack.uniforms.uViewAxis.value.set(0, 1, 0);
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
  const RISE_SPEED = 9;
  const riseFront = (time: number) => (time < 0 ? -10 : 0.6 + time * RISE_SPEED);

  // ---- four lamps, alternating sides, in the water beside the paving
  // Far enough out to clear the doorway's back step from the gate.
  const lampAt = [4.2, 7.4, 10.6, 13.8];
  const lamps = lampAt.map((s, i) => {
    const { centre, across } = frameAt(s);
    // The first on the right, as in the reference, then alternating.
    return centre.addScaledVector(across, (i % 2 === 0 ? -1 : 1) * (HALF_WIDTH + 0.42));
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
  const stemMaterial = new MeshStandardMaterial({ color: 0x24232a, roughness: 0.45, metalness: 0.5 });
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
    // The flame fills most of the bowl; its tip rises out through the rim.
    const flame = sprite(FLAME_FRAGMENT, [0.18, 0.2], FIRE);
    flame.mesh.position.y = STEM + BULB_HEIGHT * 0.52;
    const tip = sprite(FLAME_FRAGMENT, [0.04, 0.12], FIRE_EDGE);
    tip.mesh.position.y = STEM + BULB_HEIGHT * 1.02;
    const halo = sprite(GLOW_FRAGMENT, [0.55, 0.55], FIRE.clone().lerp(BULB_LIT, 0.4));
    halo.mesh.position.y = BULB_CENTRE;
    const poolMaterial = new ShaderMaterial({
      vertexShader: POOL_VERTEX,
      fragmentShader: POOL_FRAGMENT,
      uniforms: { uColour: { value: FIRE.clone().lerp(BULB_LIT, 0.35) }, uStrength: { value: 0 } },
      ...ADD,
    });
    const pool = new Mesh(new PlaneGeometry(2.8, 2.8), poolMaterial);
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.08;
    pool.renderOrder = 2;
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
     * No painted glow: no halo, no light disc on the water, no flame sprite.
     * The vapour and its glitter are what shine; a small real light lets the
     * stones and the water take it.
     */
    const glow = new PointLight(0xb98cff, 0, 3.2, 2);
    glow.position.y = BULB_CENTRE;
    lamp.add(stem, bulb, glow);
    group.add(lamp);
    lamp.visible = false;
    return { lamp, along, glass, flame, tip, halo, pool: poolMaterial, embers, glow };
  });

  // ---- the rift's vapour in every lamp, one draw for all four
  const lampUniform = lamps.map((at) => new Vector4(at.x, 0.02, at.z, 0));
  const lampLevel = lamps.map(() => 0);
  const vapourShared = {
    uTime: { value: 0 },
    uLamp: { value: lampUniform },
    uLevel: { value: lampLevel },
    uBulbBase: { value: STEM },
    uBulbHeight: { value: BULB_HEIGHT },
  };
  const vapourSeeds = (perLamp: number) => {
    const seeds = new Float32Array(lamps.length * perLamp * 4);
    const index = new Float32Array(lamps.length * perLamp);
    for (let k = 0; k < lamps.length; k++) {
      for (let w = 0; w < perLamp; w++) {
        const n = k * perLamp + w;
        seeds[n * 4] = (w + rng()) / perLamp;
        seeds[n * 4 + 1] = rng();
        seeds[n * 4 + 2] = rng();
        seeds[n * 4 + 3] = rng();
        index[n] = k;
      }
    }
    return { seeds, index };
  };
  const wispGeometry = new InstancedBufferGeometry();
  {
    const quad = new PlaneGeometry(1, 1);
    wispGeometry.index = quad.index;
    wispGeometry.setAttribute("position", quad.getAttribute("position"));
    const { seeds, index } = vapourSeeds(LAMP_WISPS);
    wispGeometry.setAttribute("iSeed", new InstancedBufferAttribute(seeds, 4));
    wispGeometry.setAttribute("iLampIndex", new InstancedBufferAttribute(index, 1));
    wispGeometry.instanceCount = lamps.length * LAMP_WISPS;
  }
  const wispMaterial = new ShaderMaterial({
    vertexShader: LAMP_WISP_VERTEX,
    fragmentShader: LAMP_WISP_FRAGMENT,
    uniforms: {
      ...vapourShared,
      uLavender: { value: new Color("#b98cff") },
      uViolet: { value: new Color("#8a4dff") },
      uIce: { value: new Color("#4f9dff") },
      uCyan: { value: new Color("#5cf0ff") },
      uPink: { value: new Color("#ff7fd8") },
      uCore: { value: new Color("#ffffff") },
    },
    side: DoubleSide,
    ...ADD,
  });
  const lampWisps = new Mesh(wispGeometry, wispMaterial);
  lampWisps.frustumCulled = false;
  lampWisps.renderOrder = 3;
  const glitterGeometry = new InstancedBufferGeometry();
  {
    glitterGeometry.setAttribute("position", new BufferAttribute(new Float32Array(3), 3));
    const { seeds, index } = vapourSeeds(LAMP_GLITTER);
    glitterGeometry.setAttribute("iSeed", new InstancedBufferAttribute(seeds, 4));
    glitterGeometry.setAttribute("iLampIndex", new InstancedBufferAttribute(index, 1));
    glitterGeometry.instanceCount = lamps.length * LAMP_GLITTER;
  }
  const glitterMaterial = new ShaderMaterial({
    vertexShader: LAMP_GLITTER_VERTEX,
    fragmentShader: LAMP_GLITTER_FRAGMENT,
    uniforms: { ...vapourShared, uPixels: { value: 900 } },
    ...ADD,
  });
  const lampGlitter = new Points(glitterGeometry, glitterMaterial);
  lampGlitter.frustumCulled = false;
  lampGlitter.renderOrder = 4;
  const viewport = new Vector2();
  lampGlitter.onBeforeRender = (renderer, _scene, camera) => {
    renderer.getDrawingBufferSize(viewport);
    const projection = (camera as unknown as { projectionMatrix: { elements: number[] } }).projectionMatrix;
    glitterMaterial.uniforms.uPixels!.value = (viewport.y * projection.elements[5]!) / 2;
  };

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
    const half = 0.016 + 0.125 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(u, 0.7))), 0.8) * (1 - u * 0.25);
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
  /** Just over the rim, where the flame gathers before it leaps. */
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
      c1.copy(from).lerp(target, 0.55).setY(from.y + 0.5);
      c2.copy(target).setY(target.y + 1.1);
      cubic(from, c1, c2, target, u, out);
      return FLYING;
    }
    const hop = Math.floor((time - FIRST_LANDING) / HOP_LENGTH);
    if (hop >= LAMPS - 1) {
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
    const top = rim.clone().setY(rim.y + 1.5);
    if (local < HOP.rest + HOP.swell + HOP.climb) {
      // Straight up out of the lamp, slowing toward the top.
      const u = (local - HOP.rest - HOP.swell) / HOP.climb;
      out.lerpVectors(rim, top, 1 - Math.pow(1 - u, 2));
      return FLYING;
    }
    // Over the top and down into the next lamp, steeply, gathering speed.
    const u = Math.pow((local - HOP.rest - HOP.swell - HOP.climb) / HOP.arc, 1.35);
    const next = heart(hop + 1);
    c1.copy(top).lerp(next, 0.3).setY(top.y + 0.7);
    c2.copy(next).setY(next.y + 2.3);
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
  grainGeometry.setAttribute("corner", new BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2));
  grainGeometry.setIndex([0, 1, 2, 0, 2, 3]);
  {
    const seeds = new Float32Array(GRAIN_COUNT * 4);
    const scatter = new Float32Array(GRAIN_COUNT * 4);
    const gaussian = () => Math.sqrt(-2 * Math.log(Math.max(1e-6, rng()))) * Math.cos(2 * Math.PI * rng());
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

  const update = (time: number, elapsed: number, from: Vector3, eye?: Vector3, pointer?: Vector3 | null) => {
    const front = riseFront(time);
    paving.setFront(front);
    // The joints light just ahead of the camera as it walks, and under the mouse.
    if (eye && time > 0) {
      let best = 0;
      let bestD = Infinity;
      for (let k = 0; k < pathSamples.length; k++) {
        const p = pathSamples[k]!;
        const d = (p.x - eye.x) ** 2 + (p.z - eye.z) ** 2;
        if (d < bestD) {
          bestD = d;
          best = k;
        }
      }
      const ahead = pathSamples[Math.min(pathSamples.length - 1, best + 11)]!;
      crackTarget.copy(pointer ?? ahead);
      const point = crack.uniforms.uPoint.value;
      if (point.y < -50) point.copy(crackTarget);
      // Followed smoothly, as the doorway follows the pointer.
      point.lerp(crackTarget, 0.15);
      crack.uniforms.uPresence.value = Math.min(1, time / 0.8);
    } else {
      crack.uniforms.uPresence.value = 0;
    }
    parts.forEach((part) => {
      // Each lamp grows up out of the water just before the light reaches it.
      const u = Math.min(1, Math.max(0, (front - (part.along - 1.2)) / 1.4));
      const grow = u <= 0 ? 0 : 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
      part.lamp.visible = grow > 0.001;
      part.lamp.scale.setScalar(Math.max(0.001, grow));
      lampUniform[parts.indexOf(part)]!.w = grow;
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

    // The light's recent path, newest first, for the grains to hang along.
    for (let k = 0; k < TRAIL_SAMPLES; k++) {
      const at = light - (k / (TRAIL_SAMPLES - 1)) * TRAIL_SPAN;
      const state = lightAt(at, from, past);
      // Gathering on a rim it is as alive as it has swelled; by the lens it thins in.
      const alive =
        state === FLYING ? (at < FIRST_LANDING && !approaching ? Math.min(1, at / 0.12) : 1) : state > 0 ? state : 0;
      trailSamples[k]!.set(past.x, past.y, past.z, alive);
    }
    grainMaterial.uniforms.uTime!.value = light;
    grainMaterial.uniforms.uElapsed!.value = elapsed;
    vapourShared.uTime.value = elapsed;

    parts.forEach((part, i) => {
      const age = time - landing(i);
      // Catches, flares a little past full, and settles to a steady burn.
      const catching = age <= 0 ? 0 : Math.min(1, age / 0.1);
      const flare = age > 0 ? 0.6 * Math.exp(-age * 4) : 0;
      const steady = 0.93 + 0.07 * Math.sin(elapsed * 2.1 + i * 1.9);
      const level = catching * (steady + flare);
      // Clear glass: it only catches a little of the vapour's light.
      part.glass.uniforms.uLit!.value = Math.min(1, level) * 0.3;
      part.glow.intensity = level * 1.6;
      // As it catches the flame licks up tall and ragged, then settles in the bowl.
      const lick = age > 0 ? Math.exp(-age * 5) : 0;
      part.flame.material.uniforms.uSize!.value.set(0.18 * (1 + 0.5 * lick), 0.2 * (1 + 1.6 * lick));
      part.flame.mesh.position.y = STEM + BULB_HEIGHT * 0.52 + 0.2 * 1.6 * lick * 0.6;
      part.tip.material.uniforms.uSize!.value.set(0.04 * (1 + lick), 0.12 * (1 + 2.5 * lick));
      part.tip.mesh.position.y = STEM + BULB_HEIGHT * 1.02 + 0.12 * 2.5 * lick * 0.7;
      lampLevel[i] = level;
      {
        const copy = riftCopies[i]!;
        const grown = lampUniform[i]!.w;
        copy.holder.visible = level > 0.01 && grown > 0.01;
        copy.holder.scale.setScalar(RIFT_SCALE * Math.max(0.001, grown));
        if (eye) copy.holder.rotation.y = Math.atan2(eye.x - copy.holder.position.x, eye.z - copy.holder.position.z);
        if (copy.holder.visible) {
          copy.vapour.update({
            delta: lastElapsed < 0 ? 1 / 60 : Math.max(0, elapsed - lastElapsed),
            time: elapsed + i * 7.3,
            // Fuller as the lamp catches, settling to the rift's held glow.
            energy: Math.min(2, 0.7 + flare * 2),
            go: 0,
            cursor: null,
          });
        }
      }
      // The vapour is what fills the glass now; the flame is only its faint heart.
      part.flame.material.uniforms.uStrength!.value = level * 0.45;
      part.flame.material.uniforms.uTime!.value = elapsed + i;
      part.tip.material.uniforms.uStrength!.value = level * 0.25;
      part.tip.material.uniforms.uTime!.value = elapsed * 1.3 + i;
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
    landing,
    lamps,
    curve,
    dispose: () => {
      paving.dispose();
      bulbGeometry.dispose();
      stemGeometry.dispose();
      stemMaterial.dispose();
      grainGeometry.dispose();
      grainMaterial.dispose();
      wispGeometry.dispose();
      wispMaterial.dispose();
      glitterGeometry.dispose();
      glitterMaterial.dispose();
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
