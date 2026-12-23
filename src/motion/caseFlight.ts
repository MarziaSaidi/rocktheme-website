/**
 * The flight from the Work page into a case study.
 *
 * The camera goes into the pavilion's screen while the film gives way to the
 * study's own opening frame. That picture then stays over the page through the
 * route change, and the reel shrinks the real frame out of it into its place.
 *
 * Both sides fit the frame to the viewport the same way (fitFrame), so the
 * picture on the screen, the one held here and the reel's first draw agree.
 */

import type { CaseStudyColors } from "@/content/projects";
import type { FrameSpec } from "@/components/work/reel/reelItems";
import { startPavilionFlight } from "@/webgl/pavilionChannel";

/** What the reel opens on, enough to draw it before the study is loaded. */
export type CaseOpening = Readonly<{
  spec: FrameSpec;
  aspect: number;
  mobile?: FrameSpec;
  mobileAspect: number;
  colors: CaseStudyColors;
}>;

/** The reel stacks below this width. */
const STACKED = 1000;
/** The scene stopped drawing: open the study anyway. */
const SCENE_LIMIT_MS = 4000;
/** The study never took the picture over: let the page go. */
const STRANDED_MS = 9000;
const FURNITURE = "header, [data-entry-project], [data-entry-secondary], [data-frame-sound]";

type Flight = {
  href: string;
  layer: HTMLCanvasElement | null;
  faded: Animation[];
  timer: number;
};

let flight: Flight | null = null;

/** The frame's rest shape, centred and as large as the viewport allows. */
export function fitFrame(aspect: number, width: number, height: number) {
  const w = Math.min(width, height * aspect);
  const h = w / aspect;
  return { x: (width - w) / 2, y: (height - h) / 2, w, h };
}

const composites = new Map<FrameSpec, Promise<HTMLCanvasElement | null>>();

function composite(opening: CaseOpening) {
  const stacked = window.innerWidth < STACKED;
  const spec = stacked && opening.mobile ? opening.mobile : opening.spec;
  const aspect = stacked ? opening.mobileAspect : opening.aspect;
  let picture = composites.get(spec);
  if (!picture) {
    const font = getComputedStyle(document.body).getPropertyValue("--font-frama") || "sans-serif";
    picture = import("@/components/work/reel/reelEngine")
      .then(({ compose }) => compose(spec, aspect, opening.colors, font))
      .then(
        (made) => made.canvas,
        () => {
          composites.delete(spec);
          return null;
        },
      );
    composites.set(spec, picture);
  }
  return { picture, aspect, stacked };
}

/** Loads the opening's images ahead of a click. */
export function prepareCaseFlight(opening: CaseOpening) {
  void composite(opening).picture;
}

/** The opening frame as it stands when it fills the whole viewport. */
async function fullPicture(opening: CaseOpening): Promise<HTMLCanvasElement> {
  const { picture, aspect, stacked } = composite(opening);
  const width = window.innerWidth;
  const height = window.innerHeight;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const source = await picture;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.scale(scale, scale);
  ctx.fillStyle = opening.colors.plate;
  ctx.fillRect(0, 0, width, height);
  if (source) {
    const frame = fitFrame(aspect, width, height);
    // The reel's textures are 10% larger than the frame (its drift): sideways, or both ways stacked.
    const w = frame.w * 1.1;
    const h = frame.h * (stacked ? 1.1 : 1);
    ctx.drawImage(source, (width - w) / 2, (height - h) / 2, w, h);
  }
  return canvas;
}

/** Whether a flight can run here; otherwise the link opens the study as usual. */
function canFly() {
  const { dataset } = document.documentElement;
  return (
    dataset.pavilionReady !== undefined &&
    dataset.sceneFallback === undefined &&
    !document.hidden &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Returns false when there is nothing to fly through and the link should just open. */
export function launchCaseFlight(
  opening: CaseOpening,
  href: string,
  navigate: () => void,
): boolean {
  if (flight) return true;
  if (!canFly()) return false;
  const current: Flight = { href, layer: null, faded: [], timer: 0 };
  flight = current;
  document.documentElement.dataset.caseFlight = "";
  current.faded = [...document.querySelectorAll<HTMLElement>(FURNITURE)].map((el) =>
    el.animate([{ opacity: 0 }], { duration: 320, easing: "ease-out", fill: "forwards" }),
  );
  current.timer = window.setTimeout(landCaseFlight, STRANDED_MS);

  let left = false;
  const leave = (picture: HTMLCanvasElement | null) => {
    if (left) return;
    left = true;
    window.clearTimeout(limit);
    if (flight !== current) return;
    const layer = picture ?? document.createElement("canvas");
    layer.setAttribute("aria-hidden", "true");
    Object.assign(layer.style, {
      position: "fixed",
      inset: "0",
      width: "100%",
      height: "100%",
      objectFit: "cover",
      background: opening.colors.plate,
      zIndex: "90",
    });
    document.body.append(layer);
    current.layer = layer;
    navigate();
  };
  const limit = window.setTimeout(() => leave(null), SCENE_LIMIT_MS);
  startPavilionFlight({
    tint: opening.colors.highlight,
    picture: fullPicture(opening),
    onEnd: leave,
  });
  return true;
}

/** The visitor left the Work page before the camera arrived: the study must not open after them. */
export function cancelCaseFlight() {
  if (flight && !flight.layer) landCaseFlight();
}

/** Whether the study at this address is being arrived at by a flight. */
export function isCaseFlight(href: string) {
  return flight?.href === href;
}

/** The study is drawing the same picture itself: hand it over and bring the frame back. */
export function landCaseFlight() {
  if (!flight) return;
  const { layer, faded, timer } = flight;
  flight = null;
  window.clearTimeout(timer);
  layer?.remove();
  startPavilionFlight(null);
  delete document.documentElement.dataset.caseFlight;
  for (const out of faded) {
    const el = (out.effect as KeyframeEffect | null)?.target;
    out.cancel();
    if (el?.isConnected)
      el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, {}], {
        duration: 900,
        easing: "ease-out",
      });
  }
}
