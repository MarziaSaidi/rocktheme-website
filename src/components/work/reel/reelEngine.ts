import type { CaseStudyColors } from "@/content/projects";

import { fitFrame } from "@/motion/caseFlight";

import type { FrameSpec, Shot } from "./reelItems";
import { advanceBoundary, type BoundaryProgress, type ReelDirection } from "./reelBoundary";

/**
 * The case-study reel's motion.
 *
 * The page is laid out in the DOM; this moves it. The wheel drives a
 * horizontal strip; below 1000px the browser owns vertical scrolling.
 * Every frame is an empty box in the DOM, and one WebGL canvas draws the work into those boxes: each frame zooms
 * in as it arrives, drifts inside its frame, and bends and blurs with the
 * speed of the scroll. Continuing past either edge carries the visitor to
 * the adjacent study.
 */

export type ReelFrameNode = Readonly<{
  el: HTMLElement;
  spec: FrameSpec;
  mobile?: FrameSpec;
  full: boolean;
}>;

export type ReelEngineOptions = Readonly<{
  root: HTMLElement;
  track: HTMLElement;
  canvas: HTMLCanvasElement;
  intro: HTMLElement;
  hint: HTMLElement | null;
  next: HTMLElement | null;
  nextBar: HTMLElement | null;
  previous: HTMLElement | null;
  previousBar: HTMLElement | null;
  loader: HTMLElement | null;
  count: HTMLElement | null;
  cards: readonly HTMLElement[];
  frames: readonly ReelFrameNode[];
  colors: CaseStudyColors;
  /** Keep evidence undistorted while retaining the horizontal reel. */
  steadyEvidence?: boolean;
  nextColors?: CaseStudyColors;
  onStageChange?: (stage: string | null) => void;
  /** The visitor deliberately continued past an edge. */
  onCarry: (direction: ReelDirection) => void;
  /**
   * Arrived by the flight from the Work page: the first frame opens filling the
   * view and settles into its place. Called once that frame is on screen.
   */
  onLanded?: () => void;
  /** Match the visible boundary panel, or restore this study's colours. */
  onBoundaryInView: (direction: ReelDirection | null) => void;
}>;

export type ReelEngine = Readonly<{
  destroy: () => void;
  scrollTo: (el: HTMLElement) => void;
}>;

const PR = 1.1; // each texture is 10% wider than its frame, so the work can drift inside it
const BREAK = 1000;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const fit = (v: number, a: number, b: number, c: number, d: number) =>
  c + (d - c) * clamp((v - a) / (b - a), 0, 1);
const LANDING_SECONDS = 1.05;
const easeLanding = (x: number) => 1 - Math.pow(1 - clamp(x, 0, 1), 4);
const expoOut = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const hexRgb = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16) / 255,
  parseInt(h.slice(3, 5), 16) / 255,
  parseInt(h.slice(5, 7), 16) / 255,
];

/* ------------------------------------------------------------ composites */

const images = new Map<string, Promise<HTMLImageElement>>();
function loadImage(src: string): Promise<HTMLImageElement> {
  let p = images.get(src);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
    images.set(src, p);
  }
  return p;
}

/** A muted, looping video, resolved once it has a picture (or gives up). */
async function loadLoop(src: string): Promise<HTMLVideoElement> {
  const video = document.createElement("video");
  video.src = src;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "auto";
  video.crossOrigin = "anonymous";
  await new Promise<void>((resolve) => {
    video.addEventListener("loadeddata", () => resolve(), { once: true });
    video.addEventListener("error", () => resolve(), { once: true });
    window.setTimeout(resolve, 8000);
  });
  return video;
}

/** A loop shows only once it has started; until then (or with reduced motion) the still does. */
const playing = (v: HTMLVideoElement | null | undefined): v is HTMLVideoElement =>
  !!v && v.readyState >= 2 && v.videoWidth > 0 && (v.currentTime > 0 || !v.paused);

const contain = (iw: number, ih: number, bw: number, bh: number) => {
  const s = Math.min(bw / iw, bh / ih);
  return [iw * s, ih * s] as const;
};

type Composite = {
  canvas: HTMLCanvasElement;
  /** Redraws the current picture of its videos; stills never need it. */
  draw?: () => boolean;
  videos?: readonly HTMLVideoElement[];
};

