import { createContext } from "react";
import {
  BufferGeometry,
  Camera,
  CustomBlending,
  Float32BufferAttribute,
  LinearFilter,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Texture,
  Vector2,
  Vector4,
  WebGLRenderer,
} from "three";

/** A picture on screen, for the dust to gather into or break from. */
export type DustShot = Readonly<{
  source: HTMLImageElement | HTMLCanvasElement;
  /** Where it stands on screen, in CSS pixels. */
  rect: DOMRectReadOnly;
  /** The part of the source on show, as shares of its width and height: left, top, width, height. */
  crop: readonly [number, number, number, number];
  /** Its corners' radii, in CSS pixels across and down. */
  radius: readonly [number, number];
}>;

export type DemoDust = Readonly<{
  /**
   * Gathers the picture out of shining dust, rising from the water below
   * it. `whole` runs once every grain has landed; the dust's own picture
   * then fades, so whatever was put beneath it in that moment takes over.
   */
  gather: (shot: DustShot, whole: () => void) => { cancel: () => void };
  /** Breaks the picture into shining dust that lifts away and goes out. */
  scatter: (shot: DustShot) => void;
  /**
   * Where the project's words stand, read every frame: grains fade out before
   * they cross them, so the copy is never read through drifting dust.
   */
  setKeepOut: (read: (() => DOMRectReadOnly | null) | null) => void;
  destroy: () => void;
}>;

/** Shared by the Work index, which owns the dust's canvas, and the demos that use it. */
export const DemoDustContext = createContext<DemoDust | null>(null);

/**
 * Seconds. The gather matches the logo's rise (workLogos.ts RISE_SECONDS),
 * so logo and demo land together; the scatter clears before the next rises.
 */
const GATHER_SECONDS = 1.6;
const SCATTER_SECONDS = 1.1;
/** How long the dust's own picture takes to hand over to the real one, and to give way when cut short. */
const HANDOVER_SECONDS = 0.3;
const CANCEL_SECONDS = 0.4;
/** About one grain for this many CSS pixels square, and never more grains than this: fine, with dark between. */
const GRAIN = 5;
const MAX_GRAINS = 16000;

/*
 * Each grain is one cell of the picture. When a cell lets go (or lands) is
 * a function of its place and a hash of its index, worked out the same way
 * for the grain and for the still picture under it, so the picture loses
 * (or gains) exactly the cells whose grains are in flight.
 */
const COMMON = /* glsl */ `
  uniform vec4 uRect;
  uniform vec2 uViewport;
  uniform vec2 uGrid;
  uniform vec2 uRadius;
  uniform vec4 uCrop;
  uniform sampler2D uMap;
  uniform float uProgress;
  uniform float uTime;
  uniform float uMode;
  uniform float uAlpha;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  vec4 seeds(vec2 index) {
    return vec4(hash(index), hash(index + 17.3), hash(index + 41.7), hash(index + 93.1));
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  // 0 before a cell moves, 1 once it has arrived (gathering) or gone (scattering).
  // The front is a soft wave across the picture, with only a little grain-by-grain scatter.
  float journey(vec2 cell, float seed) {
    if (uMode < 0.5) {
      // From the bottom up, as if surfacing.
      float delay = (1.0 - cell.y) * 0.5 + noise(cell * vec2(4.0, 2.5)) * 0.12 + seed * 0.03;
      return clamp((uProgress - delay) / 0.35, 0.0, 1.0);
    }
    // From the top down, lifting away.
    float delay = cell.y * 0.5 + noise(cell * vec2(4.0, 2.5) + 7.0) * 0.1 + seed * 0.03;
    return clamp((uProgress - delay) / 0.37, 0.0, 1.0);
  }

  // Inside the screen's rounded corners.
  float inside(vec2 cell) {
    vec2 halfSize = uRect.zw * 0.5;
    vec2 q = abs(cell * uRect.zw - halfSize) - (halfSize - uRadius);
    if (q.x <= 0.0 || q.y <= 0.0) return 1.0;
    return step(length(q / max(uRadius, vec2(0.001))), 1.0);
  }

  vec4 clip(vec2 pixel) {
    return vec4(pixel.x / uViewport.x * 2.0 - 1.0, 1.0 - pixel.y / uViewport.y * 2.0, 0.0, 1.0);
  }
`;

const STILL_VERTEX = /* glsl */ `
  ${COMMON}
  varying vec2 vCell;
  void main() {
    vCell = vec2(position.x * 0.5 + 0.5, 0.5 - position.y * 0.5);
    gl_Position = clip(uRect.xy + vCell * uRect.zw);
  }
`;

const STILL_FRAGMENT = /* glsl */ `
  ${COMMON}
  varying vec2 vCell;
  void main() {
    // Cell by cell, as the grains go: the picture breaks along a stepped, pixel edge.
    vec2 index = floor(vCell * uGrid);
    float moved = journey((index + 0.5) / uGrid, seeds(index).x);
    // Gathering, the picture holds the cells that have landed; scattering, those not yet gone.
    float keep = uMode < 0.5 ? step(1.0, moved) : 1.0 - step(0.00001, moved);
    float a = keep * inside(vCell) * uAlpha;
    if (a <= 0.0) discard;
    vec3 colour = texture2D(uMap, uCrop.xy + vCell * uCrop.zw).rgb;
    gl_FragColor = vec4(colour * a, a);
  }
`;

