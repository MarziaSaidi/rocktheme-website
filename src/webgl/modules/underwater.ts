import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  CanvasTexture,
  ConeGeometry,
  CustomBlending,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  Matrix4,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/*
 * The underwater footer.
 *
 * Under the river at the end of About the camera sinks gently through the
 * surface, then keeps going down: past a coral reef on its right, through
 * schools of reef fish, to a floor of rippled sand. It comes to rest on the
 * sand and looks up the height of the water. "Great Taste" lies written on
 * the sand in grains of light; a few grains at a time come loose and are
 * carried up in two slow streams toward the surface.
 *
 * It has its own scene and draws into its own target. The site's world is
 * drawn as usual above the waterline and this scene below it, so the
 * waterline can rise up the screen as slowly as the scroll asks. Colours are
 * written straight to the screen (no tone mapping).
 *
 * Everything is placed in the river's own frame (`L`), the same frame the
 * upriver camera keys use.
 */

export type UnderwaterPose = Readonly<{ eye: Vector3; target: Vector3; fov: number }>;

/**
 * The light from the surface on an upright screen. Its tall view takes in far
 * more of the bright water overhead than a wide one, so the light is turned
 * down until both read as the same deep water.
 */
const PORTRAIT_LIGHT = 0.6;

/** Depth of the sand, in metres under the river's surface. */
export const SAND_Y = -36;

const NOISE = /* glsl */ `
float hash3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = 0.5; float s = 0.0; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }
`;

const WATER = /* glsl */ `
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uHigh;
uniform vec3 uSunDir;
uniform float uDensity;
uniform float uCamDepth;
vec3 waterColor(vec3 dir){
  vec3 deep = uDeep * (1.0 - 0.45 * uCamDepth);
  vec3 mid = uMid * (1.0 - 0.4 * uCamDepth);
  vec3 c = mix(deep, mid, smoothstep(-0.65, 0.12, dir.y));
  c = mix(c, uHigh * (1.0 - 0.22 * uCamDepth), smoothstep(0.08, 0.9, dir.y));
  c += uHigh * pow(max(dot(dir, uSunDir), 0.0), 5.0) * 0.35 * (1.0 - 0.6 * uCamDepth);
  c += uHigh * pow(max(dir.y, 0.0), 3.0) * 0.45 * uCamDepth;
  return c;
}
vec3 fogged(vec3 col, vec3 world){
  vec3 d = world - cameraPosition;
  float dist = length(d);
  float f = 1.0 - exp(-dist * uDensity);
  return mix(col, waterColor(d / max(dist, 1e-4)), f);
}
/* Light from above, dimmer with depth; water drinks the reds first with distance. */
vec3 shade(vec3 albedo, vec3 n, vec3 world){
  vec3 l = normalize(vec3(uSunDir.x * 0.35, 1.0, uSunDir.z * 0.35));
  float d = max(dot(n, l), 0.0);
  float light = 0.6 + 0.4 * exp(world.y * 0.03);
  vec3 amb = waterColor(normalize(n + vec3(0.0, 0.6, 0.0))) * 1.8 + vec3(0.12, 0.11, 0.16);
  vec3 col = albedo * (amb + vec3(0.92, 0.88, 1.0) * d * 0.95 * light);
  float dist = length(world - cameraPosition);
  return col * exp(-dist * vec3(0.03, 0.032, 0.014));
}
`;

const CAUSTIC = /* glsl */ `
float caustic(vec2 p, float t){
  vec2 i = p; float c = 1.0; float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0; c = 1.17 - pow(c, 1.4);
  return clamp(pow(abs(c), 8.0), 0.0, 1.0);
}
`;

/** Deterministic random, so every load grows the same reef. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Value noise on the CPU, for shaping the reef. */
function hash2(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise2(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function fbm2(x: number, y: number, octaves = 5) {
  let a = 0.5;
  let s = 0;
  for (let i = 0; i < octaves; i++) {
    s += a * noise2(x, y);
    x *= 2.03;
    y *= 2.03;
    a *= 0.5;
  }
  return s;
}

/** A fish one unit long, head at +x, with a lyre tail and fins. */
function fishGeometry() {
  const seg = 18;
  const ring = 10;
  const pos: number[] = [];
  const idx: number[] = [];
  const profile = (u: number) => {
    const body = Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.06)), 0.75);
    return 0.17 * body * (1 - 0.55 * u * u) + 0.012;
  };
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const x = 0.5 - u * 0.95;
    const h = profile(u);
    for (let j = 0; j < ring; j++) {
      const a = (j / ring) * Math.PI * 2;
      const c = Math.cos(a);
      pos.push(x, c * h * (c < 0 ? 1.1 : 1), Math.sin(a) * h * 0.42);
    }
  }
  for (let i = 0; i < seg; i++) {
    for (let j = 0; j < ring; j++) {
      const a = i * ring + j;
      const b = i * ring + ((j + 1) % ring);
      const c = (i + 1) * ring + j;
      const d = (i + 1) * ring + ((j + 1) % ring);
      idx.push(a, c, b, b, c, d);
    }
  }
  const nose = pos.length / 3;
  pos.push(0.52, 0, 0);
  for (let j = 0; j < ring; j++) idx.push(nose, j, (j + 1) % ring);
  const t = pos.length / 3;
  pos.push(-0.42, 0, 0, -0.74, 0.26, 0, -0.56, 0, 0, -0.74, -0.26, 0);
  idx.push(t, t + 1, t + 2, t, t + 2, t + 3);
  const f = pos.length / 3;
  pos.push(0.18, 0.16, 0, -0.06, 0.3, 0, -0.22, 0.1, 0);
  pos.push(-0.02, -0.15, 0, -0.16, -0.24, 0, -0.26, -0.08, 0);
  idx.push(f, f + 1, f + 2, f + 3, f + 4, f + 5);
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A ray: a wide diamond one unit across, nose at +x. */
function rayGeometry() {
  const plane = new PlaneGeometry(1, 1, 24, 24);
  const p = plane.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i);
    const v = p.getY(i);
    const across = 0.5 * Math.max(0, 1 - Math.abs(u - 0.12) / 0.62);
    const z = v * 2 * across * 1.1;
    const lift = 0.06 * (1 - Math.abs(v * 2)) * Math.cos(u * Math.PI);
    p.setXYZ(i, u * 0.7, lift, z);
  }
  plane.computeVertexNormals();
  return plane;
}

/** Branching coral (acropora): tapered limbs splitting upward, about a metre tall. */
function branchingCoral(seed: number) {
  const r = seeded(seed);
  const parts: BufferGeometry[] = [];
  const up = new Vector3(0, 1, 0);
  const grow = (start: Vector3, dir: Vector3, length: number, radius: number, depth: number) => {
    const limb = new CylinderGeometry(radius * 0.7, radius, length, 6, 1);
    limb.translate(0, length / 2, 0);
    const q = new Quaternion().setFromUnitVectors(up, dir.clone().normalize());
    limb.applyMatrix4(new Matrix4().compose(start, q, new Vector3(1, 1, 1)));
    limb.deleteAttribute("uv");
    parts.push(limb);
    const end = start.clone().addScaledVector(dir.clone().normalize(), length);
    if (depth === 0) {
      const tip = new SphereGeometry(radius * 0.75, 6, 4);
      tip.translate(end.x, end.y, end.z);
      tip.deleteAttribute("uv");
      parts.push(tip);
      return;
    }
    const n = 2 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++) {
      const spread = 0.35 + r() * 0.45;
      const a = r() * Math.PI * 2;
      const d = dir
        .clone()
        .normalize()
        .add(new Vector3(Math.cos(a) * spread, 0.25, Math.sin(a) * spread))
        .normalize();
      grow(end, d, length * (0.7 + r() * 0.2), radius * 0.72, depth - 1);
    }
  };
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + r();
    grow(
      new Vector3(Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15),
      new Vector3(Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4),
      0.32,
      0.06,
      3,
    );
  }
  const merged = mergeGeometries(parts)!;
  parts.forEach((g) => g.dispose());
  return merged;
}

