/**
 * The rift's link between the scene and the page.
 *
 * Beside the bio a mountain stands in the water, split open, and through the
 * split is another world. The scene draws it and flies the camera through;
 * the page lays a real button over the opening, shows "Hold to move to the
 * next world" once the visitor is on it, measures the hold, and takes over
 * at the end with /my-world.
 *
 * Scene → page: where the opening is on screen, and the two moments of the
 * crossing the page acts on (the camera leaving, the handoff).
 * Page → scene: whether the visitor is on it, how far they have held, and
 * the moment the hold completes.
 */
export type RiftRect = Readonly<{ x: number; y: number; width: number; height: number }>;

let rect: RiftRect | null = null;
const rectListeners = new Set<(rect: RiftRect | null) => void>();

const moved = (from: RiftRect | null, to: RiftRect | null) =>
  (from === null) !== (to === null) ||
  (from !== null &&
    to !== null &&
    (Math.abs(from.x - to.x) > 0.5 ||
      Math.abs(from.y - to.y) > 0.5 ||
      Math.abs(from.width - to.width) > 0.5 ||
      Math.abs(from.height - to.height) > 0.5));

/** The opening on screen while it can be used, in CSS pixels, or null. */
export function publishRiftRect(next: RiftRect | null) {
  if (!moved(rect, next)) return;
  rect = next;
  rectListeners.forEach((listener) => listener(rect));
}

let seen: RiftRect | null = null;
const seenListeners = new Set<(rect: RiftRect | null) => void>();

/**
 * The opening on screen whenever it stands there, moving or not, or null:
 * the page keeps its cue in it the whole time, though it can only be held
 * once the camera is at rest (publishRiftRect).
 */
export function publishRiftSeen(next: RiftRect | null) {
  if (!moved(seen, next)) return;
  seen = next;
  seenListeners.forEach((listener) => listener(seen));
}

export function subscribeRiftSeen(listener: (rect: RiftRect | null) => void) {
  seenListeners.add(listener);
  listener(seen);
  return () => {
    seenListeners.delete(listener);
  };
}

/**
 * On the upriver About the rift can be crossed only from here on, in story
 * progress (bioPacing): the scene publishes its rect from this point, and
 * before it there is none to wait for.
 */
export const UPRIVER_RIFT_FROM = 0.82;

export function subscribeRiftRect(listener: (rect: RiftRect | null) => void) {
  rectListeners.add(listener);
  listener(rect);
  return () => {
    rectListeners.delete(listener);
  };
}

let engaged = false;
let hold = 0;
let crossRequested = false;
let breath = 0;

/** The visitor is on the opening: hovering it, focused on it, or tapped it. */
export function setRiftEngaged(next: boolean) {
  engaged = next;
}

/** How far the visitor has held, 0 to 1. */
export function setRiftHold(next: number) {
  hold = Math.min(1, Math.max(0, next));
}

/** The hold is complete: the camera goes through. */
export function requestRiftCrossing() {
  crossRequested = true;
}

/**
 * The bio's dust going into or out of the rift: the plume and the light it
 * sheds swell for a moment, then settle. Amounts add up until the scene reads them.
 */
export function breatheRift(amount: number) {
  breath = Math.min(1.5, breath + Math.max(0, amount));
}

export function readRiftInput() {
  const request = crossRequested;
  const breathed = breath;
  crossRequested = false;
  breath = 0;
  return { engaged, hold, cross: request, breath: breathed };
}

/**
 * The crossing's moments the page acts on:
 *   leave    the camera has committed to the opening; the page's own text
 *            stays behind
 *   handoff  the world beyond fills the screen; the page takes over
 */
export type RiftMoment = "leave" | "handoff";

const momentListeners = new Set<(moment: RiftMoment) => void>();

export function announceRiftMoment(moment: RiftMoment) {
  momentListeners.forEach((listener) => listener(moment));
}

export function subscribeRiftMoments(listener: (moment: RiftMoment) => void) {
  momentListeners.add(listener);
  return () => {
    momentListeners.delete(listener);
  };
}

/**
 * Where the rift's plume dissolves into specks near the peak, on screen,
 * whenever it is there at all, with how present it is and how much is
 * flowing. The bio's dust leaves from there for the words, and goes back.
 */
export type RiftAnchor = Readonly<{
  x: number;
  y: number;
  width: number;
  height: number;
  presence: number;
  /** Where the plume dissolves near the peak, on screen: each grain leaves from one. */
  path?: readonly Readonly<{ x: number; y: number }>[];
  /** How much is flowing: 0 at rest, up to 2 fully held. More grains break away. */
  energy?: number;
}>;

let anchor: RiftAnchor | null = null;

export function publishRiftAnchor(next: RiftAnchor | null) {
  anchor = next;
}

export function getRiftAnchor() {
  return anchor;
}

/**
 * How long the camera stays at the bio once the sentence is centred, in
 * viewport heights of scroll, before it sets off for Contact. The sentence
 * crumbles back into the rift over this stretch.
 */
export const BIO_DWELL = 0.55;

/**
 * How far into the story the camera lands, in viewport heights: the name
 * forms while the mountain is still sliding in, and the camera settles under
 * it. A portrait screen's turn crosses open water, so there the name comes
 * sooner and fills it.
 */
const LANDING_LAG = { wide: 0.35, portrait: 0.7 } as const;

/**
 * The camera and #about navigation arrive a little way into the bio story.
 * Use its normal-flow box: a sticky heading moves relative to the document
 * during a visit. The heading measurement remains for older compositions.
 */
export function bioRestScroll(about: HTMLElement, viewport: number) {
  const story = about.querySelector<HTMLElement>("[data-bio-story]");
  if (story) {
    const lag = window.innerWidth / viewport < 1.2 ? LANDING_LAG.portrait : LANDING_LAG.wide;
    return story.getBoundingClientRect().top + window.scrollY + lag * viewport;
  }
  const thesis = about.querySelector<HTMLElement>("h2") ?? about;
  const top = thesis.getBoundingClientRect().top + window.scrollY;
  return top + thesis.offsetHeight / 2 - viewport / 2;
}

/** Keep the mountain beside all three passages, including the static fallback. */
export function bioLeaveScroll(about: HTMLElement, viewport: number) {
  const story = about.querySelector<HTMLElement>("[data-bio-story]");
  if (!story) return bioRestScroll(about, viewport) + BIO_DWELL * viewport;
  return bioRestScroll(about, viewport) + Math.max(0, story.offsetHeight - viewport);
}