export async function compose(
  spec: FrameSpec,
  aspect: number,
  colors: CaseStudyColors,
  font: string,
): Promise<Composite> {
  const H = 1100;
  const W = Math.round(H * aspect * PR);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const rx = (W - H * aspect) / 2; // the part that shows at rest
  const rw = H * aspect;
  const shadow = () => {
    ctx.shadowColor = "rgba(0,0,0,.16)";
    ctx.shadowBlur = H * 0.04;
    ctx.shadowOffsetY = H * 0.014;
  };
  const plate = () => {
    ctx.fillStyle = colors.plate;
    ctx.fillRect(0, 0, W, H);
  };
  /** A screen with its own shadow, clipped to rounded corners. */
  const screen = (
    source: CanvasImageSource,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number | [number, number],
  ) => {
    ctx.save();
    shadow();
    ctx.beginPath();
    roundRect(ctx, x, y, w, h, radius);
    ctx.fillStyle = "#000";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.clip();
    ctx.drawImage(source, sx, sy, sw, sh, x, y, w, h);
    ctx.restore();
  };
  plate();

  if (spec.kind === "video") {
    const video = await loadLoop(spec.src);
    const draw = () => {
      if (video.readyState < 2 || !video.videoWidth) return false;
      plate();
      // The crop is in poster pixels; the recording may be larger.
      const k = video.videoWidth / spec.poster.width;
      const sx = spec.crop.left * k;
      const sy = spec.crop.top * k;
      const sw = video.videoWidth - (spec.crop.left + spec.crop.right) * k;
      const sh = video.videoHeight - (spec.crop.top + spec.crop.bottom) * k;
      if (spec.portrait) {
        const h = H * 0.84;
        const w = h * (sw / sh);
        const corner: [number, number] = spec.corner
          ? [(w * spec.corner[0]) / 100, (h * spec.corner[1]) / 100]
          : [w * 0.11, w * 0.11];
        screen(video, sx, sy, sw, sh, (W - w) / 2, (H - h) / 2, w, h, corner);
      } else {
        const [w, h] = contain(sw, sh, rw * 0.84, H * 0.78);
        screen(video, sx, sy, sw, sh, (W - w) / 2, (H - h) / 2, w, h, H * 0.012);
      }
      return true;
    };
    draw();
    return { canvas, draw, videos: [video] };
  }

  const imgs = await Promise.all(spec.shots.map((s) => loadImage(s.src)));

  if (spec.kind === "screens") {
    const n = imgs.length;
    const gap = rw * 0.03;
    const bw = (rw * 0.84 - gap * (n - 1)) / n;
    const bh = H * 0.78;
    let x = rx + rw * 0.08;
    for (const img of imgs) {
      const [w, h] = contain(img.naturalWidth, img.naturalHeight, bw, bh);
      screen(
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        x + (bw - w) / 2,
        (H - h) / 2,
        w,
        h,
        H * 0.012,
      );
      x += bw + gap;
    }
    return { canvas };
  }

  // The Survue cover uses the original transparent hardware photograph,
  // rather than placing it in a phone frame or suggesting a physical scale.
  if (spec.kind === "row" && spec.product && imgs.length === 2) {
    const app = imgs[0]!;
    const device = imgs[1]!;
    const appRatio = app.naturalWidth / app.naturalHeight;
    const deviceRatio = device.naturalWidth / device.naturalHeight;
    const nominalAppH = H * 0.84;
    const nominalDeviceH = H * 0.54;
    const nominalGap = H * 0.065;
    const scale = Math.min(
      1,
      (rw * 0.9) / (nominalAppH * appRatio + nominalGap + nominalDeviceH * deviceRatio),
    );
    const appH = nominalAppH * scale;
    const deviceH = nominalDeviceH * scale;
    const appW = appH * appRatio;
    const deviceW = deviceH * deviceRatio;
    const gap = nominalGap * scale;
    const label = H * (aspect < 1.1 ? 0.04 : 0.031);
    const appX = rx + (rw - appW - gap - deviceW) / 2;
    const deviceX = appX + appW + gap;
    const appY = (H - appH - label * 2.4) / 2;
    screen(app, 0, 0, app.naturalWidth, app.naturalHeight, appX, appY, appW, appH, appW * 0.08);
    ctx.drawImage(device, deviceX, appY + (appH - deviceH) / 2, deviceW, deviceH);
    ctx.font = `400 ${label}px ${font}`;
    ctx.textAlign = "center";
    ctx.fillStyle = colors.text;
    ctx.fillText("APP PROTOTYPE", appX + appW / 2, appY + appH + label * 1.8);
    ctx.fillText("SURVUE HARDWARE", deviceX + deviceW / 2, appY + appH + label * 1.8);
    return { canvas };
  }

  // A row of screens at one height, each with its label underneath. A screen
  // with a loop plays it in place of its still once the loop has started.
  const loops = await Promise.all(
    spec.shots.map((s: Shot) => (s.loop ? loadLoop(s.loop) : Promise.resolve(null))),
  );
  const labelled = spec.shots.some((s: Shot) => s.label);
  const label = H * 0.024;
  let h = H * (labelled ? 0.66 : 0.74);
  const ratios = imgs.map((img) => img.naturalWidth / img.naturalHeight);
  let gap = h * 0.16 * (ratios.reduce((a, b) => a + b, 0) / ratios.length);
  let total = ratios.reduce((sum, r) => sum + r * h, 0) + gap * (imgs.length - 1);
  const max = rw * 0.88;
  if (total > max) {
    const s = max / total;
    h *= s;
    gap *= s;
    total = max;
  }
  const y = (H - h - (labelled ? label * 2.4 : 0)) / 2;
  const drawRow = () => {
    plate();
    let x = rx + (rw - total) / 2;
    ctx.font = `400 ${label}px ${font}`;
    ctx.textAlign = "center";
    imgs.forEach((img, i) => {
      const w = ratios[i]! * h;
      const phone = ratios[i]! < 0.62;
      const loop = loops[i];
      const [source, sw, sh] = playing(loop)
        ? [loop, loop.videoWidth, loop.videoHeight]
        : [img, img.naturalWidth, img.naturalHeight];
      screen(source, 0, 0, sw, sh, x, y, w, h, phone ? w * 0.1 : H * 0.01);
      const text = spec.shots[i]!.label;
      if (text) {
        ctx.fillStyle = colors.text;
        ctx.globalAlpha = 0.72;
        ctx.fillText(text.toUpperCase(), x + w / 2, y + h + label * 1.9);
        ctx.globalAlpha = 1;
      }
      x += w + gap;
    });
    return true;
  };
  drawRow();
  const videos = loops.filter((v): v is HTMLVideoElement => v !== null);
  if (videos.length) return { canvas, draw: drawRow, videos };
  return { canvas };
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | [number, number],
) {
  const [rx, ry] = Array.isArray(r) ? r : [r, r];
  ctx.moveTo(x + rx, y);
  ctx.lineTo(x + w - rx, y);
  ctx.ellipse(x + w - rx, y + ry, rx, ry, 0, -Math.PI / 2, 0);
  ctx.lineTo(x + w, y + h - ry);
  ctx.ellipse(x + w - rx, y + h - ry, rx, ry, 0, 0, Math.PI / 2);
  ctx.lineTo(x + rx, y + h);
  ctx.ellipse(x + rx, y + h - ry, rx, ry, 0, Math.PI / 2, Math.PI);
  ctx.lineTo(x, y + ry);
  ctx.ellipse(x + rx, y + ry, rx, ry, 0, Math.PI, Math.PI * 1.5);
  ctx.closePath();
}