const GRAIN_VERTEX = /* glsl */ `
  ${COMMON}
  uniform float uDpr;
  uniform vec4 uKeepOut;
  varying vec3 vColour;
  varying float vAlpha;
  varying float vGlow;
  void main() {
    vec2 index = position.xy;
    vec2 cell = (index + 0.5) / uGrid;
    vec4 seed = seeds(index);
    float moved = journey(cell, seed.x);
    vec2 home = uRect.xy + cell * uRect.zw;
    float cellSize = uRect.z / uGrid.x;
    float flight = sin(moved * 3.14159);
    vec2 pixel;
    float size;
    if (uMode < 0.5) {
      // Up from the water below, slowing into place.
      float e = 1.0 - pow(1.0 - moved, 3.0);
      vec2 from = home + vec2((seed.y - 0.5) * uRect.z * 0.18, uRect.w * (0.25 + seed.z * 0.45));
      vec2 swirl = vec2(sin(uTime * 1.7 + seed.w * 6.283), cos(uTime * 1.3 + seed.y * 6.283));
      pixel = mix(from, home, e) + swirl * 6.0 * (1.0 - e);
      size = mix(0.95, 0.75, e);
      vAlpha = smoothstep(0.0, 0.2, moved) * 0.85 * (1.0 - step(1.0, moved));
    } else {
      // Blown loose, then drifting off slower and slower, like smoke.
      float e = 1.0 - pow(1.0 - moved, 1.8);
      vec2 drift = vec2(0.45 + (seed.y - 0.5) * 0.3, -1.0) * (50.0 + 70.0 * seed.z);
      vec2 swirl = vec2(sin(uTime * 1.5 + seed.w * 6.283), cos(uTime * 1.2 + seed.y * 6.283));
      pixel = home + drift * e + swirl * 6.0 * moved;
      size = mix(0.75, 0.35, moved);
      vAlpha = step(0.00001, moved) * 0.85 * (1.0 - smoothstep(0.05, 0.9, moved));
    }
    vAlpha *= inside(cell) * uAlpha;
    // Out of the words' box, with a soft 20px edge.
    if (uKeepOut.z > 0.0) {
      vec2 lo = uKeepOut.xy;
      vec2 hi = uKeepOut.xy + uKeepOut.zw;
      vec2 into = smoothstep(lo - 20.0, lo, pixel) * (1.0 - smoothstep(hi, hi + 20.0, pixel));
      vAlpha *= 1.0 - into.x * into.y;
    }
    vec3 colour = texture2D(uMap, uCrop.xy + cell * uCrop.zw).rgb;
    // Light where the picture is dark, so dark grains still read as dust; held back where it is
    // already bright, so a white screen does not burn into a block of white.
    float dark = 1.0 - dot(colour, vec3(0.299, 0.587, 0.114));
    // One grain in sixteen is a glint that flares in flight; the rest carry a soft sheen.
    float glint = step(0.94, seed.w) * flight * flight * (0.7 + 0.3 * sin(uTime * 12.0 + seed.y * 50.0));
    vGlow = (0.18 * flight + 1.2 * glint) * (0.3 + 0.7 * dark);
    vColour = colour + vec3(0.10, 0.08, 0.16) * flight * dark;
    gl_Position = clip(pixel);
    gl_PointSize = cellSize * uDpr * size * (0.8 + 0.5 * seed.z) * (1.0 + 1.5 * glint);
  }
`;

const GRAIN_FRAGMENT = /* glsl */ `
  varying vec3 vColour;
  varying float vAlpha;
  varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float body = 1.0 - smoothstep(0.28, 0.5, d);
    float core = 1.0 - smoothstep(0.0, 0.22, d);
    float a = body * vAlpha;
    vec3 glow = vec3(0.88, 0.84, 1.0) * core * vGlow * vAlpha;
    if (a <= 0.003 && dot(glow, glow) <= 0.00001) discard;
    gl_FragColor = vec4(vColour * a + glow, a);
  }
`;

type Effect = {
  mode: 0 | 1;
  start: number;
  duration: number;
  uniforms: Record<string, { value: unknown }>;
  still: Mesh<PlaneGeometry, ShaderMaterial>;
  grains: Points<BufferGeometry, ShaderMaterial>;
  texture: Texture;
  whole: (() => void) | null;
  /** When it starts to fade out, and over how long, in seconds. */
  fadeAt: number | null;
  fadeSeconds: number;
};

/**
 * The dust the Work page's demos are made of as they come and go, drawn on
 * its own transparent canvas over the page. It renders only while dust is
 * moving. Null where WebGL is unavailable.
 */