/** A tuft of soft coral: thin fingers fanning up from one base. */
function softCoral(seed: number) {
  const r = seeded(seed);
  const parts: BufferGeometry[] = [];
  const up = new Vector3(0, 1, 0);
  for (let i = 0; i < 26; i++) {
    const h = 0.5 + r() * 0.6;
    const cone = new ConeGeometry(0.035 + r() * 0.02, h, 5, 4);
    cone.translate(0, h / 2, 0);
    const a = r() * Math.PI * 2;
    const tilt = 0.15 + r() * 0.5;
    const dir = new Vector3(Math.cos(a) * tilt, 1, Math.sin(a) * tilt).normalize();
    cone.applyMatrix4(
      new Matrix4().compose(
        new Vector3(Math.cos(a) * r() * 0.12, 0, Math.sin(a) * r() * 0.12),
        new Quaternion().setFromUnitVectors(up, dir),
        new Vector3(1, 1, 1),
      ),
    );
    cone.deleteAttribute("uv");
    parts.push(cone);
  }
  const merged = mergeGeometries(parts)!;
  parts.forEach((g) => g.dispose());
  return merged;
}

/** A sea fan's lace, drawn once: branching veins on clear. */
function fanTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const r = seeded(5);
  ctx.strokeStyle = "#fff";
  ctx.lineCap = "round";
  const branch = (
    x: number,
    y: number,
    angle: number,
    length: number,
    width: number,
    depth: number,
  ) => {
    const x2 = x + Math.cos(angle) * length;
    const y2 = y + Math.sin(angle) * length;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    if (depth === 0) return;
    branch(x2, y2, angle - 0.32 - r() * 0.2, length * 0.8, width * 0.75, depth - 1);
    branch(x2, y2, angle + 0.32 + r() * 0.2, length * 0.8, width * 0.75, depth - 1);
  };
  branch(128, 256, -Math.PI / 2, 46, 6, 7);
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1;
  for (let i = 0; i < 260; i++) {
    const a = r() * Math.PI - Math.PI;
    const d = 40 + r() * 190;
    const x = 128 + Math.cos(a) * d;
    const y = 256 + Math.sin(a) * d;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30);
    ctx.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  return texture;
}

type Rgb = [number, number, number];
type School = {
  centre: Vector2;
  radii: Vector2;
  height: number;
  speed: number;
  phase: number;
  count: number;
  spread: Vector3;
  size: number;
  colors: Rgb[];
  start: number;
};

const SAND_FRAGMENT = /* glsl */ `
        ${WATER}
        ${NOISE}
        ${CAUSTIC}
        uniform float uTime;
        uniform sampler2D tText;
        uniform vec3 uTextCentre; uniform vec2 uTextSize; uniform float uTextOn; uniform vec3 uTextRight; uniform vec3 uTextFwd;
        uniform vec2 uTexel; uniform float uGlow;
        varying vec3 vWorld;
        float ripple(vec2 p){
          float warp = fbm(vec3(p * 0.08, 1.7)) * 9.0 + fbm(vec3(p * 0.35, 4.1)) * 1.3;
          return sin(p.x * 2.6 + p.y * 0.55 + warp) * 0.5 + 0.5;
        }
        float carve(vec2 uv){
          if (uTextOn < 0.5 || uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
          return texture2D(tText, uv).a;
        }
        void main(){
          vec2 p = vWorld.xz;
          float e = 0.05;
          float h0 = ripple(p);
          float hx = ripple(p + vec2(e, 0.0));
          float hz = ripple(p + vec2(0.0, e));
          // Where this bit of sand falls in the words' rectangle.
          vec3 rel = vWorld - uTextCentre;
          vec2 uv = vec2(dot(rel, uTextRight) / uTextSize.x + 0.5, dot(rel, uTextFwd) / uTextSize.y + 0.5);
          float c0 = carve(uv);
          // Inside the cut the sand is smoothed; outside, rippled.
          float rip = 0.07 * (1.0 - c0);
          vec3 n = normalize(vec3(-(hx - h0) / e * rip, 1.0, -(hz - h0) / e * rip));
          vec3 albedo = mix(vec3(0.4, 0.38, 0.36), vec3(0.47, 0.45, 0.42), fbm(vec3(p * 1.7, 0.3)));
          albedo *= 0.85 + 0.15 * h0;
          albedo *= 0.93 + 0.07 * step(0.55, vnoise(vec3(p * 70.0, 2.0)));
          vec3 col = shade(albedo, n, vWorld);
          // Down in the cut less light reaches: the floor of each letter sits in shadow.
          float near = exp(-length(vWorld - cameraPosition) * 0.04);
          col += vec3(0.6, 0.55, 0.85) * caustic(p * 0.25, uTime * 0.2) * 0.14 * near * (1.0 - 0.6 * c0);
          // While the grains lift away, the letters breathe a little light.
          // The letters' grains light the sand they lie in, warm and faint.
          col += vec3(0.91, 0.84, 0.68) * c0 * uGlow * 0.1;
          gl_FragColor = vec4(fogged(col, vWorld), 1.0);
        }
`;

