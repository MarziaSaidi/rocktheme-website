import {
  BufferAttribute,
  CustomBlending,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  OneFactor,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
  ZeroFactor,
} from "three";

/*
 * PROTOTYPE: the light rises out of the lake.
 *
 * On entry a glow wells up under the water just before the doorway, like the
 * rift's mist at the foot of the About mountain. Rings of ripples run out
 * from it across the surface, and grains of light break the surface one by
 * one, climb in a slow spiral and gather into a knot of light in the
 * opening. The knot drifts ahead of the camera as it comes through; at the
 * release the grains are spent into the flying light.
 *
 * Everything is a pure function of the journey clock and the knot's position.
 */

const GRAINS = 2200;
const RINGS = 5;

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

const COLOURS = /* glsl */ `
const vec3 CRACK_DEEP = vec3(0.545, 0.361, 0.965);
const vec3 CRACK_CORE = vec3(0.663, 0.439, 1.0);
const vec3 MOONLIT = vec3(0.769, 0.667, 0.941);
const vec3 PORCELAIN = vec3(0.957, 0.933, 0.98);
`;

const NOISE = /* glsl */ `
float lHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float lNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(lHash(i), lHash(i + vec2(1.0, 0.0)), u.x), mix(lHash(i + vec2(0.0, 1.0)), lHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float lFbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * lNoise(p);
    p = p * 2.03 + vec2(3.1, 7.7);
    a *= 0.5;
  }
  return v;
}
`;

const SURFACE_VERTEX = /* glsl */ `
varying vec2 vUv2;
void main() {
  vUv2 = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/** The glow under the water: soft, drifting, brightest at its heart. */
const WELL_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uStrength;
varying vec2 vUv2;
${COLOURS}
${NOISE}
void main() {
  float r = length(vUv2);
  vec2 drift = vUv2 * 2.6 + vec2(uTime * 0.25, -uTime * 0.18);
  float cloud = lFbm(drift + lFbm(drift * 0.8 + uTime * 0.1) * 1.2);
  float body = exp(-r * r * 5.0) * (0.55 + 0.75 * cloud);
  float heart = exp(-r * r * 40.0);
  vec3 colour = mix(CRACK_DEEP, CRACK_CORE, cloud) * body + MOONLIT * heart * 0.8;
  colour *= 1.0 - smoothstep(0.7, 1.0, r);
  gl_FragColor = vec4(colour * uStrength, 0.0);
  #include <colorspace_fragment>
}
`;

/** A ripple: a thin bright ring running out across the surface and fading. */
const RING_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uAge;
uniform float uStrength;
varying vec2 vUv2;
${COLOURS}
${NOISE}
void main() {
  if (uAge <= 0.0 || uAge > 2.2) discard;
  float r = length(vUv2);
  float radius = 0.06 + uAge * 0.42;
  float width = 0.012 + uAge * 0.02;
  // Broken a little, as light on moving water is.
  float wobble = lNoise(vec2(atan(vUv2.y, vUv2.x) * 3.0, uAge * 2.0)) * 0.025;
  float ring = exp(-pow((r - radius - wobble) / width, 2.0));
  float fade = (1.0 - smoothstep(0.0, 2.2, uAge)) * smoothstep(0.0, 0.08, uAge);
  gl_FragColor = vec4(mix(MOONLIT, CRACK_CORE, smoothstep(0.0, 1.5, uAge)) * ring * fade * uStrength, 0.0);
  #include <colorspace_fragment>
}
`;

const GRAIN_VERTEX = /* glsl */ `
attribute vec2 corner;
/** where it breaks the surface (x, z), departure, climb time */
attribute vec4 iSource;
/** orbit seed, size, spiral seed, - */
attribute vec4 iSeed;
uniform vec3 uCentre;
uniform vec3 uKnot;
uniform float uTime;
uniform float uRelease;
uniform vec2 uViewport;
varying vec2 vCorner;
varying float vAlpha;
varying float vSoft;
varying vec3 vColour;
${COLOURS}

void main() {
  float depart = iSource.z;
  float travel = iSource.w;
  float u = clamp((uTime - depart) / travel, 0.0, 1.0);
  float e = u * u * (3.0 - 2.0 * u);

  vec3 source = uCentre + vec3(iSource.x, 0.0, iSource.y);
  // Straight up out of the water in a slow spiral, then in to the knot.
  float turn = iSeed.z * 6.2832 + u * 4.0;
  vec3 lifted = source + vec3(cos(turn) * 0.12, 0.55 + iSeed.z * 0.35, sin(turn) * 0.12);
  float a = iSeed.x * 6.2832 + uTime * (1.4 + iSeed.x * 1.2);
  float b = iSeed.x * 17.0 + uTime * 0.8;
  float r = 0.05 + 0.17 * fract(iSeed.x * 7.13) * (1.0 - 0.4 * e);
  vec3 target = uKnot + vec3(cos(a) * cos(b), sin(b) * 0.7, sin(a) * cos(b)) * r;
  float rise = smoothstep(0.0, 0.55, u);
  vec3 p = mix(mix(source, lifted, rise), mix(lifted, target, e), e);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;
  float depth = max(-mv.z, 0.05);
  float soft = smoothstep(2.4, 0.6, depth);
  float worldSize = mix(0.006, 0.018, iSeed.y * iSeed.y);
  float px = worldSize * projectionMatrix[1][1] * uViewport.y * 0.5 / depth;
  px = clamp(px * (1.0 + soft * 0.6), 0.75, 20.0);
  clip.xy += corner * px * 2.0 / uViewport * clip.w;

  float born = smoothstep(0.0, 0.1, uTime - depart);
  float spent = 1.0 - smoothstep(0.0, 0.1, uTime - uRelease);
  float clear = smoothstep(0.3, 1.0, depth);
  float gathered = smoothstep(0.8, 1.0, u);
  vAlpha = born * spent * clear * (0.35 + 0.45 * iSeed.y) * mix(0.9, 0.42, gathered) / (1.0 + soft * 2.5);
  float heat = e * e;
  vColour = mix(CRACK_DEEP, CRACK_CORE, smoothstep(0.0, 0.5, u));
  vColour = mix(vColour, MOONLIT, smoothstep(0.6, 0.95, heat));
  vColour = mix(vColour, PORCELAIN, smoothstep(0.95, 1.0, heat) * (1.0 - smoothstep(0.03, 0.08, r)));
  vCorner = corner;
  vSoft = soft;
  gl_Position = clip;
}
`;

const GRAIN_FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vCorner;
varying float vAlpha;
varying float vSoft;
varying vec3 vColour;
void main() {
  float d = length(vCorner);
  float a = (1.0 - smoothstep(mix(0.3, 0.0, vSoft), 1.0, d)) * vAlpha;
  if (a < 0.002) discard;
  gl_FragColor = vec4(vColour * a, 0.0);
}
`;

