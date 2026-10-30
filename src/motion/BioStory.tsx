"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { emitSoundEvent } from "@/sound/soundEvents";

import { createBioHandoff, type HandoffWord, type TitleSignature } from "./bioHandoff";
import { BEATS, storyProgress } from "./bioPacing";

/** Where in the story each passage takes over, in story progress (see bioPacing). */
const TURNS = BEATS.slice(1, -1);
/** The last beat invites the visitor in: the rift shows its press-and-hold cue. */
const INVITE = BEATS.length - 2;
/** Slack, as a share of the viewport, in deciding that the sticky stage is pinned. */
const PINNED = 0.02;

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

        const sync = (direction: 1 | -1) => {
          const box = story.getBoundingClientRect();
          const viewport = window.innerHeight;
          const progress = storyProgress(story);
          // Only while the stage is pinned: a title that formed before it pinned
          // would ride up the page with the scroll, and one leaving after it
          // unpinned would be carried off before it had crumbled.
          const inScene = box.top <= viewport * PINNED && box.bottom >= viewport * (1 - PINNED);
          const turn = TURNS.findIndex((at) => progress < at);
          const index = !inScene ? -1 : turn === -1 ? TURNS.length : turn;
          if (index >= 0) story.dataset.beat = String(index);
          else delete story.dataset.beat;
          document.documentElement.toggleAttribute("data-rift-invite", index === INVITE);
          show(index, direction);
        };
        trigger = ScrollTrigger.create({
          trigger: story,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            scrolledAt = performance.now();
            sync(self.direction < 0 ? -1 : 1);
          },
          onRefresh: () => sync(1),
        });
        sync(1);

        return () => {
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