export function createUnderwater(origin: Vector3) {
  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 460);
  const random = seeded(7);
  const L = (x: number, y: number, z: number) => new Vector3(x + origin.x, y, z + origin.z);

  const water = {
    uDeep: { value: new Vector3(0.01, 0.01, 0.03) },
    uMid: { value: new Vector3(0.06, 0.055, 0.145) },
    uHigh: { value: new Vector3(0.4, 0.36, 0.7) },
    uSunDir: { value: new Vector3(0, 0.75, -0.66).normalize() },
    uDensity: { value: 0.03 },
    uCamDepth: { value: 0 },
    uTime: { value: 0 },
  };
  const high = water.uHigh.value.clone();

  // ---------------------------------------------------------------- the dome
  const dome = new Mesh(
    new SphereGeometry(420, 32, 16),
    new ShaderMaterial({
      uniforms: water,
      side: BackSide,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main(){ vDir = normalize(position); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        ${WATER}
        varying vec3 vDir;
        void main(){ gl_FragColor = vec4(waterColor(normalize(vDir)), 1.0); }
      `,
    }),
  );
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  scene.add(dome);

  // ------------------------------------------------- the surface, from below
  const surface = new Mesh(
    new PlaneGeometry(560, 560, 1, 1),
    new ShaderMaterial({
      uniforms: water,
      side: DoubleSide,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vWorld;
        void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vWorld = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }
      `,
      fragmentShader: /* glsl */ `
        ${WATER}
        uniform float uTime;
        varying vec3 vWorld;
        void main(){
          vec3 d = normalize(vWorld - cameraPosition);
          vec2 p = vWorld.xz;
          float t = uTime;
          float gx = sin(p.x * 0.55 + t * 0.45) + 0.7 * sin(p.y * 0.8 - t * 0.38 + p.x * 0.3) + 0.3 * sin((p.x + p.y) * 1.6 + t * 0.7);
          float gz = cos(p.y * 0.7 - t * 0.4) + 0.6 * cos(p.x * 1.2 + t * 0.5 - p.y * 0.25) + 0.3 * cos((p.x - p.y) * 1.9 - t * 0.8);
          vec3 bent = normalize(d + vec3(gx, 0.0, gz) * 0.03);
          float window = smoothstep(0.6, 0.7, bent.y);
          float sun = max(dot(bent, uSunDir), 0.0);
          vec3 sky = mix(uHigh * 1.5, vec3(0.93, 0.9, 0.99), pow(sun, 14.0));
          float sheen = 0.5 + 0.5 * sin(gx * 2.2 + gz * 1.7);
          vec3 mirror = mix(uMid * 1.4, uHigh * 1.15, sheen * 0.25 + pow(sun, 2.5) * 0.9);
          vec3 col = mix(mirror, sky, window);
          gl_FragColor = vec4(fogged(col, vWorld), 1.0);
        }
      `,
    }),
  );
  surface.rotation.x = Math.PI / 2;
  surface.position.copy(L(-14, 0, -80));
  surface.renderOrder = -9;
  scene.add(surface);

  // ---------------------------------------------------------- the sand floor
  /*
   * The sand: ripples everywhere, and a soft mask of the letters where the
   * words lie, so their grains light the sand faintly warm.
   */
  const textCanvas = document.createElement("canvas");
  const textTexture = new CanvasTexture(textCanvas);
  textTexture.minFilter = LinearFilter;
  const sandUniforms = {
    ...water,
    tText: { value: textTexture },
    uTextCentre: { value: new Vector3() },
    uTextSize: { value: new Vector2(1, 1) },
    uTextOn: { value: 0 },
    uTextRight: { value: new Vector3(1, 0, 0) },
    uTextFwd: { value: new Vector3(0, 0, -1) },
    uTexel: { value: new Vector2(1 / 1024, 1 / 256) },
    uGlow: { value: 0 },
  };
  const sand = new Mesh(
    new PlaneGeometry(420, 420, 1, 1).rotateX(-Math.PI / 2),
    new ShaderMaterial({
      uniforms: sandUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vWorld;
        void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vWorld = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }
      `,
      fragmentShader: SAND_FRAGMENT,
    }),
  );
  sand.position.copy(L(-14, SAND_Y, -90));
  scene.add(sand);

  // ---------------------------------------------------------------- the reef
  /*
   * A wall of reef down the right of the camera's descent, and a lower one
   * far off on the left, lost in the blue. Its face is bulged by noise and
   * painted in patches: magenta, coral pink, orange, lilac, cream, olive.
   */
  type Wall = { x: number; z0: number; length: number; top: number; facing: 1 | -1; seed: number };
  const walls: Wall[] = [
    { x: 2, z0: -26, length: 150, top: -4, facing: -1, seed: 1 },
    { x: -40, z0: -60, length: 130, top: -20, facing: 1, seed: 9 },
  ];
  /** Local x of a wall's face at (z, y). */
  const wallX = (w: Wall, z: number, y: number) => {
    const v = (y - SAND_Y) / (w.top - SAND_Y);
    const big = fbm2(z * 0.05 + w.seed, y * 0.07 + w.seed * 3, 4) * 7;
    const mid = fbm2(z * 0.2 + w.seed * 2, y * 0.22, 4) * 2.2;
    const fine = fbm2(z * 0.9, y * 0.9 + w.seed, 3) * 0.5;
    // Flares out at the foot into the sand; rounds back over the crest.
    const foot = Math.pow(Math.max(0, 1 - v / 0.22), 2) * 3;
    const crest = Math.pow(Math.max(0, (v - 0.8) / 0.2), 2) * 5;
    return w.x + w.facing * (big + mid + fine + foot - crest);
  };
  const reefMaterial = new ShaderMaterial({
    uniforms: water,
    side: DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 vWorld; varying vec3 vN;
      void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vWorld = p.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }
    `,
    fragmentShader: /* glsl */ `
      ${WATER}
      ${NOISE}
      ${CAUSTIC}
      uniform float uTime;
      varying vec3 vWorld; varying vec3 vN;
      vec3 patchColor(vec3 p){
        float a = fbm(p * 0.22);
        float b = fbm(p * 0.5 + 7.0);
        vec3 c = vec3(0.42, 0.3, 0.32);
        c = mix(c, vec3(0.78, 0.16, 0.36), smoothstep(0.48, 0.56, a));
        c = mix(c, vec3(0.95, 0.47, 0.5), smoothstep(0.55, 0.62, b));
        c = mix(c, vec3(0.95, 0.56, 0.22), smoothstep(0.62, 0.68, a));
        c = mix(c, vec3(0.62, 0.48, 0.82), smoothstep(0.6, 0.66, fbm(p * 0.33 + 3.0)));
        c = mix(c, vec3(0.86, 0.8, 0.64), smoothstep(0.66, 0.7, b));
        c = mix(c, vec3(0.46, 0.56, 0.26), smoothstep(0.64, 0.7, fbm(p * 0.41 + 11.0)));
        return c;
      }
      void main(){
        vec3 p = vWorld;
        vec3 n0 = normalize(vN);
        if (dot(n0, cameraPosition - p) < 0.0) n0 = -n0;
        // Porous, encrusted surface: fine bumps tilt the normal.
        float f0 = fbm(p * 3.0);
        vec3 n = normalize(n0 + vec3(fbm(p * 3.0 + vec3(0.11, 0, 0)) - f0, fbm(p * 3.0 + vec3(0, 0.11, 0)) - f0, fbm(p * 3.0 + vec3(0, 0, 0.11)) - f0) * 5.0);
        vec3 albedo = patchColor(p);
        albedo *= 0.72 + 0.4 * f0;
        albedo *= 0.85 + 0.15 * step(0.5, vnoise(p * 14.0));
        vec3 col = shade(albedo, n, p);
        col += vec3(0.55, 0.5, 0.8) * caustic(p.xz * 0.3 + p.y * 0.1, uTime * 0.2) * 0.1 * max(n.y, 0.0);
        gl_FragColor = vec4(fogged(col, p), 1.0);
      }
    `,
  });
  for (const w of walls) {
    const segZ = 220;
    const segY = 70;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j <= segY; j++) {
      const y = SAND_Y - 1 + (j / segY) * (w.top - SAND_Y + 1);
      for (let i = 0; i <= segZ; i++) {
        const z = w.z0 - (i / segZ) * w.length;
        const o = L(wallX(w, z, y), y, z);
        pos.push(o.x, o.y, o.z);
      }
    }
    for (let j = 0; j < segY; j++) {
      for (let i = 0; i < segZ; i++) {
        const a = j * (segZ + 1) + i;
        const b = a + 1;
        const c = a + segZ + 1;
        const d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    scene.add(new Mesh(g, reefMaterial));
  }

  /** A point on a wall's face, sunk a little into it, with its outward normal. */
  const onWall = (w: Wall, z: number, y: number) => {
    const x = wallX(w, z, y);
    const dz = (wallX(w, z + 0.2, y) - x) / 0.2;
    const dy = (wallX(w, z, y + 0.2) - x) / 0.2;
    // The face looks toward the open water, which is +x for a facing of +1.
    const normal = new Vector3(w.facing, -dy * w.facing, -dz * w.facing).normalize();
    return { position: L(x, y, z).addScaledVector(normal, -0.15), normal };
  };

  // ------------------------------------------------------------- the corals
  const coralMaterial = (sway: number, tipLight: number) =>
    new ShaderMaterial({
      uniforms: { ...water, uSway: { value: sway }, uTip: { value: tipLight } },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform float uSway;
        attribute vec3 aColor; attribute float aSeed;
        varying vec3 vWorld; varying vec3 vN; varying vec3 vColor; varying float vH;
        void main(){
          vec3 p = position;
          float h = max(p.y, 0.0);
          p.x += sin(uTime * 0.7 + aSeed * 10.0 + h * 1.5) * uSway * h * h;
          p.z += cos(uTime * 0.55 + aSeed * 7.0) * uSway * h * h * 0.6;
          mat4 m = modelMatrix * instanceMatrix;
          vec4 w = m * vec4(p, 1.0);
          vWorld = w.xyz; vN = normalize(mat3(m) * normal); vColor = aColor; vH = h;
          gl_Position = projectionMatrix * viewMatrix * w;
        }
      `,
      fragmentShader: /* glsl */ `
        ${WATER}
        uniform float uTip;
        varying vec3 vWorld; varying vec3 vN; varying vec3 vColor; varying float vH;
        void main(){
          vec3 n = normalize(vN);
          if (!gl_FrontFacing) n = -n;
          vec3 albedo = vColor * (0.75 + uTip * clamp(vH, 0.0, 1.0));
          gl_FragColor = vec4(fogged(shade(albedo, n, vWorld), vWorld), 1.0);
        }
      `,
    });

  const reefRandom = seeded(21);
  const placeOn = (
    mesh: InstancedMesh,
    count: number,
    pick: () => { position: Vector3; normal: Vector3 } | null,
    scaleOf: () => number,
    colors: Rgb[],
  ) => {
    const colorData = new Float32Array(count * 3);
    const seedData = new Float32Array(count);
    const m = new Matrix4();
    const q = new Quaternion();
    const twist = new Quaternion();
    const up = new Vector3(0, 1, 0);
    let n = 0;
    for (let tries = 0; n < count && tries < count * 8; tries++) {
      const at = pick();
      if (!at) continue;
      // Corals grow up and out: half toward the light, half off the face.
      const grow = at.normal.clone().multiplyScalar(0.55).add(up).normalize();
      q.setFromUnitVectors(up, grow);
      twist.setFromAxisAngle(up, reefRandom() * Math.PI * 2);
      q.multiply(twist);
      const s = scaleOf();
      m.compose(at.position, q, new Vector3(s, s * (0.85 + reefRandom() * 0.3), s));
      mesh.setMatrixAt(n, m);
      const c = colors[Math.floor(reefRandom() * colors.length)]!;
      const v = 0.85 + reefRandom() * 0.3;
      colorData.set([c[0] * v, c[1] * v, c[2] * v], n * 3);
      seedData[n] = reefRandom();
      n++;
    }
    mesh.count = n;
    mesh.geometry.setAttribute("aColor", new InstancedBufferAttribute(colorData, 3));
    mesh.geometry.setAttribute("aSeed", new InstancedBufferAttribute(seedData, 1));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
  };

  // Most of the growth sits where the camera passes, from the crest to the sand.
  const nearPath = (w: Wall, zFrom: number, zTo: number, yFrom: number, yTo: number) => () => {
    const z = zFrom + reefRandom() * (zTo - zFrom);
    const y = yFrom + reefRandom() * (yTo - yFrom);
    const at = onWall(w, z, y);
    // Only on faces that look out or up, never under an overhang.
    return at.normal.y < -0.35 ? null : at;
  };
  const right = walls[0]!;
  const far = walls[1]!;

  [branchingCoral(3), branchingCoral(8), branchingCoral(13)].forEach((g) =>
    placeOn(
      new InstancedMesh(g, coralMaterial(0, 0.35), 40),
      40,
      nearPath(right, -40, -125, SAND_Y + 1, -6),
      () => 1.1 + reefRandom() * 1.6,
      [
        [0.86, 0.8, 0.64],
        [0.72, 0.62, 0.78],
        [0.5, 0.66, 0.78],
        [0.82, 0.68, 0.5],
      ],
    ),
  );
  placeOn(
    new InstancedMesh(softCoral(4), coralMaterial(0.09, 0.45), 120),
    120,
    nearPath(right, -36, -130, SAND_Y + 0.5, -5),
    () => 0.8 + reefRandom() * 1.2,
    [
      [0.92, 0.42, 0.62],
      [0.62, 0.42, 0.86],
      [0.98, 0.6, 0.3],
      [0.95, 0.85, 0.9],
    ],
  );
  // Boulder and brain corals: rounded domes with a winding groove.
  placeOn(
    new InstancedMesh(
      new SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 1),
      new ShaderMaterial({
        uniforms: water,
        vertexShader: /* glsl */ `
          attribute vec3 aColor; attribute float aSeed;
          varying vec3 vWorld; varying vec3 vN; varying vec3 vColor; varying vec3 vLocal;
          void main(){
            mat4 m = modelMatrix * instanceMatrix;
            vec4 w = m * vec4(position, 1.0);
            vWorld = w.xyz; vN = normalize(mat3(m) * normal); vColor = aColor; vLocal = position + aSeed * 13.0;
            gl_Position = projectionMatrix * viewMatrix * w;
          }
        `,
        fragmentShader: /* glsl */ `
          ${WATER}
          ${NOISE}
          varying vec3 vWorld; varying vec3 vN; varying vec3 vColor; varying vec3 vLocal;
          void main(){
            float maze = fbm(vLocal * 3.5);
            float ridge = smoothstep(0.15, 0.55, abs(sin(maze * 28.0)));
            vec3 albedo = vColor * (0.62 + 0.38 * ridge) * (0.85 + 0.3 * fbm(vLocal * 9.0));
            vec3 n = normalize(normalize(vN) + vec3(dFdx(ridge), 0.0, dFdy(ridge)) * 0.6);
            gl_FragColor = vec4(fogged(shade(albedo, n, vWorld), vWorld), 1.0);
          }
        `,
      }),
      44,
    ),
    44,
    nearPath(right, -36, -130, SAND_Y, -8),
    () => 0.5 + reefRandom() * 0.9,
    [
      [0.66, 0.6, 0.42],
      [0.74, 0.66, 0.5],
      [0.58, 0.52, 0.62],
    ],
  );
  // Sea fans: lace, deep reds and purples, swaying in the current.
  const fanTex = fanTexture();
  placeOn(
    new InstancedMesh(
      new PlaneGeometry(1, 1, 6, 6).translate(0, 0.5, 0),
      new ShaderMaterial({
        uniforms: { ...water, tFan: { value: fanTex } },
        side: DoubleSide,
        vertexShader: /* glsl */ `
          uniform float uTime;
          attribute vec3 aColor; attribute float aSeed;
          varying vec3 vWorld; varying vec3 vColor; varying vec2 vUv;
          void main(){
            vec3 p = position;
            p.z += sin(uTime * 0.6 + aSeed * 9.0) * 0.08 * p.y * p.y;
            mat4 m = modelMatrix * instanceMatrix;
            vec4 w = m * vec4(p, 1.0);
            vWorld = w.xyz; vColor = aColor; vUv = uv;
            gl_Position = projectionMatrix * viewMatrix * w;
          }
        `,
        fragmentShader: /* glsl */ `
          ${WATER}
          uniform sampler2D tFan;
          varying vec3 vWorld; varying vec3 vColor; varying vec2 vUv;
          void main(){
            float a = texture2D(tFan, vUv).a;
            if (a < 0.3) discard;
            gl_FragColor = vec4(fogged(shade(vColor, vec3(0.0, 1.0, 0.0), vWorld), vWorld), 1.0);
          }
        `,
      }),
      34,
    ),
    34,
    nearPath(right, -38, -120, SAND_Y + 2, -7),
    () => 1.6 + reefRandom() * 1.8,
    [
      [0.75, 0.12, 0.3],
      [0.55, 0.25, 0.7],
      [0.95, 0.5, 0.25],
    ],
  );
  // A few on the far wall too, so the left of the blue isn't empty.
  placeOn(
    new InstancedMesh(softCoral(9), coralMaterial(0.09, 0.45), 50),
    50,
    nearPath(far, -70, -180, SAND_Y + 0.5, -21),
    () => 1 + reefRandom() * 1.4,
    [
      [0.92, 0.42, 0.62],
      [0.62, 0.42, 0.86],
    ],
  );

  // ---------------------------------------------------------------- shafts
  const SHAFTS = 18;
  const shaftData = new Float32Array(SHAFTS * 4);
  const shaftStart = new Float32Array(SHAFTS * 3);
  {
    const r = seeded(17);
    for (let i = 0; i < SHAFTS; i++) {
      const p = L(-14 + (r() - 0.5) * 50, 0, -50 - r() * 70);
      shaftStart.set([p.x, p.y, p.z], i * 3);
      shaftData.set([1.4 + r() * 4.5, 28 + r() * 16, 0, r()], i * 4);
    }
  }
  const shafts = new InstancedMesh(
    new PlaneGeometry(1, 1, 1, 12).translate(0, 0.5, 0),
    new ShaderMaterial({
      uniforms: { ...water, uLight: { value: new Vector3(0, -1, 0.35).normalize() } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
      vertexShader: /* glsl */ `
        uniform vec3 uLight; uniform float uTime;
        attribute vec3 aStart; attribute vec4 aShaft;
        varying vec2 vUv; varying float vSeed; varying vec3 vWorld;
        void main(){
          vec3 dir = normalize(uLight + vec3(sin(uTime * 0.07 + aShaft.w * 6.0) * 0.04, 0.0, cos(uTime * 0.05 + aShaft.w * 4.0) * 0.04));
          vec3 side = normalize(cross(dir, cameraPosition - aStart));
          vec3 p = aStart + dir * position.y * aShaft.y + side * position.x * aShaft.x * (1.0 + position.y * 0.8);
          vUv = vec2(position.x + 0.5, position.y); vSeed = aShaft.w; vWorld = p;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform float uDensity;
        varying vec2 vUv; varying float vSeed; varying vec3 vWorld;
        void main(){
          float across = sin(vUv.x * 3.14159); across *= across;
          float along = pow(1.0 - vUv.y, 1.5) * smoothstep(0.0, 0.05, vUv.y);
          float breathe = 0.55 + 0.45 * sin(uTime * (0.21 + vSeed * 0.2) + vSeed * 30.0);
          float dist = length(vWorld - cameraPosition);
          float a = across * along * breathe * 0.2 * exp(-dist * uDensity * 0.5);
          gl_FragColor = vec4(vec3(0.78, 0.72, 0.98) * a, 1.0);
        }
      `,
    }),
    SHAFTS,
  );
  shafts.geometry.setAttribute("aStart", new InstancedBufferAttribute(shaftStart, 3));
  shafts.geometry.setAttribute("aShaft", new InstancedBufferAttribute(shaftData, 4));
  shafts.frustumCulled = false;
  shafts.renderOrder = 5;
  scene.add(shafts);

  // ---------------------------------------------------------------- snow
  const SNOW = 2600;
  const snowPos = new Float32Array(SNOW * 3);
  const snowSeed = new Float32Array(SNOW);
  {
    const r = seeded(23);
    for (let i = 0; i < SNOW; i++) {
      const p = L(-14 + (r() - 0.5) * 50, SAND_Y * r(), -40 - r() * 80);
      snowPos.set([p.x, p.y, p.z], i * 3);
      snowSeed[i] = r();
    }
  }
  const snowGeometry = new BufferGeometry();
  snowGeometry.setAttribute("position", new Float32BufferAttribute(snowPos, 3));
  snowGeometry.setAttribute("aSeed", new Float32BufferAttribute(snowSeed, 1));
  const depth = (-SAND_Y).toFixed(1);
  const snowMaterial = new ShaderMaterial({
    uniforms: { ...water, uPixel: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uPixel;
      attribute float aSeed;
      varying float vA;
      void main(){
        vec3 p = position;
        p.y = mod(p.y + ${depth} + uTime * (0.04 + aSeed * 0.06), ${depth}) - ${depth};
        p.x += sin(uTime * 0.13 + aSeed * 40.0) * 0.6;
        p.z += cos(uTime * 0.11 + aSeed * 23.0) * 0.6;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float d = -mv.z;
        gl_PointSize = uPixel * (1.0 + aSeed * 1.6) * clamp(14.0 / d, 0.5, 3.0);
        vA = (0.16 + 0.2 * aSeed) * exp(-d * 0.04) * (1.0 - smoothstep(-1.5, -0.1, p.y));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main(){ float r = length(gl_PointCoord - 0.5); float a = (1.0 - smoothstep(0.0, 0.5, r)) * vA; gl_FragColor = vec4(vec3(0.85, 0.82, 0.96) * a, 1.0); }
    `,
  });
  const snow = new Points(snowGeometry, snowMaterial);
  snow.frustumCulled = false;
  snow.renderOrder = 6;
  scene.add(snow);

  // ---------------------------------------------------------------- fish
  const fishMaterial = new ShaderMaterial({
    uniforms: water,
    side: DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uTime;
      attribute vec4 aFish; attribute vec3 aColor;
      varying vec3 vN; varying vec3 vWorld; varying vec3 vColor; varying float vY;
      void main(){
        vec3 p = position;
        float tail = clamp(0.5 - p.x, 0.0, 1.3);
        p.z += sin(aFish.x + uTime * aFish.y - p.x * 5.5) * (0.015 + 0.15 * tail * tail);
        mat4 m = modelMatrix * instanceMatrix;
        vec4 w = m * vec4(p, 1.0);
        vN = normalize(mat3(m) * normal);
        vWorld = w.xyz; vColor = aColor; vY = position.y;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: /* glsl */ `
      ${WATER}
      varying vec3 vN; varying vec3 vWorld; varying vec3 vColor; varying float vY;
      void main(){
        vec3 n = normalize(vN);
        if (!gl_FrontFacing) n = -n;
        vec3 v = normalize(cameraPosition - vWorld);
        vec3 albedo = vColor * mix(1.15, 0.8, smoothstep(-0.05, 0.08, vY));
        vec3 col = shade(albedo, n, vWorld);
        float fres = pow(1.0 - abs(dot(n, v)), 3.0);
        float spec = pow(max(dot(reflect(-normalize(vec3(uSunDir.x * 0.35, 1.0, uSunDir.z * 0.35)), n), v), 0.0), 18.0);
        col += vec3(0.85, 0.8, 1.0) * (fres * 0.14 + spec * 0.4);
        gl_FragColor = vec4(fogged(col, vWorld), 1.0);
      }
    `,
  });

  const ANTHIAS: Rgb[] = [
    [0.98, 0.5, 0.22],
    [0.98, 0.58, 0.3],
    [0.95, 0.42, 0.5],
    [0.98, 0.66, 0.2],
  ];
  const CHROMIS: Rgb[] = [
    [0.35, 0.65, 0.95],
    [0.45, 0.78, 0.92],
  ];
  const SILVER: Rgb[] = [
    [0.7, 0.75, 0.8],
    [0.6, 0.66, 0.72],
  ];
  const schools: School[] = [
    // Orange anthias off the reef's crest, met on the way down.
    {
      centre: new Vector2(-10, -84),
      radii: new Vector2(4, 11),
      height: -16,
      speed: 0.06,
      phase: 0,
      count: 170,
      spread: new Vector3(4, 2.4, 2.4),
      size: 0.42,
      colors: ANTHIAS,
      start: 0,
    },
    // More, deeper, by the coral at mid-water.
    {
      centre: new Vector2(-13, -94),
      radii: new Vector2(5, 12),
      height: -23,
      speed: -0.05,
      phase: 2,
      count: 160,
      spread: new Vector3(4.5, 2.8, 2.6),
      size: 0.4,
      colors: ANTHIAS,
      start: 0,
    },
    // Blue chromis over the sand, in the last view.
    {
      centre: new Vector2(-17, -80),
      radii: new Vector2(6, 7),
      height: -29,
      speed: 0.07,
      phase: 4,
      count: 110,
      spread: new Vector3(3, 1.4, 2.4),
      size: 0.36,
      colors: CHROMIS,
      start: 0,
    },
    // A far silver school, out in the blue on the left.
    {
      centre: new Vector2(-22, -104),
      radii: new Vector2(10, 16),
      height: -10,
      speed: 0.03,
      phase: 1,
      count: 140,
      spread: new Vector3(5, 2, 3),
      size: 0.5,
      colors: SILVER,
      start: 0,
    },
  ];
  let small = 0;
  for (const s of schools) {
    s.start = small;
    small += s.count;
  }
  type Solo = {
    centre: Vector2;
    radii: Vector2;
    height: number;
    speed: number;
    phase: number;
    size: number;
    color: Rgb;
  };
  const solos: Solo[] = [
    {
      centre: new Vector2(-12, -82),
      radii: new Vector2(9, 16),
      height: -20,
      speed: 0.022,
      phase: 0.5,
      size: 1.4,
      color: [0.95, 0.82, 0.25],
    },
    {
      centre: new Vector2(-16, -88),
      radii: new Vector2(10, 12),
      height: -24,
      speed: -0.02,
      phase: 2.4,
      size: 1.8,
      color: [0.3, 0.42, 0.6],
    },
    {
      centre: new Vector2(-20, -100),
      radii: new Vector2(12, 18),
      height: -30,
      speed: 0.016,
      phase: 4.1,
      size: 2.2,
      color: [0.55, 0.6, 0.66],
    },
    {
      centre: new Vector2(-10, -88),
      radii: new Vector2(6, 10),
      height: -12,
      speed: -0.026,
      phase: 1.3,
      size: 1.1,
      color: [0.35, 0.75, 0.85],
    },
  ];
  const FISH = small + solos.length;
  const fish = new InstancedMesh(fishGeometry(), fishMaterial, FISH);
  const fishData = new Float32Array(FISH * 4);
  const fishColor = new Float32Array(FISH * 3);
  const offsets: Vector3[] = [];
  for (let i = 0; i < FISH; i++) {
    const big = i >= small;
    fishData.set(
      [random() * 6.28, big ? 2.2 + random() * 0.6 : 7 + random() * 3, random(), 0],
      i * 4,
    );
    offsets.push(
      new Vector3(random() * 2 - 1, random() * 2 - 1, random() * 2 - 1).multiplyScalar(
        Math.cbrt(random()),
      ),
    );
    const school = schools.find((s) => i >= s.start && i < s.start + s.count);
    const c = school
      ? school.colors[Math.floor(random() * school.colors.length)]!
      : solos[i - small]!.color;
    fishColor.set(c, i * 3);
  }
  fish.geometry.setAttribute("aFish", new InstancedBufferAttribute(fishData, 4));
  fish.geometry.setAttribute("aColor", new InstancedBufferAttribute(fishColor, 3));
  fish.frustumCulled = false;
  scene.add(fish);

  // A spotted ray glides low over the sand in the last view.
  const ray = new Mesh(
    rayGeometry(),
    new ShaderMaterial({
      uniforms: water,
      side: DoubleSide,
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vN; varying vec3 vWorld;
        void main(){
          vec3 p = position;
          float span = abs(p.z) * 2.0;
          p.y += sin(uTime * 1.1 - span * 2.2 - p.x * 1.5) * pow(span, 1.6) * 0.16;
          vec4 w = modelMatrix * vec4(p, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vWorld = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }
      `,
      fragmentShader: /* glsl */ `
        ${WATER}
        ${NOISE}
        varying vec3 vN; varying vec3 vWorld;
        void main(){
          vec3 n = normalize(vN);
          if (!gl_FrontFacing) n = -n;
          float spots = step(0.72, vnoise(vWorld * 2.4));
          vec3 albedo = gl_FrontFacing ? mix(vec3(0.18, 0.2, 0.26), vec3(0.75, 0.85, 0.95), spots) : vec3(0.8, 0.82, 0.85);
          gl_FragColor = vec4(fogged(shade(albedo, n, vWorld), vWorld), 1.0);
        }
      `,
    }),
  );
  ray.matrixAutoUpdate = false;
  scene.add(ray);

  // --------------------------------------------- the letters and their grains
  /*
   * Two kinds of grain. Most rest in the letters and glitter there. The rest
   * flow: each leaves its own letter, gathers into its word's stream and
   * climbs it, turning slowly round the stream's spine, toward the light,
   * where it fades; then it starts again from its letter. Slow, like dust
   * carried up in still water.
   */
  const spine = Array.from({ length: 8 }, () => new Vector3());
  const grainUniforms = {
    ...water,
    uReveal: { value: 0 },
    uPixel: { value: 1 },
    uSpine: { value: spine },
    uFwd: { value: new Vector3(0, 0, -1) },
  };
  const grainMaterial = new ShaderMaterial({
    uniforms: grainUniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      ${NOISE}
      uniform float uTime; uniform float uReveal; uniform float uPixel;
      uniform vec3 uSpine[8]; uniform vec3 uFwd; uniform vec3 uMid;
      attribute vec4 aGrain; attribute vec4 aFlow;
      varying vec3 vColor; varying float vA;
      vec3 bez(int k, float t){
        vec3 a = uSpine[k * 4]; vec3 b = uSpine[k * 4 + 1]; vec3 c = uSpine[k * 4 + 2]; vec3 d = uSpine[k * 4 + 3];
        float u = 1.0 - t;
        return u * u * u * a + 3.0 * u * u * t * b + 3.0 * u * t * t * c + t * t * t * d;
      }
      // Curl of three offset noise fields: turbulence that swirls without gathering.
      vec3 curl(vec3 p){
        const float e = 0.5;
        vec3 o2 = vec3(31.4, -7.3, 12.9); vec3 o3 = vec3(-17.2, 9.1, 4.7);
        float dF3dy = vnoise(p + o3 + vec3(0, e, 0)) - vnoise(p + o3 - vec3(0, e, 0));
        float dF2dz = vnoise(p + o2 + vec3(0, 0, e)) - vnoise(p + o2 - vec3(0, 0, e));
        float dF1dz = vnoise(p + vec3(0, 0, e)) - vnoise(p - vec3(0, 0, e));
        float dF3dx = vnoise(p + o3 + vec3(e, 0, 0)) - vnoise(p + o3 - vec3(e, 0, 0));
        float dF2dx = vnoise(p + o2 + vec3(e, 0, 0)) - vnoise(p + o2 - vec3(e, 0, 0));
        float dF1dy = vnoise(p + vec3(0, e, 0)) - vnoise(p - vec3(0, e, 0));
        return vec3(dF3dy - dF2dz, dF1dz - dF3dx, dF2dx - dF1dy) / (2.0 * e);
      }
      const vec3 PEARL = vec3(0.961, 0.945, 0.902);
      const vec3 CHAMPAGNE = vec3(0.91, 0.835, 0.678);
      const vec3 GOLD = vec3(0.788, 0.718, 0.557);
      const vec3 CYAN = vec3(0.74, 0.9, 0.95);
      const vec3 COOL = vec3(0.9, 0.95, 1.0);
      void main(){
        // aGrain: seed, flows (0/1), size, colour. aFlow: stream, lane angle, lane spread, lifetime (s).
        vec3 warm = aGrain.w < 0.45 ? PEARL : (aGrain.w < 0.85 ? CHAMPAGNE : GOLD);
        // Most grains are specks; a few are brighter, for depth.
        float size = 0.75 + pow(aGrain.z, 7.0) * 2.6;
        float bright = 0.55 + 0.45 * pow(aGrain.z, 3.0);
        vec3 pos = position;
        vec3 col = warm;
        float a;
        if (aGrain.y > 0.5) {
          // Lifted out of its letter and carried up: each grain on its own clock.
          float s = fract(uTime / aFlow.w + aGrain.x);
          int k = int(aFlow.x + 0.5);
          vec3 c = bez(k, s);
          vec3 t = normalize(bez(k, min(s + 0.02, 1.0)) - bez(k, max(s - 0.02, 0.0)));
          vec3 side = normalize(cross(t, uFwd));
          vec3 across = cross(side, t);
          // The current sways the whole stream side to side, more as it climbs.
          float sway = sin(uTime * 0.09 + s * 4.0 + float(k) * 2.1) * 1.1 + sin(uTime * 0.21 + s * 9.0 + aGrain.x * 3.0) * 0.4;
          // A loose ribbon: its lane twists a little, never a full spiral, and widens.
          float turn = aFlow.y + s * 1.3 + sin(uTime * 0.05 + s * 3.0 + float(k) * 1.7) * 1.1;
          float spread = aFlow.z * (0.2 + 2.6 * s);
          vec3 f = c + side * (sway * (0.15 + s) + cos(turn) * spread) + across * sin(turn) * spread * 0.7;
          f += curl(f * 0.08 + vec3(0.0, -uTime * 0.03, aGrain.x * 4.0)) * (0.35 + 2.4 * s);
          pos = mix(position, f, smoothstep(0.0, 0.14, s));
          a = smoothstep(0.0, 0.06, s) * (1.0 - smoothstep(0.6, 1.0, s)) * smoothstep(0.35, 1.0, uReveal);
          // Streams carry a little more light than the letters, so they read as ribbons.
          size = (1.15 + pow(aGrain.z, 5.0) * 2.4) * (1.0 - 0.6 * s);
          bright = 0.85 + 0.15 * aGrain.z;
          col = mix(warm, mix(CYAN, COOL, aGrain.w), smoothstep(0.08, 0.75, s));
        } else {
          // Anchored in the letters, glinting slowly; they appear as the camera comes down.
          a = smoothstep(aGrain.x * 0.6, aGrain.x * 0.6 + 0.4, uReveal);
          a *= 0.7 + 0.3 * sin(uTime * (0.35 + aGrain.z * 0.6) + aGrain.x * 80.0);
        }
        vec4 mv = viewMatrix * vec4(pos, 1.0);
        float d = -mv.z;
        // Farther grains sink into the water's colour and fade.
        col = mix(col, uMid * 3.0, 1.0 - exp(-d * (aGrain.y > 0.5 ? 0.008 : 0.02)));
        vColor = col;
        vA = a * bright * exp(-d * (aGrain.y > 0.5 ? 0.004 : 0.01));
        gl_PointSize = uPixel * size * 2.6 * clamp(12.0 / d, 0.35, 2.2);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor; varying float vA;
      void main(){
        float r = length(gl_PointCoord - 0.5) * 2.0;
        // A tiny bright core in a very faint halo.
        float core = 1.0 - smoothstep(0.0, 0.3, r);
        float halo = pow(1.0 - smoothstep(0.0, 1.0, r), 2.0) * 0.2;
        gl_FragColor = vec4(vColor * (core + halo) * vA, 1.0);
      }
    `,
  });
  const grainGeometry = new BufferGeometry();
  const grains = new Points(grainGeometry, grainMaterial);
  grains.frustumCulled = false;
  grains.renderOrder = 8;
  scene.add(grains);

  /*
   * Lay the words out for the resting camera on the floor: flat on the sand
   * in front of it, as if written there, lengthened a little along the view
   * so they still read from so low; the streams rise from each word.
   */
  let laidOut = "";
  function layout(
    pose: UnderwaterPose,
    aspect: number,
    font: string,
    words: string,
    /** The top of the footer's last line, in screen units (-1 bottom, 1 top). */
    floor = -1,
  ) {
    const key = `${pose.eye.toArray().join()}|${pose.target.toArray().join()}|${aspect.toFixed(3)}|${font}|${words}|${floor.toFixed(2)}`;
    if (key === laidOut) return;
    laidOut = key;
    const portrait = aspect < 1.2;

    const view = new PerspectiveCamera(pose.fov, aspect, 0.1, 400);
    view.position.copy(pose.eye);
    view.lookAt(pose.target);
    view.updateMatrixWorld();
    view.updateProjectionMatrix();
    const flatRight = new Vector3().setFromMatrixColumn(view.matrixWorld, 0).setY(0).normalize();
    const flatFwd = pose.target.clone().sub(pose.eye).setY(0).normalize();

    const rayAt = (nx: number, ny: number) =>
      new Vector3(nx, ny, 0.5).unproject(view).sub(view.position).normalize();
    const onSand = (nx: number, ny: number) => {
      const d = rayAt(nx, ny);
      return view.position.clone().addScaledVector(d, (SAND_Y - view.position.y) / d.y);
    };

    // The letters, bold, on a canvas.
    const fontSize = 340;
    const ctx = textCanvas.getContext("2d")!;
    const fontSpec = font.replace(/\d+(\.\d+)?px/, `${fontSize}px`);
    ctx.font = fontSpec;
    const measured = ctx.measureText(words);
    const pad = 40;
    textCanvas.width = Math.ceil(measured.width + pad * 2);
    textCanvas.height = Math.ceil(fontSize * 1.25);
    const draw = (blur: number) => {
      ctx.clearRect(0, 0, textCanvas.width, textCanvas.height);
      ctx.filter = blur > 0 ? `blur(${blur}px)` : "none";
      ctx.font = fontSpec;
      ctx.fillStyle = "#fff";
      ctx.textBaseline = "middle";
      ctx.fillText(words, pad, textCanvas.height / 2);
      ctx.filter = "none";
    };
    draw(0);
    const crisp = ctx.getImageData(0, 0, textCanvas.width, textCanvas.height).data;

    // Written flat on the sand, a rectangle in the world: perspective does the rest.
    draw(4);
    textTexture.needsUpdate = true;
    // Low in the frame, but its near edge always clear above the footer's last line.
    const halfWidth = portrait ? 0.8 : 0.5;
    const stretch = portrait ? 1.8 : 2;
    const place = (y: number) => {
      const c = onSand(0, y).setY(SAND_Y);
      const w = onSand(-halfWidth, y).distanceTo(c) * 2;
      const d = (w / textCanvas.width) * textCanvas.height * stretch;
      const near = c
        .clone()
        .addScaledVector(flatFwd, -d / 2)
        .project(view).y;
      return { c, w, d, near };
    };
    let placed = place(portrait ? -0.68 : -0.7);
    for (let y = portrait ? -0.68 : -0.7; placed.near < floor + 0.05 && y < -0.1; y += 0.01) {
      placed = place(y);
    }
    const { c: centre, w: width, d: depth } = placed;
    const at = (u: number, v: number, out: Vector3) =>
      out
        .copy(centre)
        .addScaledVector(flatRight, (u - 0.5) * width)
        .addScaledVector(flatFwd, (v - 0.5) * depth);

    grainUniforms.uFwd.value.copy(flatFwd);
    sandUniforms.uTextCentre.value.copy(centre);
    sandUniforms.uTextSize.value.set(width, depth);
    sandUniforms.uTextRight.value.copy(flatRight);
    sandUniforms.uTextFwd.value.copy(flatFwd);
    sandUniforms.uTextOn.value = 1;

    /*
     * Two streams, rising from either side of the words. Each bows outward,
     * leans back in and climbs on toward the light near the surface.
     */
    const reach = portrait ? 0.6 : 1;
    const up = new Vector3(0, 1, 0);
    [0.2, 0.8].forEach((u, k) => {
      const out = k === 0 ? -1 : 1;
      const base = at(u, 0.5, new Vector3()).setY(SAND_Y + 0.1);
      spine[k * 4]!.copy(base);
      spine[k * 4 + 1]!.copy(base)
        .addScaledVector(flatRight, out * 5 * reach)
        .addScaledVector(up, 8)
        .addScaledVector(flatFwd, 1.5);
      spine[k * 4 + 2]!.copy(base)
        .addScaledVector(flatRight, -out * 1.8 * reach)
        .addScaledVector(up, 19)
        .addScaledVector(flatFwd, 6);
      spine[k * 4 + 3]!.copy(centre)
        .addScaledVector(flatRight, out * 4 * reach)
        .addScaledVector(up, 33)
        .addScaledVector(flatFwd, 14);
    });

    // Thin strokes: sample finely so every hairline is full of grains.
    const step = portrait ? 3 : 2;
    const samples: [number, number][] = [];
    for (let y = 0; y < textCanvas.height; y += step) {
      for (let x = 0; x < textCanvas.width; x += step) {
        if (crisp[(y * textCanvas.width + x) * 4 + 3]! > 110) samples.push([x, y]);
      }
    }
    const r = seeded(11);
    const p = new Vector3();
    const positions: number[] = [];
    const data: number[] = [];
    const flows: number[] = [];
    for (const [sx, sy] of samples) {
      const u = sx / textCanvas.width;
      const v = 1 - sy / textCanvas.height;
      // The letters are only grains, lying in the sand.
      at(u, v, p).setY(SAND_Y + 0.01);
      positions.push(p.x, p.y, p.z);
      data.push(r(), 0, r(), r());
      flows.push(0, 0, 0, 0);
      // About one grain in seven also lets one go up the nearer stream.
      if (r() < 0.176) {
        positions.push(p.x, p.y, p.z);
        data.push(r(), 1, r(), r());
        const lane = r();
        flows.push(u < 0.5 ? 0 : 1, r() * Math.PI * 2, 0.1 + lane * lane * 0.8, 15 + r() * 10);
      }
    }
    grainGeometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    grainGeometry.setAttribute("aGrain", new Float32BufferAttribute(data, 4));
    grainGeometry.setAttribute("aFlow", new Float32BufferAttribute(flows, 4));
    grainGeometry.computeBoundingSphere();
  }

  // ------------------------------------------------------------- the swim
  const m = new Matrix4();
  const bx = new Vector3();
  const by = new Vector3();
  const bz = new Vector3();
  const up = new Vector3(0, 1, 0);
  const scale = new Vector3();
  const orient = (out: Matrix4, heading: Vector3, size: number, position: Vector3) => {
    bx.copy(heading).normalize();
    bz.crossVectors(bx, up).normalize();
    by.crossVectors(bz, bx).normalize();
    return out
      .makeBasis(bx, by, bz)
      .scale(scale.set(size, size, size))
      .setPosition(position);
  };
  const loop = (c: Vector2, radii: Vector2, height: number, a: number) =>
    L(c.x + Math.sin(a) * radii.x, height + Math.sin(a * 2) * 0.8, c.y + Math.cos(a) * radii.y);
  const heading = new Vector3();
  const side = new Vector3();
  let rayTime = 0;
  function swim(time: number) {
    for (const s of schools) {
      for (let k = 0; k < s.count; k++) {
        const i = s.start + k;
        const o = offsets[i]!;
        const a = s.phase + time * s.speed - o.x * 0.1;
        const c = loop(s.centre, s.radii, s.height, a);
        const next = loop(s.centre, s.radii, s.height, a + Math.sign(s.speed) * 0.02);
        heading.copy(next).sub(c).normalize();
        side.set(-heading.z, 0, heading.x);
        c.addScaledVector(side, o.z * s.spread.z + Math.sin(time * 0.7 + i) * 0.25)
          .addScaledVector(heading, o.x * s.spread.x)
          .setY(c.y + o.y * s.spread.y + Math.sin(time * 0.5 + i * 1.7) * 0.15);
        heading.y += Math.cos(time * 0.5 + i * 1.7) * 0.05;
        fish.setMatrixAt(i, orient(m, heading, s.size * (0.8 + ((i * 37) % 10) / 25), c));
      }
    }
    solos.forEach((s, k) => {
      const a = s.phase + time * s.speed;
      const c = loop(s.centre, s.radii, s.height, a);
      const next = loop(s.centre, s.radii, s.height, a + Math.sign(s.speed) * 0.02);
      fish.setMatrixAt(small + k, orient(m, heading.copy(next).sub(c), s.size, c));
    });
    fish.instanceMatrix.needsUpdate = true;

    // The ray: one slow pass over the sand, left to right, then round again. It
    // keeps under the contact link and over the words in the sand.
    const RAY_Y = SAND_Y + 4.2;
    const ra = rayTime * 0.06 - 2.0;
    const rp = L(-15 + Math.sin(ra) * 18, RAY_Y + Math.sin(ra * 2) * 0.6, -84 + Math.cos(ra) * 5);
    const rn = L(
      -15 + Math.sin(ra + 0.01) * 18,
      RAY_Y + Math.sin((ra + 0.01) * 2) * 0.6,
      -84 + Math.cos(ra + 0.01) * 5,
    );
    orient(ray.matrix, rn.sub(rp), 6, rp);
    ray.matrixWorldNeedsUpdate = true;
  }

  // --------------------------------------------------- compositing the line
  const target = new WebGLRenderTarget(1, 1, { samples: 4 });
  const composite = new Mesh(
    new BufferGeometry().setAttribute(
      "position",
      new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3),
    ),
    new ShaderMaterial({
      uniforms: {
        tUnder: { value: target.texture },
        uLine: { value: 0 },
        uTime: { value: 0 },
        uRes: { value: new Vector2(1, 1) },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D tUnder; uniform float uLine; uniform float uTime; uniform vec2 uRes;
        varying vec2 vUv;
        void main(){
          float x = vUv.x;
          // The lens's meniscus: bowed a little, breathing slowly.
          float bow = 0.03 * (1.0 - pow(2.0 * x - 1.0, 2.0));
          float wave = sin(x * 7.0 + uTime * 0.55) * 0.005 + sin(x * 19.0 - uTime * 0.8) * 0.0018;
          float line = uLine + bow + wave;
          float px = 1.0 / uRes.y;
          float d = vUv.y - line;
          float under = 1.0 - smoothstep(-1.2 * px, 1.2 * px, d);
          float near = exp(-abs(d) * 40.0);
          vec3 u = texture2D(tUnder, vUv + vec2(0.0, near * 0.01)).rgb;
          float showing = step(-0.06, uLine) * step(uLine, 1.06);
          float rim = (exp(-abs(d) / (2.0 * px)) * 0.35 + exp(-abs(d) / (22.0 * px)) * 0.08) * showing;
          gl_FragColor = vec4(u * under + vec3(0.82, 0.77, 0.97) * rim, max(under, rim));
        }
      `,
    }),
  );
  composite.frustumCulled = false;
  const overlay = new Scene();
  overlay.add(composite);
  const overlayCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  let reveal = 0;
  const size = new Vector2();

  return {
    layout,
    debug: () => ({ reveal, count: grainGeometry.getAttribute("position")?.count ?? 0 }),
    /**
     * Draw the water under the line. `line` 0 is the bottom of the screen,
     * 1 the top; `view` is the site's camera, `underY` the height to see from.
     */
    render(
      renderer: WebGLRenderer,
      view: PerspectiveCamera,
      underY: number,
      line: number,
      time: number,
      delta: number,
      lineOn: boolean,
      pixel: number,
    ) {
      water.uTime.value = time;
      water.uCamDepth.value = Math.max(0, Math.min(1, underY / SAND_Y));
      water.uHigh.value.copy(high).multiplyScalar(view.aspect < 1.2 ? PORTRAIT_LIGHT : 1);
      // The words and streams come up out of the dark as the camera comes down to them.
      const revealTarget =
        lineOn || underY < SAND_Y + 20 ? Math.min(1, Math.max(0, (SAND_Y + 20 - underY) / 16)) : 0;
      // A still scene (reduced motion) draws single frames with no time between them.
      reveal =
        delta > 0 ? reveal + (revealTarget - reveal) * Math.min(1, delta * 0.8) : revealTarget;
      grainUniforms.uReveal.value = reveal;
      grainUniforms.uPixel.value = pixel;
      snowMaterial.uniforms.uPixel!.value = pixel;
      sandUniforms.uGlow.value = reveal;
      // The ray's clock runs only near the bottom, so it crosses soon after the camera lands.
      rayTime = underY < SAND_Y + 10 ? rayTime + delta : 0;
      swim(time);

      camera.fov = view.fov;
      camera.aspect = view.aspect;
      camera.position.copy(view.position).setY(underY);
      camera.quaternion.copy(view.quaternion);
      // A breath of the current: the held camera is never quite still.
      camera.position.x += Math.sin(time * 0.21) * 0.06;
      camera.position.y += Math.sin(time * 0.17 + 1) * 0.05;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();

      renderer.getDrawingBufferSize(size);
      if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
      const previous = renderer.getRenderTarget();
      renderer.setRenderTarget(target);
      renderer.setClearColor(0x000000, 1);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(previous);
      renderer.setClearColor(0x000000, 0);

      const u = composite.material.uniforms;
      u.uLine!.value = line;
      u.uTime!.value = time;
      u.uRes!.value.copy(size);
      renderer.render(overlay, overlayCamera);
    },
    dispose() {
      target.dispose();
      textTexture.dispose();
      fanTex.dispose();
      scene.traverse((o) => {
        const mesh = o as Mesh;
        mesh.geometry?.dispose();
        (mesh.material as ShaderMaterial | undefined)?.dispose?.();
      });
      composite.geometry.dispose();
      composite.material.dispose();
    },
  };
}

export type Underwater = ReturnType<typeof createUnderwater>;
