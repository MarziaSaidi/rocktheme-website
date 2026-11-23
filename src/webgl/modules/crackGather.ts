import {
  BufferAttribute,
  CustomBlending,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  OneFactor,
  ShaderMaterial,
  Vector2,
  Vector3,
  ZeroFactor,
  type BufferGeometry,
  type Texture,
} from "three";

/*
 * PROTOTYPE: the light is drawn out of the doorway's cracks.
 *
 * On entry the doorway's crack light spreads from where the visitor clicked
 * (crackEnergy's front). Wherever the front reaches a seam, grains lift out of
 * it: each grain is born on one of the doorway's darkest, least green texels
 * (the same seams crackEnergy lights), rises off the stone and streams into a
 * knot of light in the opening. The knot drifts ahead of the camera as it
 * comes through; at the release the grains are spent into the flying light.
 *
 * Everything is a pure function of the journey clock and the knot's position,
 * so the shader does all of it and nothing is simulated.
 */

/** How many grains the doorway gives up. */
const GRAINS = 1700;
/** How fast the front runs through the stone, metres a second (crackEnergy's 14 m in 0.9 s, eased). */
const FRONT_SPEED = 9;

const VERTEX = /* glsl */ `
attribute vec2 corner;
attribute vec3 iSource;
attribute vec3 iLift;
/** departure jitter, travel time, orbit seed, size */
attribute vec4 iSeed;
uniform vec3 uOrigin;
uniform vec3 uKnot;
uniform float uTime;
uniform float uRelease;
uniform vec2 uViewport;
varying vec2 vCorner;
varying float vAlpha;
varying float vSoft;
varying vec3 vColour;

const vec3 CRACK_DEEP = vec3(0.545, 0.361, 0.965);
const vec3 CRACK_CORE = vec3(0.663, 0.439, 1.0);
const vec3 MOONLIT = vec3(0.769, 0.667, 0.941);
const vec3 PORCELAIN = vec3(0.957, 0.933, 0.98);

void main() {
  // When the front reaches this seam, the grain lets go of the stone.
  float depart = 0.12 + distance(iSource, uOrigin) / ${FRONT_SPEED.toFixed(1)} + iSeed.x * 0.35;
  float travel = 0.55 + iSeed.y * 0.55;
  float u = clamp((uTime - depart) / travel, 0.0, 1.0);
  // Slow to leave, quick across, easing into the knot.
  float e = u * u * (3.0 - 2.0 * u);

  // Round the knot, each grain on its own slow orbit.
  float a = iSeed.z * 6.2832 + uTime * (1.6 + iSeed.z * 1.4);
  float b = iSeed.z * 17.0 + uTime * 0.9;
  float r = 0.05 + 0.17 * fract(iSeed.z * 7.13) * (1.0 - 0.4 * e);
  vec3 orbit = vec3(cos(a) * cos(b), sin(b) * 0.7, sin(a) * cos(b)) * r;

  // Off the stone along its face first, then curving in to the knot.
  vec3 lifted = iSource + iLift * 0.35;
  vec3 target = uKnot + orbit;
  vec3 p = mix(mix(iSource, lifted, e), mix(lifted, target, e), e);
  // A little drift as it goes, so the stream is never a straight line.
  p += vec3(sin(uTime * 2.3 + iSeed.z * 30.0), cos(uTime * 1.9 + iSeed.z * 21.0), sin(uTime * 1.7 + iSeed.z * 11.0)) * 0.04 * sin(3.1416 * u);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;
  float depth = max(-mv.z, 0.05);
  // Nearer the lens a grain grows and softens, as the rift's dust does.
  float soft = smoothstep(2.4, 0.6, depth);
  float worldSize = mix(0.006, 0.018, iSeed.w * iSeed.w);
  float px = worldSize * projectionMatrix[1][1] * uViewport.y * 0.5 / depth;
  px = clamp(px * (1.0 + soft * 0.6), 0.75, 20.0);
  clip.xy += corner * px * 2.0 / uViewport * clip.w;

  // Born as the seam lets go; spent into the light at the release.
  float born = smoothstep(0.0, 0.08, uTime - depart);
  float spent = 1.0 - smoothstep(0.0, 0.1, uTime - uRelease);
  // Right at the lens it thins away rather than blooming across the frame.
  float clear = smoothstep(0.3, 1.0, depth);
  // Gathered, they are many in a small place: each one fainter, so the knot glows, not glares.
  float gathered = smoothstep(0.8, 1.0, u);
  vAlpha = born * spent * clear * (0.35 + 0.45 * iSeed.w) * mix(0.8, 0.22, gathered) / (1.0 + soft * 2.5);
  // Crack violet off the stone and all the way across; only the knot's heart burns pale.
  float heat = e * e;
  vColour = mix(CRACK_DEEP, CRACK_CORE, smoothstep(0.0, 0.6, heat));
  vColour = mix(vColour, MOONLIT, smoothstep(0.6, 0.95, heat));
  vColour = mix(vColour, PORCELAIN, smoothstep(0.95, 1.0, heat) * (1.0 - smoothstep(0.03, 0.08, r)));
  vCorner = corner;
  vSoft = soft;
  gl_Position = clip;
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vCorner;
varying float vAlpha;
varying float vSoft;
varying vec3 vColour;
void main() {
  float d = length(vCorner);
  float a = (1.0 - smoothstep(mix(0.3, 0.0, vSoft), 1.0, d)) * vAlpha;
  if (a < 0.002) discard;
  // Added light; the canvas's alpha stays the sky's.
  gl_FragColor = vec4(vColour * a, 0.0);
}
`;