/* ------------------------------------------------------------ webgl */

const VS = `
attribute vec2 a_pos;
uniform vec4 u_rect;
uniform vec2 u_res;
uniform float u_pad;
uniform float u_bend;
uniform float u_vertical;
varying vec2 v_px;
void main(){
  vec2 wh = u_rect.zw + 2.0 * u_pad;
  vec2 p = u_rect.xy - u_pad + a_pos * wh;
  v_px = p - u_rect.xy;
  vec2 sp = p;
  if (u_vertical > 0.5) sp.x += cos(p.y / u_res.y * 6.2831853) * u_bend;
  else sp.y += cos(p.x / u_res.x * 6.2831853) * u_bend;
  vec2 clip = sp / u_res * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`;

const FS = `
precision highp float;
varying vec2 v_px;
uniform sampler2D u_tex;
uniform vec4 u_rect;
uniform vec4 u_content;
uniform float u_active;
uniform float u_parallax;
uniform float u_pr;
uniform float u_radius;
uniform float u_ready;
uniform vec3 u_hl;
uniform float u_speed;
uniform vec2 u_res;
uniform float u_vertical;

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

float mask(vec2 px){
  vec2 wh = u_rect.zw;
  vec2 hs = wh * 0.5 * mix(0.6, 1.0, u_active);
  vec2 q = abs(px - wh * 0.5) - hs + u_radius;
  float d = min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - u_radius;
  return clamp(0.5 - d, 0.0, 1.0);
}

vec3 image(vec2 px){
  vec2 uv = (px - u_content.xy) / u_content.zw;
  uv = (uv - 0.5) * mix(0.6, 1.0, u_active) + 0.5;
  if (u_vertical > 0.5) {
    uv = (uv - 0.5) / u_pr + 0.5;
    uv.y += u_parallax * (1.0 - 1.0 / u_pr);
  } else {
    uv.x = (uv.x - 0.5) / u_pr + 0.5 + u_parallax * (1.0 - 1.0 / u_pr);
  }
  return mix(u_hl, texture2D(u_tex, clamp(uv, 0.0, 1.0)).rgb, u_ready);
}

void main(){
  vec2 dir = u_vertical > 0.5 ? vec2(0.0, 1.0) : vec2(1.0, 0.0);
  float span = u_speed * (u_vertical > 0.5 ? u_res.y : u_res.x);
  float n = hash(gl_FragCoord.xy);
  vec3 col = vec3(0.0);
  float a = 0.0;
  for (int i = 0; i < 8; i++) {
    vec2 p = v_px - dir * span * 0.5 + dir * span * ((float(i) + n) / 8.0);
    float m = mask(p);
    col += image(p) * m;
    a += m;
  }
  gl_FragColor = vec4(col / 8.0, a / 8.0);
}`;

