"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { emitSoundEvent } from "@/sound/soundEvents";
import { bioRestScroll, subscribeRiftRect, UPRIVER_RIFT_FROM } from "@/webgl/riftChannel";

import { createBioHandoff, type HandoffWord, type TitleSignature } from "./bioHandoff";
import { BEATS, storyProgress } from "./bioPacing";

/** Where in the story each passage takes over, in story progress (see bioPacing). */
const TURNS = BEATS.slice(1, -1);
/** The last beat invites the visitor in: the rift shows its press-and-hold cue. */
const INVITE = BEATS.length - 2;
/** Slack, as a share of the viewport, in deciding that the sticky stage has unpinned. */
const PINNED = 0.02;
/**
 * Slack in pixels in deciding that it has pinned: only a rounding error. The
 * dust aims at where the words stand when it sets off, so a title that formed
 * with the stage still a few pixels short landed beside its own words.
 */
const PINNED_PX = 1;
/**
 * A jump (a chapter-rail glide, a link, a fling) moves the page faster than
 * the camera's spring follows it, in viewports per second. A title shown at
 * once would print over another part of the world (the river, say) before
 * the camera got back, so the old title leaves at once and the new one waits
 * until the scroll has settled and the camera is at rest at the mountain:
 * the scene publishes the rift's rect only then (riftChannel).
 */
const JUMP_SPEED = 2.5;
/** How long the scroll must be still before a deferred title may arrive. */
const SETTLE_MS = 400;
/**
 * A safety net only: the camera's way back from the river can take several
 * seconds, and the title waits for it, but never forever.
 */
const CAMERA_BACKSTOP_MS = 12000;
/** The rift counts as still once it has moved less than this per frame… */
const STEADY_PX = 1.5;
/** …for this long. */
const STEADY_MS = 250;

type Passage = {
  element: HTMLElement;
  words: HandoffWord[];
};

/**
 * One owner for the bio's motion. Native scroll chooses the passage and moves
 * the reading light; time plays each hand-off, so a quick flick never leaves
 * lines half-way. The outgoing title disappears before the next arrival starts.
 *
 * Leaving, the title crumbles into the water. Arriving, it streams out of
 * the rift. Scrolling back up rewinds, and the dust takes the rift's other
 * lane. The story's beat is written on it as data-beat for the CSS.
 *
 * Between the three steps of "How I made this" only the words that change
 * are printed anew; the words the lines share slide to their new places, so
 * the line reads as one sentence with a changing verb.
 */
