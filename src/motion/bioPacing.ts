/**
 * How much scroll each beat of the bio gets.
 *
 * Five beats, one idea each: the name, then draw, build and light, then the
 * way in. Every beat gets a planned length, in screens, so nothing drags:
 * the name reads in just under a screen, each step of the making gets most
 * of one (the change in the first half, a hold to look at it in the second),
 * and the way in the rest.
 *
 * BioStory turns its passages on this progress and RenderPasses places the
 * making on it, so the two can never drift apart.
 */

/** Screens of scroll into the pinned story… */
const SCREENS = [0, 0.9, 1.75, 2.6, 3.45, 4.2] as const;
/** …and the story progress reached at each: where each beat starts and ends. */
export const BEATS = [0, 0.2, 0.4, 0.6, 0.8, 1] as const;
const PROGRESS = BEATS;

/** The story's height in viewport heights: its scroll plus the pinned screen. */
export const STORY_SCREENS = SCREENS[SCREENS.length - 1]! + 1;

function bend(x: number, from: readonly number[], to: readonly number[]) {
  const last = from.length - 1;
  let i = 1;
  while (i < last && x > from[i]!) i++;
  const a = from[i - 1]!,
    b = from[i]!;
  return to[i - 1]! + ((x - a) / (b - a)) * (to[i]! - to[i - 1]!);
}

/** Where the visitor is in the story, 0 to 1 while it is pinned (beyond either end outside it). */
export function storyProgress(story: HTMLElement) {
  return bend(-story.getBoundingClientRect().top / window.innerHeight, SCREENS, PROGRESS);
}

/** The page offset at which the story reads a given progress. */
export function scrollForProgress(story: HTMLElement, progress: number) {
  const top = story.getBoundingClientRect().top + window.scrollY;
  return top + bend(progress, PROGRESS, SCREENS) * window.innerHeight;
}