export type LakeRise = Readonly<{
  group: Group;
  /** Journey seconds, the knot's place, and when the grains are spent into the light. */
  update: (time: number, knot: Vector3, release: number) => void;
  dispose: () => void;
}>;

/** `centre`: where on the lake the light wells up (y is the water surface). */
export function createLakeRise(centre: Vector3): LakeRise {
  const group = new Group();
  let seed = 0x51ed27;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Laid flat by each mesh's turn; the shaders read the plane's own xy.
  const flat = new PlaneGeometry(2, 2);

  const wellMaterial = new ShaderMaterial({
    vertexShader: SURFACE_VERTEX,
    fragmentShader: WELL_FRAGMENT,
    uniforms: { uTime: { value: 0 }, uStrength: { value: 0 } },
    side: DoubleSide,
    ...ADD,
  });
  const well = new Mesh(flat, wellMaterial);
  well.rotation.x = -Math.PI / 2;
  well.position.copy(centre).setY(centre.y + 0.004);
  well.scale.setScalar(1.9);
  well.renderOrder = 2;
  group.add(well);

  const rings = Array.from({ length: RINGS }, (_, k) => {
    const material = new ShaderMaterial({
      vertexShader: SURFACE_VERTEX,
      fragmentShader: RING_FRAGMENT,
      uniforms: { uAge: { value: 0 }, uStrength: { value: 0 } },
      side: DoubleSide,
      ...ADD,
    });
    const mesh = new Mesh(flat, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.copy(centre).setY(centre.y + 0.006);
    mesh.scale.setScalar(1.7);
    mesh.renderOrder = 3;
    group.add(mesh);
    return { material, start: 0.25 + k * 0.32 + random() * 0.08 };
  });

  const shape = new InstancedBufferGeometry();
  shape.setAttribute("corner", new BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2));
  shape.setIndex([0, 1, 2, 0, 2, 3]);
  const sources = new Float32Array(GRAINS * 4);
  const seeds = new Float32Array(GRAINS * 4);
  for (let g = 0; g < GRAINS; g++) {
    // Mostly from the heart of the glow, a few further out.
    const radius = 0.6 * Math.pow(random(), 1.6);
    const angle = random() * Math.PI * 2;
    sources.set(
      [Math.cos(angle) * radius, Math.sin(angle) * radius, 0.35 + Math.pow(random(), 0.8) * 1.0, 0.7 + random() * 0.5],
      g * 4,
    );
    seeds.set([random(), random(), random(), 0], g * 4);
  }
  shape.setAttribute("iSource", new InstancedBufferAttribute(sources, 4));
  shape.setAttribute("iSeed", new InstancedBufferAttribute(seeds, 4));
  shape.instanceCount = GRAINS;
  const grainMaterial = new ShaderMaterial({
    vertexShader: GRAIN_VERTEX,
    fragmentShader: GRAIN_FRAGMENT,
    uniforms: {
      uCentre: { value: centre.clone() },
      uKnot: { value: new Vector3() },
      uTime: { value: -10 },
      uRelease: { value: 100 },
      uViewport: { value: new Vector2(1, 1) },
    },
    ...ADD,
  });
  const grains = new Mesh(shape, grainMaterial);
  grains.frustumCulled = false;
  grains.renderOrder = 7;
  grains.onBeforeRender = (renderer) => {
    renderer.getDrawingBufferSize(grainMaterial.uniforms.uViewport!.value as Vector2);
  };
  group.add(grains);
  group.visible = false;

  const smooth = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  return {
    group,
    update: (time, knot, release) => {
      group.visible = time > 0 && time < release + 1.6;
      wellMaterial.uniforms.uTime!.value = time;
      // Wells up, holds while the grains leave it, and sinks away after the release.
      wellMaterial.uniforms.uStrength!.value = smooth(0, 0.5, time) * (1 - smooth(release - 0.3, release + 1.2, time)) * 0.9;
      rings.forEach((ring) => {
        ring.material.uniforms.uAge!.value = time - ring.start;
        ring.material.uniforms.uStrength!.value = 2.6;
      });
      grainMaterial.uniforms.uTime!.value = time;
      (grainMaterial.uniforms.uKnot!.value as Vector3).copy(knot);
      grainMaterial.uniforms.uRelease!.value = release;
      grains.visible = time < release + 0.15;
    },
    dispose: () => {
      flat.dispose();
      shape.dispose();
      wellMaterial.dispose();
      grainMaterial.dispose();
      rings.forEach((ring) => ring.material.dispose());
    },
  };
}