export function createDemoDust(canvas: HTMLCanvasElement): DemoDust | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
    });
  } catch {
    return null;
  }
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new Camera();
  const plane = new PlaneGeometry(2, 2);
  const viewport = new Vector2();
  let dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    viewport.set(window.innerWidth, window.innerHeight);
  };
  resize();
  window.addEventListener("resize", resize);

  const effects: Effect[] = [];
  let frame = 0;
  const keepOut = new Vector4();
  let readKeepOut: (() => DOMRectReadOnly | null) | null = null;

  const remove = (effect: Effect) => {
    effects.splice(effects.indexOf(effect), 1);
    scene.remove(effect.still, effect.grains);
    effect.still.material.dispose();
    effect.grains.material.dispose();
    effect.grains.geometry.dispose();
    effect.texture.dispose();
  };

  const tick = () => {
    frame = 0;
    const now = performance.now() / 1000;
    const words = readKeepOut?.() ?? null;
    if (words && words.width > 0) keepOut.set(words.left, words.top, words.width, words.height);
    else keepOut.set(0, 0, 0, 0);
    for (const effect of [...effects]) {
      const progress = Math.min(1, Math.max(0, (now - effect.start) / effect.duration));
      effect.uniforms.uProgress!.value = progress;
      effect.uniforms.uTime!.value = now - effect.start;
      effect.uniforms.uDpr!.value = dpr;
      if (progress >= 1 && effect.whole) {
        const whole = effect.whole;
        effect.whole = null;
        whole();
        // A breath later, so the real picture is in place beneath before this one goes.
        effect.fadeAt = now + 0.12;
        effect.fadeSeconds = HANDOVER_SECONDS;
      }
      const alpha =
        effect.fadeAt === null ? 1 : 1 - Math.max(0, (now - effect.fadeAt) / effect.fadeSeconds);
      effect.uniforms.uAlpha!.value = Math.max(0, alpha);
      if (alpha <= 0 || (effect.mode === 1 && progress >= 1)) remove(effect);
    }
    renderer.render(scene, camera);
    if (effects.length) frame = requestAnimationFrame(tick);
  };

  const start = (mode: 0 | 1, shot: DustShot, whole: (() => void) | null): Effect => {
    const { rect } = shot;
    let grain = GRAIN;
    while ((rect.width / grain) * (rect.height / grain) > MAX_GRAINS) grain += 0.5;
    const grid = new Vector2(
      Math.max(1, Math.round(rect.width / grain)),
      Math.max(1, Math.round(rect.height / grain)),
    );
    const indices = new Float32Array(grid.x * grid.y * 3);
    for (let y = 0; y < grid.y; y += 1) {
      for (let x = 0; x < grid.x; x += 1) {
        const i = (y * grid.x + x) * 3;
        indices[i] = x;
        indices[i + 1] = y;
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(indices, 3));

    const texture = new Texture(shot.source);
    texture.flipY = false;
    texture.generateMipmaps = false;
    texture.minFilter = LinearFilter;
    texture.needsUpdate = true;

    const uniforms = {
      uRect: { value: new Vector4(rect.left, rect.top, rect.width, rect.height) },
      uViewport: { value: viewport },
      uGrid: { value: grid },
      uRadius: { value: new Vector2(shot.radius[0], shot.radius[1]) },
      uCrop: { value: new Vector4(...shot.crop) },
      uMap: { value: texture },
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uMode: { value: mode },
      uAlpha: { value: 1 },
      uDpr: { value: dpr },
      uKeepOut: { value: keepOut },
    };
    const material = (vertexShader: string, fragmentShader: string) =>
      new ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        // Premultiplied: the grains' glow adds light without covering what is behind.
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
      });
    const still = new Mesh(plane, material(STILL_VERTEX, STILL_FRAGMENT));
    const grains = new Points(geometry, material(GRAIN_VERTEX, GRAIN_FRAGMENT));
    still.frustumCulled = grains.frustumCulled = false;
    grains.renderOrder = 1;
    scene.add(still, grains);

    const effect: Effect = {
      mode,
      start: performance.now() / 1000,
      duration: mode === 0 ? GATHER_SECONDS : SCATTER_SECONDS,
      uniforms,
      still,
      grains,
      texture,
      whole,
      fadeAt: null,
      fadeSeconds: CANCEL_SECONDS,
    };
    effects.push(effect);
    if (!frame) frame = requestAnimationFrame(tick);
    return effect;
  };

  return {
    gather: (shot, whole) => {
      const effect = start(0, shot, whole);
      return {
        cancel: () => {
          if (!effects.includes(effect)) return;
          effect.whole = null;
          effect.fadeAt ??= performance.now() / 1000;
        },
      };
    },
    scatter: (shot) => {
      start(1, shot, null);
    },
    setKeepOut: (read) => {
      readKeepOut = read;
    },
    destroy: () => {
      cancelAnimationFrame(frame);
      frame = 0;
      [...effects].forEach(remove);
      plane.dispose();
      window.removeEventListener("resize", resize);
      renderer.dispose();
    },
  };
}