type GL = {
  gl: WebGLRenderingContext;
  u: Record<string, WebGLUniformLocation | null>;
  count: number;
  /** Frees what this engine made; the context itself stays with its canvas. */
  release: () => void;
};

function createGL(canvas: HTMLCanvasElement): GL | null {
  const gl = canvas.getContext("webgl", {
    premultipliedAlpha: true,
    antialias: false,
    alpha: true,
  });
  if (!gl || gl.isContextLost()) return null;
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = shader(gl.VERTEX_SHADER, VS);
  const fs = shader(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const u: GL["u"] = {};
  for (const n of [
    "u_rect",
    "u_content",
    "u_res",
    "u_pad",
    "u_bend",
    "u_vertical",
    "u_active",
    "u_parallax",
    "u_pr",
    "u_radius",
    "u_ready",
    "u_hl",
    "u_speed",
  ]) {
    u[n] = gl.getUniformLocation(prog, n);
  }
  // A grid, so the frame can bend.
  const SEG = 32;
  const verts: number[] = [];
  for (let y = 0; y < SEG; y++) {
    for (let x = 0; x < SEG; x++) {
      const x0 = x / SEG;
      const x1 = (x + 1) / SEG;
      const y0 = y / SEG;
      const y1 = (y + 1) / SEG;
      verts.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
    }
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return {
    gl,
    u,
    count: SEG * SEG * 6,
    release: () => {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
  };
}

/* ------------------------------------------------------------ engine */

type Frame = ReelFrameNode & {
  t: number;
  ready: number;
  loaded: boolean;
  composite?: Composite;
  tex?: WebGLTexture | null;
  vertical?: boolean;
};

export function createReelEngine(o: ReelEngineOptions): ReelEngine {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const html = document.documentElement;
  html.dataset.reel = "";
  let vertical = window.innerWidth < BREAK;
  const view = o.track.parentElement!;
  const menuOpen = () => html.hasAttribute("data-menu-open");
  let destroyed = false;
  let raf = 0;
  const cleanups: (() => void)[] = [];
  const on = <K extends keyof WindowEventMap>(
    target: Window | Document,
    type: K,
    fn: (e: WindowEventMap[K]) => void,
    opts?: AddEventListenerOptions,
  ) => {
    target.addEventListener(type, fn as EventListener, opts);
    cleanups.push(() => target.removeEventListener(type, fn as EventListener, opts));
  };

  const glh = createGL(o.canvas);
  const frames: Frame[] = o.frames.map((f) => ({ ...f, t: 0, ready: 0, loaded: false }));
  const font = getComputedStyle(o.root).fontFamily;

  /* scroll */
  let target = 0;
  let current = 0;
  let max = 0;
  let min = 0;
  let lastPush = 0;
  let pushDir = 0;
  let lockUntil = 0;
  let measuredPage = vertical ? innerHeight : innerWidth;
  let anchors: { el: HTMLElement; offset: number }[] = [];
  let chapterPositions: { stage: string; offset: number }[] = [];
  let reportedStage: string | null | undefined;
  const offsetOf = (el: HTMLElement) => (vertical ? el.offsetTop : el.offsetLeft);
  const measure = () => {
    min = o.previous ? offsetOf(o.previous) : 0;
    chapterPositions = o.cards.map((el) => ({
      stage: el.dataset.stage ?? "",
      offset: offsetOf(el),
    }));
    anchors = [
      ...(o.previous ? [o.previous] : []),
      o.intro,
      ...o.track.querySelectorAll<HTMLElement>("[data-reel-item]"),
    ].map((el) => ({
      el,
      offset: offsetOf(el),
    }));
    max = o.next
      ? offsetOf(o.next)
      : Math.max(
          0,
          vertical ? o.track.scrollHeight - innerHeight : o.track.scrollWidth - innerWidth,
        );
    target = clamp(target, min, max);
  };
  const add = (d: number) => {
    if (performance.now() < lockUntil) return;
    if (!vertical) target = clamp(target + d, min, max);
    lastPush = performance.now();
    pushDir = Math.sign(d);
  };
  const to = (v: number) => {
    target = clamp(v, min, max);
    if (vertical) view.scrollTo({ top: target, behavior: "instant" });
  };

  on(
    window,
    "wheel",
    (e) => {
      if (
        menuOpen() ||
        document.querySelector("[data-reel-dialog][open]") ||
        (e.target as Element | null)?.closest?.("[data-reel-menu]")
      )
        return;
      if (e.ctrlKey) return;
      if (!vertical) e.preventDefault();
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
      add((Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit);
    },
    { passive: false },
  );

  let drag: { p: number; t: number; v: number } | null = null;
  on(window, "pointerdown", (e) => {
    if (!e.isPrimary) {
      drag = null;
      return;
    }
    if (
      vertical ||
      menuOpen() ||
      document.querySelector("[data-reel-dialog][open]") ||
      e.pointerType === "mouse" ||
      ((e.target as Element).closest("a,button,[data-reel-menu]") &&
        !(e.target as Element).closest("[data-reel-previous],[data-reel-next]"))
    )
      return;
    drag = { p: vertical ? e.clientY : e.clientX, t: performance.now(), v: 0 };
  });
  on(window, "pointermove", (e) => {
    if (!drag) return;
    const p = vertical ? e.clientY : e.clientX;
    const now = performance.now();
    const d = drag.p - p;
    drag.v = d / Math.max(1, now - drag.t);
    drag.p = p;
    drag.t = now;
    add(d * 1.4);
  });
  on(window, "pointerup", () => {
    if (drag) add(drag.v * 320);
    drag = null;
  });
  on(window, "pointercancel", () => {
    drag = null;
  });
  // Native vertical scrolling keeps the browser's touch momentum and pinch zoom.
  // Track deliberate movement only for the adjacent-study edge gesture.
  let touchY: number | null = null;
  on(
    window,
    "touchstart",
    (e) => {
      touchY = e.touches.length === 1 ? e.touches[0]!.clientY : null;
    },
    { passive: true },
  );
  on(
    window,
    "touchmove",
    (e) => {
      if (
        menuOpen() ||
        document.querySelector("[data-reel-dialog][open]") ||
        (e.target as Element).closest("[data-reel-menu]") ||
        e.touches.length !== 1
      ) {
        touchY = null;
        return;
      }
      if (vertical) {
        const y = e.touches[0]!.clientY;
        if (touchY !== null) add(touchY - y);
        touchY = y;
      }
    },
    { passive: true },
  );
  on(window, "keydown", (e) => {
    if (
      vertical ||
      menuOpen() ||
      document.querySelector("[data-reel-dialog][open]") ||
      (e.target as Element).closest("a,button,input,textarea,select,[data-reel-menu]")
    )
      return;
    if (e.key === "Home" && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      to(0);
      return;
    }
    const page = vertical ? innerHeight : innerWidth;
    const step: Record<string, number> = {
      ArrowRight: 120,
      ArrowDown: 120,
      ArrowLeft: -120,
      ArrowUp: -120,
      PageDown: page * 0.8,
      PageUp: -page * 0.8,
      " ": page * 0.8,
      End: 1e9,
    };
    const m = step[e.key];
    if (m !== undefined && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      add(e.shiftKey && e.key === " " ? -m : m);
    }
  });
  // Tabbing to something off screen brings it into view.
  on(document, "focusin", (e) => {
    const el = e.target as HTMLElement;
    if (!o.track.contains(el)) return;
    const box = el.closest<HTMLElement>("[data-reel-item]") ?? el;
    const r = box.getBoundingClientRect();
    const start = vertical ? r.top - view.getBoundingClientRect().top : r.left;
    const end = vertical ? r.bottom - view.getBoundingClientRect().top : r.right;
    const page = vertical ? view.clientHeight : innerWidth;
    if (start < 0 || end > page) to(current + start - page * 0.2);
  });

  /* canvas size */
  const resize = () => {
    const nextVertical = window.innerWidth < BREAK;
    const changedDirection = nextVertical !== vertical;
    const anchor = changedDirection
      ? anchors.filter((a) => a.offset <= current + measuredPage * 0.25).at(-1)?.el
      : undefined;
    vertical = nextVertical;
    if (changedDirection) {
      o.track.style.transform = "";
      view.scrollTop = 0;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    o.canvas.width = Math.round(innerWidth * dpr);
    o.canvas.height = Math.round(innerHeight * dpr);
    glh?.gl.viewport(0, 0, o.canvas.width, o.canvas.height);
    measure();
    if (anchor) {
      target = current = clamp(offsetOf(anchor) - (vertical ? 32 : innerWidth * 0.12), min, max);
      if (vertical) view.scrollTop = current;
    }
    measuredPage = vertical ? innerHeight : innerWidth;
    // A frame composed for the other orientation is composed again.
    for (const f of frames) {
      if (f.loaded && f.mobile && f.vertical !== vertical) void load(f);
    }
  };
  on(window, "resize", resize);
  // Type and frames settle after the first measure (the font arrives late).
  const sizes = new ResizeObserver(() => measure());
  sizes.observe(o.track);
  cleanups.push(() => sizes.disconnect());

  /* textures */
  const upload = (f: Frame) => {
    if (!f.composite) return;
    if (!glh) {
      // No WebGL: the composite itself sits in the frame.
      const c = f.composite.canvas;
      if (c.parentElement !== f.el) {
        f.el.prepend(c);
        Object.assign(c.style, {
          width: "100%",
          height: "100%",
          objectFit: "cover",
          borderRadius: "inherit",
          display: "block",
        });
      }
      return;
    }
    const { gl } = glh;
    if (!f.tex) {
      f.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, f.tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    }
    gl.bindTexture(gl.TEXTURE_2D, f.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, f.composite.canvas);
  };

  const load = async (f: Frame) => {
    const spec = vertical && f.mobile ? f.mobile : f.spec;
    const r = f.el.getBoundingClientRect();
    const aspect = f.full ? 1 : r.width / Math.max(1, r.height);
    f.vertical = vertical;
    try {
      f.composite?.videos?.forEach((v) => v.pause());
      f.composite = await compose(spec, aspect, o.colors, font);
    } catch {
      return;
    }
    if (destroyed) return;
    upload(f);
    f.loaded = true;
  };

  /* loader: counts what has actually arrived, then opens with a wipe */
  // Entrances must start after the loading cover begins to reveal the page,
  // rather than finishing underneath it. Client-side project changes have
  // no cover, but still get a fresh entrance on every mount.
  const first = frames[0];
  let landing = o.onLanded && glh && first && !reduce ? { t: -1, since: performance.now() } : null;
  if (landing) html.dataset.reelLanding = "";
  else o.onLanded?.();
  let textReadyAt = o.loader || landing ? Infinity : performance.now() + 80;
  let loaded = 0;
  const jobs = frames.map((f) =>
    load(f).finally(() => {
      loaded += 1;
      o.loader?.style.setProperty("--progress", String(loaded / Math.max(1, frames.length)));
    }),
  );
  if (o.loader && o.count) {
    const start = performance.now();
    let shown = 0;
    const count = () => {
      if (destroyed) return;
      const real = loaded / Math.max(1, frames.length);
      const gate = clamp((performance.now() - start) / 1200, 0, 1);
      shown += (Math.min(real, gate) * 100 - shown) * 0.14;
      o.count!.textContent = String(Math.round(shown)).padStart(3, "0");
      if (shown > 99.4 || reduce) {
        o.count!.textContent = "100";
        o.loader!.dataset.done = "";
        textReadyAt = performance.now() + (reduce ? 0 : 400);
        return;
      }
      requestAnimationFrame(count);
    };
    count();
  }
  void Promise.all(jobs);

  /* deep links: #story-id lands on that story */
  const hash = decodeURIComponent(location.hash.slice(1));
  const linked = hash
    ? (o.cards.find((c) => c.id === hash || c.dataset.anchorAliases?.split(" ").includes(hash)) ??
      o.cards.find((c) => c.dataset.stage === hash))
    : undefined;

  measure();
  resize();
  if (linked) {
    target = current = clamp(offsetOf(linked) - (vertical ? 120 : innerWidth * 0.12), 0, max);
  } else if (hash === "reel-end") {
    const ending = o.track.querySelectorAll<HTMLElement>("[data-reel-item]:not([data-reel-next])");
    const lastContent = ending[ending.length - 1];
    if (lastContent)
      target = current = clamp(
        offsetOf(lastContent) -
          (vertical ? 120 : Math.max(0, (innerWidth - lastContent.offsetWidth) / 2)),
        0,
        max,
      );
  }

  if (vertical) {
    // The previous-study panel is in native flow; open at this study's intro.
    if (!linked && hash !== "reel-end") target = current = o.intro.offsetTop;
    view.scrollTop = current;
    o.track.style.transform = "";
  }

  /* frame loop */
  let speed = 0;
  let prev = current;
  let last = performance.now();
  let boundaryProgress: BoundaryProgress = { direction: null, progress: 0 };
  let carried = false;
  let boundaryInView: ReelDirection | null = null;
  const hl = hexRgb(o.colors.highlight);

  const frame = (now: number) => {
    if (destroyed) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const k = reduce ? 1 : 1 - Math.exp(-dt * 7.5);
    if (vertical) {
      target = current = view.scrollTop;
    } else {
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.05) current = target;
    }
    const page = vertical ? innerHeight : innerWidth;
    const raw = Math.abs(current - prev) / page / Math.max(0.5, dt * 60);
    speed += (Math.min(0.15, raw) - speed) * 0.25;
    const sign = Math.sign(current - prev);
    prev = current;

    o.track.style.transform = vertical ? "" : `translate3d(${-current}px,0,0)`;
    // Desktop retains the reel's velocity fade. Native mobile reading keeps
    // text and evidence steady, without an extra fade or image distortion.
    const cleanEvidence = reduce || vertical || o.steadyEvidence;
    const textOpacity = cleanEvidence ? 1 : 1 - Math.min(0.72, speed * 24);
    o.root.style.setProperty("--reel-text-opacity", String(textOpacity));
    const introFocused = o.intro.contains(document.activeElement);
    o.intro.style.opacity = String(
      cleanEvidence || introFocused
        ? 1
        : (1 - fit(Math.abs(current), 0, page * 0.42, 0, 1)) * textOpacity,
    );
    if (o.hint) o.hint.style.opacity = Math.abs(current) > 30 ? "0" : "";
    const activeStage =
      chapterPositions.filter((chapter) => chapter.offset <= current + page * 0.35).at(-1)?.stage ??
      null;
    if (activeStage !== reportedStage) {
      reportedStage = activeStage;
      o.onStageChange?.(activeStage);
    }

    const inView =
      o.previous && current < min + page * 0.5
        ? "previous"
        : o.next && current > max - page * 0.5
          ? "next"
          : null;
    if (inView !== boundaryInView) {
      boundaryInView = inView;
      o.onBoundaryInView(inView);
    }
    boundaryProgress = advanceBoundary(boundaryProgress, {
      atPrevious: Boolean(o.previous) && target <= min + 1 && current <= min + page * 0.12,
      atNext: Boolean(o.next) && target >= max - 1 && current >= max - page * 0.12,
      push:
        !menuOpen() &&
        !document.querySelector("[data-reel-dialog][open]") &&
        performance.now() - lastPush < 140
          ? pushDir
          : 0,
      dt,
    });
    if (o.nextBar)
      o.nextBar.style.transform = `scaleX(${boundaryProgress.direction === "next" ? boundaryProgress.progress : 0})`;
    if (o.previousBar)
      o.previousBar.style.transform = `scaleX(${boundaryProgress.direction === "previous" ? boundaryProgress.progress : 0})`;
    if (boundaryProgress.progress >= 1 && boundaryProgress.direction && !carried) {
      carried = true;
      lockUntil = performance.now() + 1200;
      o.onCarry(boundaryProgress.direction);
    }

    // Reveal the opening hierarchy on arrival, and story cards as they enter.
    if (reduce || now >= textReadyAt) {
      o.intro.dataset.in = "";
      for (const card of o.cards) {
        if (card.dataset.in !== undefined) continue;
        const r = card.getBoundingClientRect();
        // Stacked on a phone, a card starts its entrance just before it scrolls
        // in, so a normal scroll never shows an empty screen waiting for it.
        if ((vertical ? r.top : r.left) < page * (vertical ? 1.05 : 0.86)) card.dataset.in = "";
      }
    }

    const gl = glh?.gl;
    if (gl && glh) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(glh.u.u_res!, innerWidth, innerHeight);
      gl.uniform1f(glh.u.u_vertical!, vertical ? 1 : 0);
      gl.uniform1f(glh.u.u_speed!, cleanEvidence ? 0 : speed);
      gl.uniform1f(glh.u.u_bend!, cleanEvidence ? 0 : 2 * speed * speed * page * sign * 0.9);
      gl.uniform1f(glh.u.u_pad!, (vertical || o.steadyEvidence ? 0 : speed * page * 0.6) + 2);
      gl.uniform1f(glh.u.u_pr!, PR);
      gl.uniform3f(glh.u.u_hl!, hl[0], hl[1], hl[2]);
    }

    if (landing && first) {
      if (landing.t >= 0) {
        // The first draw is already up, so the picture held over the page can go.
        if (landing.t === 0) o.onLanded?.();
        landing.t += dt / LANDING_SECONDS;
      } else if (first.tex) landing.t = 0;
      if (landing.t > 0.4 && textReadyAt === Infinity) {
        textReadyAt = now;
        delete html.dataset.reelLanding;
      }
      if (landing.t >= 1 || (landing.t < 0 && now - landing.since > 5000)) {
        if (landing.t < 0) o.onLanded?.();
        textReadyAt = Math.min(textReadyAt, now);
        delete html.dataset.reelLanding;
        landing = null;
      }
    }
    // While it settles, the opening frame lies over everything else.
    for (const f of landing && first ? [...frames.slice(1), first] : frames) {
      if (f.loaded) f.ready = Math.min(1, f.ready + dt);
      const r = f.el.getBoundingClientRect();
      const inView = vertical
        ? r.bottom > 0 && r.top < innerHeight
        : r.right > 0 && r.left < innerWidth;
      const videos = f.composite?.videos;
      if (!inView) {
        f.t = 0;
        videos?.forEach((v) => {
          if (!v.paused) v.pause();
        });
        continue;
      }
      f.t += dt;
      if (videos && f.loaded) {
        if (!reduce)
          videos.forEach((v) => {
            if (v.paused) void v.play().catch(() => {});
          });
        if (f.composite?.draw?.()) upload(f);
      }
      if (!gl || !glh || !f.tex) continue;
      gl.bindTexture(gl.TEXTURE_2D, f.tex);
      const par = vertical
        ? fit(r.top, -r.height, innerHeight, -0.5, 0.5)
        : fit(r.left, -r.width, innerWidth, -0.5, 0.5);
      const settling = landing !== null && f === first;
      const e = settling ? easeLanding(Math.max(0, landing!.t)) : 1;
      const whole = settling
        ? fitFrame(r.width / Math.max(1, r.height), innerWidth, innerHeight)
        : null;
      const mix = (from: number, to: number) => from + (to - from) * e;
      const x = mix(0, r.left);
      const y = mix(0, r.top);
      const w = mix(innerWidth, r.width);
      const h = mix(innerHeight, r.height);
      gl.uniform4f(glh.u.u_rect!, x, y, w, h);
      if (whole)
        gl.uniform4f(
          glh.u.u_content!,
          mix(whole.x, r.left) - x,
          mix(whole.y, r.top) - y,
          mix(whole.w, r.width),
          mix(whole.h, r.height),
        );
      else gl.uniform4f(glh.u.u_content!, 0, 0, w, h);
      gl.uniform1f(glh.u.u_active!, reduce || settling || o.steadyEvidence ? 1 : expoOut(f.t));
      gl.uniform1f(glh.u.u_parallax!, cleanEvidence ? 0 : par * e);
      gl.uniform1f(glh.u.u_radius!, (f.full ? 0 : vertical ? 14 : 20) * e);
      gl.uniform1f(glh.u.u_ready!, settling ? 1 : f.ready);
      if (settling) f.t = f.ready = 1;
      gl.drawArrays(gl.TRIANGLES, 0, glh.count);
    }
  };
  raf = requestAnimationFrame(frame);

  return {
    scrollTo: (el) =>
      to(
        offsetOf(el) -
          (vertical ? 120 : o.steadyEvidence ? innerWidth * 0.12 : Math.max(0, (innerWidth - el.offsetWidth) / 2)),
      ),
    destroy: () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      cleanups.forEach((fn) => fn());
      for (const f of frames) {
        f.composite?.videos?.forEach((v) => {
          v.pause();
          v.removeAttribute("src");
          v.load();
        });
        if (f.tex && glh) glh.gl.deleteTexture(f.tex);
      }
      glh?.release();
      o.root.style.removeProperty("--reel-text-opacity");
      o.intro.style.removeProperty("opacity");
      delete o.intro.dataset.in;
      for (const card of o.cards) delete card.dataset.in;
      delete html.dataset.reel;
      delete html.dataset.reelLanding;
    },
  };
}
