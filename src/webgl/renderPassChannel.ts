/**
 * The bio's render passes: the link between the page and the scene.
 *
 * While "First, I draw it / Then I build it / Then I light it" is told, the
 * mountain is shown the way it was made, in place: a pen draws it down from
 * the peak, it is printed as a hologram from the water up, then moonlight
 * sweeps across from the moon's side and it is real again. One point of
 * light, the maker's, carries all of it and finally goes into the rift.
 *
 * Page → scene: how far through the making it is, and whether to start
 * preparing the passes. Scene → page: whether the passes are ready.
 */

/**
 * `made` is how far through the making, 0 to 4: 0 to 1 the pen draws, 1 to
 * 2 the hologram is printed, 2 to 3 the light sweeps, 3 to 4 the maker's
 * light goes into the rift. 0 and 4 are both the plain lit world.
 * `shot` is the story's progress for the camera (see bioShot), null when
 * the story is not running.
 */
export type PassView = Readonly<{ made: number; shot: number | null }>;

const LIT: PassView = { made: 0, shot: null };
let view: PassView = LIT;
let prepare = false;

export function setPassView(next: PassView | null) {
  view = next ?? LIT;
}

/** The bio is near: build the passes a little each frame so the first reveal never stalls. */
export function preparePasses(next: boolean) {
  prepare = next;
}

export function readPassInput() {
  return { view, prepare };
}

export const isLit = (pass: PassView) => pass.made <= 0 || pass.made >= 4;

export type PassInfo = Readonly<{
  /** The passes are built and can be drawn. */
  ready: boolean;
}>;

let info: PassInfo | null = null;

export function publishPassInfo(next: PassInfo) {
  info = next;
}

/** Null until the scene has started (or when there is no WebGL at all). */
export function readPassInfo() {
  return info;
}
