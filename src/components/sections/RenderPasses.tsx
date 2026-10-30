"use client";

import { useEffect } from "react";

import { emitSoundEvent } from "@/sound/soundEvents";
import { BEATS, storyProgress } from "@/motion/bioPacing";
import { preparePasses, readPassInfo, setPassView } from "@/webgl/renderPassChannel";

/**
 * "First, I draw it. Then I build it. Then I light it. Now it's real. Step
 * inside." played on the mountain itself.
 *
 * Each beat changes one thing, in the first half of its scroll, and then
 * holds so it can be looked at: the pen draws the rock down from the peak,
 * it is printed as a hologram from the water up, moonlight sweeps across
 * and it is real again, and the maker's light goes into the rift. Scroll
 * drives it both ways, eased so a flick never jumps. Nothing here is a
 * control; the page only tells the scene how far through it is, and the
 * camera where in the story it stands.
 */

/** Of each beat's scroll, the stretch in which its change happens. */
const CHANGE = [0.06, 0.58] as const;
/** The beats of the making: draw, build, light, inside (see bioPacing). */
const FIRST_STEP = 1;
const STEPS = 4;
const VOICES = [
  "statement:draw",
  "statement:build",
  "statement:light",
  "statement:inside",
] as const;
/** How quickly the making follows the scroll, per second. */
const FOLLOW = 7;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** How far through the making, 0 to 4, at a point of the story. */
function madeAt(progress: number) {
  let made = 0;
  for (let step = 0; step < STEPS; step++) {
    const from = BEATS[FIRST_STEP + step]!;
    const to = BEATS[FIRST_STEP + step + 1]!;
    made += smooth(CHANGE[0], CHANGE[1], (progress - from) / (to - from));
  }
  return made;
}

export function RenderPasses() {
  useEffect(() => {
    const story = document.querySelector<HTMLElement>("[data-bio-story]");
    if (!story) return;

    let raf = 0;
    let last = 0;
    let made = 0;
    let shot: number | null = null;
    let step = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const motion = story.dataset.motion === "ready";
      const p = motion ? storyProgress(story) : -1;
      preparePasses(motion && p > -1.2 && p < 1.2);
      // No WebGL, or the passes are not ready yet: the beats read as plain text.
      const usable = motion && Boolean(readPassInfo()?.ready);
      const target = usable ? madeAt(p) : 0;
      made += (target - made) * (1 - Math.exp(-dt * FOLLOW));
      if (Math.abs(target - made) < 1e-3) made = target;
      // The camera follows the story as smoothly as the making does.
      const near = motion && p > -0.4 && p < 1.6;
      shot = near ? (shot ?? p) + (p - (shot ?? p)) * (1 - Math.exp(-dt * FOLLOW)) : null;
      setPassView(made > 0 || shot !== null ? { made, shot } : null);

      const next = Math.ceil(target - 0.02);
      if (next !== step) {
        // Only going forward: each step announces itself as it starts.
        if (next > step && next >= 1 && next <= STEPS) emitSoundEvent(VOICES[next - 1]!);
        step = next;
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      setPassView(null);
      preparePasses(false);
    };
  }, []);

  return null;
}