export function BioStory() {
  useEffect(() => {
    const story = document.querySelector<HTMLElement>("[data-bio-story]");
    if (!story) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    let disposed = false;

    void document.fonts.ready.then(() => {
      if (disposed) return;
      media.add("(prefers-reduced-motion: no-preference) and (min-height: 520px)", () => {
        story.dataset.motion = "ready";
        const handoff = createBioHandoff();
        const clock = () => performance.now() / 1000;
        let trigger: ScrollTrigger | null = null;
        // Only a scroll that is still happening draws the dust out; it fades within a few frames.
        let scrollSpeed = 0;
        let scrolledAt = 0;
        const tick = () => {
          const fresh = performance.now() - scrolledAt < 120;
          scrollSpeed = fresh ? Math.abs(trigger?.getVelocity() ?? 0) : scrollSpeed * 0.8;
          handoff.setScrollSpeed(scrollSpeed);
          handoff.tick(clock());
        };
        gsap.ticker.add(tick);

        const passages: Passage[] = [
          ...story.querySelectorAll<HTMLElement>("[data-bio-passage]"),
        ].map((element) => ({
          element,
          words: [...element.querySelectorAll<HTMLElement>("[data-title-word]")].map((word) => ({
            element: word,
            signature: word.dataset.signature as TitleSignature | undefined,
          })),
        }));
        passages.forEach((passage) => {
          for (const { element } of passage.words) {
            element.dataset.dust = "in";
            element.style.setProperty("--dust", "0");
          }
        });

        /** Without the rift on screen the words still fill and crumble, in place. */
        const fillInPlace = (passage: Passage, mode: "in" | "out", delay: number) => {
          passage.words.forEach(({ element }, i) => {
            element.dataset.dust = mode;
            const order = mode === "in" ? i : passage.words.length - 1 - i;
            gsap.fromTo(
              element,
              { "--dust": mode === "in" ? 0 : 1 },
              {
                "--dust": mode === "in" ? 1 : 0,
                duration: mode === "in" ? 0.7 : 0.3,
                delay: delay + order * 0.05,
                ease: mode === "in" ? "power2.out" : "power2.in",
                onComplete: () => {
                  if (mode === "in") delete element.dataset.dust;
                },
              },
            );
          });
        };

        const leave = (passage: Passage, direction: 1 | -1, onGone: () => void) => {
          delete passage.element.dataset.keep;
          handoff.cancel(passage);
          gsap.killTweensOf(passage.words.map((word) => word.element));
          const hide = () => {
            if (passage.element.dataset.keep === undefined) {
              delete passage.element.dataset.on;
              onGone();
            }
          };
          const flew = handoff.crumble(passage, passage.words, {
            start: clock(),
            direction,
            onDone: hide,
          });
          if (!flew) {
            fillInPlace(passage, "out", 0);
            gsap.delayedCall(0.9, hide);
          }
        };

        const arrive = (passage: Passage, direction: 1 | -1, delay: number) => {
          passage.element.dataset.keep = "";
          handoff.cancel(passage);
          gsap.killTweensOf(passage.words.map((word) => word.element));
          gsap.delayedCall(delay, () => {
            if (passage.element.dataset.keep !== undefined) passage.element.dataset.on = "";
            emitSoundEvent("statement:read");
          });
          const flew = handoff.form(passage, passage.words, { start: clock() + delay, direction });
          if (!flew) fillInPlace(passage, "in", delay);
        };

        const isStep = (passage?: Passage) => passage?.element.dataset.step !== undefined;
        const bare = (element: HTMLElement) => (element.textContent ?? "").trim();
        /** One step's line becomes the next: shared words slide, the rest print in. */
        const swap = (from: Passage, to: Passage) => {
          handoff.cancel(from);
          handoff.cancel(to);
          const words = [...from.words, ...to.words].map((word) => word.element);
          gsap.killTweensOf(words);
          const before = from.words.map(({ element }) => element.getBoundingClientRect());
          delete from.element.dataset.on;
          delete from.element.dataset.keep;
          for (const { element } of from.words) {
            element.dataset.dust = "in";
            element.style.setProperty("--dust", "0");
            gsap.set(element, { x: 0 });
          }
          to.element.dataset.keep = "";
          to.element.dataset.on = "";
          let printed = 0;
          to.words.forEach(({ element }, i) => {
            const old = from.words[i];
            if (old && bare(old.element) === bare(element)) {
              delete element.dataset.dust;
              element.style.setProperty("--dust", "1");
              const dx = before[i]!.left - element.getBoundingClientRect().left;
              gsap.fromTo(element, { x: dx }, { x: 0, duration: 0.7, ease: "expo.out" });
            } else {
              element.dataset.dust = "print";
              gsap.fromTo(
                element,
                { "--dust": 0 },
                {
                  "--dust": 1,
                  duration: 0.6,
                  delay: 0.12 + printed++ * 0.08,
                  ease: "power2.out",
                  onComplete: () => {
                    delete element.dataset.dust;
                  },
                },
              );
            }
          });
          emitSoundEvent("statement:read");
        };

        let active = -1;
        let displayed: Passage | undefined;
        let leaving = false;
        let latestDirection: 1 | -1 = 1;
        const show = (next: number, direction: 1 | -1) => {
          if (next === active) return;
          active = next;
          latestDirection = direction;
          if (leaving) return;
          const enterLatest = () => {
            leaving = false;
            displayed = passages[active];
            if (displayed) arrive(displayed, latestDirection, 0.05);
          };
          const incoming = passages[active];
          if (displayed && incoming && isStep(displayed) && isStep(incoming)) {
            swap(displayed, incoming);
            displayed = incoming;
          } else if (displayed) {
            leaving = true;
            leave(displayed, direction, enterLatest);
          } else enterLatest();
        };

        let speed = 0;
        let lastY = window.scrollY;
        let lastAt = performance.now();
        let settleTimer = 0;
        let jumpingUntil = 0;
        let backstopTimer = 0;
        let waiting = false;
        // At rest means the rift has stopped sliding across the screen, too:
        // the camera's spring still drifts the last stretch after it arrives.
        let riftX = Number.NaN;
        let steadySince = 0;
        let steadyTimer = 0;
        let lastDirection: 1 | -1 = 1;
        const arriveIfReady = () => {
          if (!waiting || performance.now() < jumpingUntil) return;
          const sceneLive = document.documentElement.hasAttribute("data-scene-active");
          // Before the camera's rest (the name's first moments) the rift is never
          // published, so there the settled scroll is enough. Upriver it is
          // published only for the last beat, and the camera follows the scroll
          // on a short spring of its own: before that beat, nothing to wait for.
          const about = story.closest("section") ?? story;
          const riftExpected = story.closest("[data-upriver]")
            ? storyProgress(story) >= UPRIVER_RIFT_FROM
            : window.scrollY >= bioRestScroll(about, window.innerHeight) - 2;
          // The rect is published only when it changes, so stillness is read from the clock.
          const still = !Number.isNaN(riftX) && performance.now() - steadySince >= STEADY_MS;
          if (sceneLive && riftExpected && !still) return;
          waiting = false;
          window.clearTimeout(backstopTimer);
          sync(lastDirection, true);
        };
        const unsubscribeRift = subscribeRiftRect((rect) => {
          const now = performance.now();
          if (!rect) {
            riftX = Number.NaN;
            return;
          }
          if (!(Math.abs(rect.x - riftX) < STEADY_PX)) steadySince = now;
          riftX = rect.x;
          if (waiting) {
            window.clearTimeout(steadyTimer);
            steadyTimer = window.setTimeout(arriveIfReady, STEADY_MS + 20);
          }
        });
        const sync = (direction: 1 | -1, settled = false) => {
          const box = story.getBoundingClientRect();
          const viewport = window.innerHeight;
          const progress = storyProgress(story);
          // Only while the stage is pinned: a title that formed before it pinned
          // would ride up the page with the scroll, and one leaving after it
          // unpinned would be carried off before it had crumbled.
          const inScene = box.top <= PINNED_PX && box.bottom >= viewport * (1 - PINNED);
          const turn = TURNS.findIndex((at) => progress < at);
          const index = !inScene ? -1 : turn === -1 ? TURNS.length : turn;
          if (index >= 0) story.dataset.beat = String(index);
          else delete story.dataset.beat;
          window.clearTimeout(settleTimer);
          const now = performance.now();
          // A glide's slow tail still belongs to the jump: keep waiting until it settles.
          if (speed > JUMP_SPEED * viewport) jumpingUntil = now + SETTLE_MS;
          if (!settled && index >= 0 && (waiting || (index !== active && now < jumpingUntil))) {
            document.documentElement.removeAttribute("data-rift-invite");
            show(-1, direction);
            lastDirection = direction;
            if (!waiting) {
              waiting = true;
              window.clearTimeout(backstopTimer);
              backstopTimer = window.setTimeout(() => {
                waiting = false;
                sync(lastDirection, true);
              }, CAMERA_BACKSTOP_MS);
            }
            settleTimer = window.setTimeout(arriveIfReady, SETTLE_MS);
            return;
          }
          waiting = false;
          window.clearTimeout(backstopTimer);
          document.documentElement.toggleAttribute("data-rift-invite", index === INVITE);
          show(index, direction);
        };
        trigger = ScrollTrigger.create({
          trigger: story,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const now = performance.now();
            // Pixels per second over this step, eased so one long frame is not a jump.
            const step = Math.abs(window.scrollY - lastY) / Math.max(1, now - lastAt);
            speed = speed * 0.5 + step * 1000 * 0.5;
            lastY = window.scrollY;
            lastAt = now;
            scrolledAt = now;
            sync(self.direction < 0 ? -1 : 1);
          },
          onRefresh: () => sync(1),
        });
        sync(1);

        return () => {
          window.clearTimeout(settleTimer);
          window.clearTimeout(backstopTimer);
          window.clearTimeout(steadyTimer);
          unsubscribeRift();
          trigger?.kill();
          gsap.ticker.remove(tick);
          handoff.destroy();
          passages.forEach((passage) => {
            gsap.killTweensOf(passage.words.map((word) => word.element));
            delete passage.element.dataset.on;
            delete passage.element.dataset.keep;
            for (const { element } of passage.words) {
              delete element.dataset.dust;
              delete element.dataset.flash;
              element.style.removeProperty("--dust");
            }
          });
          delete story.dataset.beat;
          document.documentElement.removeAttribute("data-rift-invite");
          delete story.dataset.motion;
        };
      });
    });
    return () => {
      disposed = true;
      media.revert();
    };
  }, []);
  return null;
}
