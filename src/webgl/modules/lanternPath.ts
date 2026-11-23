import {
  BoxGeometry,
  BufferAttribute,
  CatmullRomCurve3,
  Color,
  CustomBlending,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  OneFactor,
  PlaneGeometry,
  PointLight,
  ShaderMaterial,
  Vector2,
  Vector3,
  ZeroFactor,
  type Material,
} from "three";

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

/** One hop, from landing to landing, in seconds. */
const HOP = { rest: 0.3, climb: 0.22, arc: 0.48 } as const;
const HOP_LENGTH = HOP.rest + HOP.climb + HOP.arc;
/** When the light lands in the first lamp. */
const FIRST_LANDING = 0.6;
const LAMPS = 4;

export type LanternPathOptions = Readonly<{
  /** The doorway's centre line and its plane. */
  doorX: number;
  doorZ: number;
  /** Stone to pave with: the doorway's own, so the path is of a piece with it. */
  stone: Material | null;
}>;

export type LanternPath = Readonly<{
  group: Group;
  /** Seconds since the light set off (negative before), a clock for flicker, and where the light comes in from. */
  update: (time: number, elapsed: number, from: Vector3) => void;
  /** When the light lands in lamp `index`. */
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
void main() {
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
void main() {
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

  // ---- the paving: fitted flagstones, two or three across, seams of water
  const stoneShape = new BoxGeometry(1, 1, 1, 3, 1, 3);
  {
    const p = stoneShape.attributes.position as BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const edge = Math.max(Math.abs(x), Math.abs(z)) * 2;
      const round = Math.pow(Math.max(0, edge - 0.55) / 0.45, 2) * 0.1;
      p.setX(i, x * (1 - round * 0.5));
      p.setZ(i, z * (1 - round * 0.5));
      if (y > 0) p.setY(i, y - round * 0.6 + Math.sin(x * 11.3 + z * 8.1) * 0.04);
    }
    stoneShape.translate(0, -0.5, 0);
    stoneShape.computeVertexNormals();
  }
  const stoneMaterial =
    options.stone instanceof MeshStandardMaterial
      ? (() => {
          const material = options.stone.clone();
          // Wet, dark stone: the lamps' light lies on it.
          material.roughness = 0.28;
          material.color = new Color(0x5a5866);
          return material;
        })()
      : new MeshStandardMaterial({ color: 0x2a2a30, roughness: 0.35, metalness: 0 });

  type Stone = {
    x: number;
    z: number;
    w: number;
    d: number;
    turn: number;
    top: number;
    s: number;
    tiltX: number;
    tiltZ: number;
  };
  const stones: Stone[] = [];
  for (let s = 0.2; s < length - 0.3; ) {
    const depth = 0.36 + rng() * 0.12;
    const { centre, across, along } = frameAt(s);
    // Under the water past the last lamp, a little more with every stone.
    const sunk = Math.max(0, s - SINK_FROM) / SINK_SPAN;
    const top = 0.07 - Math.pow(sunk, 1.3) * 0.34;
    // Split the width into two or three stones at uneven points.
    const cuts = rng() < 0.55 ? [rng() * 0.3 + 0.35] : [0.22 + rng() * 0.12, 0.6 + rng() * 0.12];
    const edges = [0, ...cuts, 1];
    for (let k = 0; k < edges.length - 1; k++) {
      const a = edges[k]!;
      const b = edges[k + 1]!;
      const mid = ((a + b) / 2) * 2 - 1;
      const point = centre.clone().addScaledVector(across, mid * HALF_WIDTH);
      stones.push({
        x: point.x + (rng() - 0.5) * 0.05,
        z: point.z + (rng() - 0.5) * 0.05,
        w: (b - a) * HALF_WIDTH * 2 - 0.06,
        d: depth - 0.05,
        turn: along + (rng() - 0.5) * 0.18,
        top: top - rng() * 0.02,
        s,
        tiltX: (rng() - 0.5) * 0.05,
        tiltZ: (rng() - 0.5) * 0.05,
      });
    }
    s += depth;
  }
  const stoneMesh = new InstancedMesh(stoneShape, stoneMaterial, stones.length);
  const dummy = new Object3D();
  /*
   * Nothing shows before entry. On entry the paving rises out of the lake
   * from the doorway outward, just ahead of the light, at `RISE_SPEED`.
   */
  const RISE_SPEED = 9;
  const riseFront = (time: number) => (time < 0 ? -10 : 0.6 + time * RISE_SPEED);
  const stoneRise = new Float32Array(stones.length).fill(-1);
  const placeStones = (front: number) => {
    let changed = false;
    stones.forEach((stone, i) => {
      const u = Math.min(1, Math.max(0, (front - stone.s) / 1.1));
      const rise = 1 - Math.pow(1 - u, 3);
      if (rise === stoneRise[i]) return;
      stoneRise[i] = rise;
      changed = true;
      dummy.position.set(stone.x, stone.top - (1 - rise) * 0.6, stone.z);
      dummy.rotation.set(stone.tiltX, stone.turn, stone.tiltZ);
      dummy.scale.set(stone.w, 0.16, stone.d);
      dummy.updateMatrix();
      stoneMesh.setMatrixAt(i, dummy.matrix);
    });
    if (changed) stoneMesh.instanceMatrix.needsUpdate = true;
  };
  placeStones(-10);
  stoneMesh.frustumCulled = false;
  group.add(stoneMesh);

  // ---- four lamps, alternating sides, in the water beside the paving
  // Far enough out to clear the doorway's back step from the gate.
  const lampAt = [4.2, 7.4, 10.6, 13.8];
  const lamps = lampAt.map((s, i) => {
    const { centre, across } = frameAt(s);
    return centre.addScaledVector(across, (i % 2 === 0 ? 1 : -1) * (HALF_WIDTH + 0.42));
  });
  // Sits almost on the ground, as in the reference: a short stalk, no post.
  const STEM = 0.12;
  const BULB_CENTRE = STEM + BULB_HEIGHT * 0.42;
  const bulbGeometry = bulbShape();
  const stemGeometry = new CylinderGeometry(0.011, 0.016, 1, 6);
  stemGeometry.translate(0, 0.5, 0);
  const stemMaterial = new MeshStandardMaterial({ color: 0x24232a, roughness: 0.45, metalness: 0.5 });
  const EMBERS = 9;

  const parts = lamps.map((at, index) => {
    const lamp = new Group();
    const along = lampAt[index]!;
    // Straight out of the water on its stalk, as the reference's stand in grass.
    lamp.position.copy(at).setY(0.02);
    lamp.rotation.set((rng() - 0.5) * 0.12, 0, (rng() - 0.5) * 0.12);
    const stem = new Mesh(stemGeometry, stemMaterial);
    stem.scale.y = STEM;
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
    const bulb = new Mesh(bulbGeometry, glass);
    bulb.position.y = STEM;
    bulb.rotation.y = rng() * Math.PI;
    // The flame fills most of the bowl; its tip rises out through the rim.
    const flame = sprite(FLAME_FRAGMENT, [0.18, 0.2], FIRE);
    flame.mesh.position.y = STEM + BULB_HEIGHT * 0.52;
    const tip = sprite(FLAME_FRAGMENT, [0.04, 0.12], FIRE_EDGE);
    tip.mesh.position.y = STEM + BULB_HEIGHT * 1.02;
    lamp.add(tip.mesh);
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
    lamp.add(stem, bulb, flame.mesh, halo.mesh, pool);
    group.add(lamp);
    lamp.visible = false;
    return { lamp, along, glass, flame, tip, halo, pool: poolMaterial, embers };
  });

  // ---- the light
  const landing = (index: number) => FIRST_LANDING + Math.min(index, LAMPS - 1) * HOP_LENGTH;
  const heart = (i: number) => lamps[i]!.clone().setY(0.02 + BULB_CENTRE);
  const control = new Vector3();
  const bezier = (p0: Vector3, p1: Vector3, p2: Vector3, u: number, out: Vector3) => {
    const v = 1 - u;
    return out
      .copy(p0)
      .multiplyScalar(v * v)
      .addScaledVector(p1, 2 * v * u)
      .addScaledVector(p2, u * u);
  };

  /** Where the light is at `time`; true while it is out in the air. */
  const lightAt = (time: number, from: Vector3, out: Vector3): boolean => {
    if (time <= 0) {
      out.copy(from);
      return false;
    }
    if (time < FIRST_LANDING) {
      // In past the lens and up over the doorway, slowing as it goes away.
      const u = 1 - Math.pow(1 - time / FIRST_LANDING, 1.6);
      control.set(x0 + 1.6, 6.4, z0 + 0.5);
      bezier(from, control, heart(0), u, out);
      return true;
    }
    const hop = Math.floor((time - FIRST_LANDING) / HOP_LENGTH);
    if (hop >= LAMPS - 1) {
      out.copy(heart(LAMPS - 1));
      return false;
    }
    const local = time - landing(hop);
    const here = heart(hop);
    if (local < HOP.rest) {
      out.copy(here);
      return false;
    }
    const top = here.clone().setY(BULB_CENTRE + 1.7);
    if (local < HOP.rest + HOP.climb) {
      // Straight up out of the lamp, slowing toward the top.
      const u = (local - HOP.rest) / HOP.climb;
      out.lerpVectors(here, top, 1 - Math.pow(1 - u, 2));
      return true;
    }
    // Over the path and down into the next lamp, gathering speed.
    const u = Math.pow((local - HOP.rest - HOP.climb) / HOP.arc, 1.4);
    const next = heart(hop + 1);
    control.lerpVectors(top, next, 0.5).setY(BULB_CENTRE + 2.6);
    bezier(top, control, next, u, out);
    return true;
  };

  // A ball of fire with a thick tapering tail, as in the reference.
  const head = sprite(GLOW_FRAGMENT, [0.42, 0.42], FIRE.clone().lerp(FIRE_CORE, 0.5));
  const headCore = sprite(GLOW_FRAGMENT, [0.15, 0.15], FIRE_CORE);
  // Close-set samples, so the trail reads as one streak, not beads.
  const TRAIL = 140;
  const trail = Array.from({ length: TRAIL }, (_, k) => {
    const size = 0.3 * Math.pow(1 - k / TRAIL, 0.8) + 0.02;
    const f = k / TRAIL;
    const colour = f < 0.35 ? FIRE_CORE.clone().lerp(FIRE, f / 0.35) : FIRE.clone().lerp(FIRE_EDGE, (f - 0.35) / 0.65);
    const s = sprite(GLOW_FRAGMENT, [size, size], colour);
    group.add(s.mesh);
    return s;
  });
  group.add(head.mesh, headCore.mesh);
  const lightLamp = new PointLight(0xd8c8ff, 0, 9, 2);
  group.add(lightLamp);
  const here = new Vector3();
  const past = new Vector3();

  const update = (time: number, elapsed: number, from: Vector3) => {
    const front = riseFront(time);
    placeStones(front);
    parts.forEach((part) => {
      // Each lamp grows up out of the water just before the light reaches it.
      const u = Math.min(1, Math.max(0, (front - (part.along - 1.2)) / 1.4));
      const grow = u <= 0 ? 0 : 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
      part.lamp.visible = grow > 0.001;
      part.lamp.scale.setScalar(Math.max(0.001, grow));
    });
    const flying = lightAt(time, from, here);
    const flicker = 0.92 + 0.08 * Math.sin(elapsed * 23) * Math.sin(elapsed * 7);
    head.mesh.position.copy(here);
    headCore.mesh.position.copy(here);
    head.material.uniforms.uStrength!.value = flying ? 1.05 * flicker : 0;
    headCore.material.uniforms.uStrength!.value = flying ? 2.2 : 0;
    lightLamp.position.copy(here);
    lightLamp.intensity = flying ? 3.5 : 0;
    trail.forEach((s, k) => {
      const out = lightAt(time - (k + 1) * 0.0019, from, past);
      s.mesh.position.copy(past);
      s.material.uniforms.uStrength!.value = flying && out ? 0.06 * Math.pow(1 - k / TRAIL, 1.2) : 0;
    });

    parts.forEach((part, i) => {
      const age = time - landing(i);
      // Catches, flares a little past full, and settles to a steady burn.
      const catching = age <= 0 ? 0 : Math.min(1, age / 0.1);
      const flare = age > 0 ? 0.45 * Math.exp(-age * 4) : 0;
      const steady = 0.93 + 0.07 * Math.sin(elapsed * 2.1 + i * 1.9);
      const level = catching * (steady + flare);
      part.glass.uniforms.uLit!.value = Math.min(1, level);
      part.flame.material.uniforms.uStrength!.value = level * 1.15;
      part.flame.material.uniforms.uTime!.value = elapsed + i;
      part.tip.material.uniforms.uStrength!.value = level * 1.1;
      part.tip.material.uniforms.uTime!.value = elapsed * 1.3 + i;
      part.halo.material.uniforms.uStrength!.value = level * 0.18;
      part.pool.uniforms.uStrength!.value = level * 0.22;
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

  return {
    group,
    update,
    landing,
    lamps,
    curve,
    dispose: () => {
      stoneShape.dispose();
      stoneMaterial.dispose();
      bulbGeometry.dispose();
      stemGeometry.dispose();
      stemMaterial.dispose();
      group.traverse((item) => {
        if (item instanceof Mesh && item.material instanceof ShaderMaterial) {
          item.material.dispose();
          item.geometry.dispose();
        }
      });
    },
  };
}