export type CrackGather = Readonly<{
  mesh: Mesh;
  /** Journey seconds, the knot's place, and when the grains are spent into the light. */
  update: (time: number, knot: Vector3, release: number) => void;
  /** Where the front sets off from: where the visitor clicked on the stone. */
  setOrigin: (origin: Vector3) => void;
  dispose: () => void;
}>;

/** Reads a texture's image into pixels, small enough to scan. */
function pixelsOf(texture: Texture, size: number): Uint8ClampedArray | null {
  const image = texture.image as CanvasImageSource | undefined;
  if (!image) return null;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(image, 0, 0, size, size);
    return context.getImageData(0, 0, size, size).data;
  } catch {
    return null;
  }
}

/**
 * Grain sources: points on the doorway's surface that sit on its seams, the
 * texels crackEnergy lights. `geometry` and `matrixWorld` are the doorway's
 * own; `map` its colour map (glTF: v runs down the image).
 */
export function createCrackGather(
  geometry: BufferGeometry,
  matrixWorld: { elements: ArrayLike<number> },
  map: Texture | null,
): CrackGather {
  const position = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  const normal = geometry.getAttribute("normal");
  const SIZE = 512;
  const pixels = map ? pixelsOf(map, SIZE) : null;
  const m = matrixWorld.elements;
  const world = new Vector3();
  const facing = new Vector3();

  let seed = 0x9e3779b9;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Every seam vertex, then a random handful of them.
  const seams: number[] = [];
  for (let i = 0; i < position.count; i++) {
    if (!pixels || !uv) {
      seams.push(i);
      continue;
    }
    const x = Math.min(SIZE - 1, Math.max(0, Math.floor(uv.getX(i) * SIZE)));
    const y = Math.min(SIZE - 1, Math.max(0, Math.floor(uv.getY(i) * SIZE)));
    const k = (y * SIZE + x) * 4;
    const r = pixels[k]! / 255;
    const g = pixels[k + 1]! / 255;
    const b = pixels[k + 2]! / 255;
    // Dark and not foliage, as crackEnergy's mask (in display values).
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (lum < 0.13 && g - Math.max(r, b) < 0.03) seams.push(i);
  }
  const pool = seams.length > 200 ? seams : Array.from({ length: position.count }, (_, i) => i);

  const sources = new Float32Array(GRAINS * 3);
  const lifts = new Float32Array(GRAINS * 3);
  const seeds = new Float32Array(GRAINS * 4);
  for (let g = 0; g < GRAINS; g++) {
    const i = pool[Math.floor(random() * pool.length)]!;
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    world.set(
      m[0]! * x + m[4]! * y + m[8]! * z + m[12]!,
      m[1]! * x + m[5]! * y + m[9]! * z + m[13]!,
      m[2]! * x + m[6]! * y + m[10]! * z + m[14]!,
    );
    sources.set([world.x, world.y, world.z], g * 3);
    if (normal) {
      const nx = normal.getX(i);
      const ny = normal.getY(i);
      const nz = normal.getZ(i);
      facing
        .set(m[0]! * nx + m[4]! * ny + m[8]! * nz, m[1]! * nx + m[5]! * ny + m[9]! * nz, m[2]! * nx + m[6]! * ny + m[10]! * nz)
        .normalize();
    } else facing.set(0, 0, 1);
    lifts.set([facing.x, facing.y, facing.z], g * 3);
    seeds.set([random(), random(), random(), random()], g * 4);
  }

  const shape = new InstancedBufferGeometry();
  shape.setAttribute("corner", new BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2));
  shape.setIndex([0, 1, 2, 0, 2, 3]);
  shape.setAttribute("iSource", new InstancedBufferAttribute(sources, 3));
  shape.setAttribute("iLift", new InstancedBufferAttribute(lifts, 3));
  shape.setAttribute("iSeed", new InstancedBufferAttribute(seeds, 4));
  shape.instanceCount = GRAINS;

  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uOrigin: { value: new Vector3() },
      uKnot: { value: new Vector3() },
      uTime: { value: -10 },
      uRelease: { value: 100 },
      uViewport: { value: new Vector2(1, 1) },
    },
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneFactor,
    blendSrcAlpha: ZeroFactor,
    blendDstAlpha: OneFactor,
  });
  const mesh = new Mesh(shape, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  mesh.visible = false;
  mesh.onBeforeRender = (renderer) => {
    renderer.getDrawingBufferSize(material.uniforms.uViewport!.value as Vector2);
  };

  return {
    mesh,
    update: (time, knot, release) => {
      mesh.visible = time > 0 && time < release + 0.15;
      material.uniforms.uTime!.value = time;
      (material.uniforms.uKnot!.value as Vector3).copy(knot);
      material.uniforms.uRelease!.value = release;
    },
    setOrigin: (origin) => {
      (material.uniforms.uOrigin!.value as Vector3).copy(origin);
    },
    dispose: () => {
      shape.dispose();
      material.dispose();
    },
  };
}
