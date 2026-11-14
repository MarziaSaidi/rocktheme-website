"use client";

import { useEffect, useState } from "react";

import { sectionAnchors } from "@/config/sections";

import { BEATS, scrollForProgress } from "./bioPacing";
import styles from "./ChapterRail.module.css";

/**
 * The About page's sections, drawn down the right margin: the hero, the bio,
 * In short and the contact. Each stop is a small line drawing of its section,
 * joined by thin lines. No names: the chapter in view
 * is bright and the rest stay dim white. The current stop draws itself in
 * again when the visitor arrives at it. Each stop is a button that glides the
 * page to its chapter.
 *
 * The bio counts as in view while its story is pinned (BioStory's data-beat),
 * so the rail can never disagree with the titles.
 */

type Mark = Readonly<{ label: string; paths: readonly string[] }>;

/** One drawing per section, on a 24 grid, in page order. */
const MARKS: readonly Mark[] = [
  // Craft, taste & code: the hero, as code brackets.
  { label: "Craft, taste & code", paths: ["M8.5 7.5L4 12l4.5 4.5", "M15.5 7.5L20 12l-4.5 4.5", "M13.2 6l-2.4 12"] },
  // The bio: the mountain it is told on.
  { label: "About me", paths: ["M3.5 19.5h17", "M5 19.5L10.5 8l2.8 3.8 1.9-2.3 4.3 10"] },
  // In short: the facts, a row at a time.
  { label: "In short", paths: ["M9 7h10.5", "M9 12h10.5", "M9 17h7", "M4.8 7h.4", "M4.8 12h.4", "M4.8 17h.4"] },
  // Contact: the paper plane.
  { label: "Contact", paths: ["M20.5 3.5L3.5 10.5l6.5 2.5 2.5 6.5z", "M10 13l10.5-9.5"] },
];

const HERO = 0;
const BIO = 1;
const IN_SHORT = 2;
const CONTACT = 3;

/** Where in the bio a jump lands: the name, read and held. */
const BIO_LAND = BEATS[0] + (BEATS[1]! - BEATS[0]) * 0.6;
/** Where in the In short pin a jump lands: every row arrived. */
const IN_SHORT_LAND = 0.85;

type Parts = Readonly<{
  story: HTMLElement;
  inShort: HTMLElement;
  river: HTMLElement;
  footer: HTMLElement;
}>;

function findParts(): Parts | null {
  const story = document.querySelector<HTMLElement>("[data-bio-story]");
  const inShort = document.querySelector<HTMLElement>("[data-in-short]");
  const river = inShort?.querySelector<HTMLElement>("[data-river-hold]");
  const footer = document.getElementById(sectionAnchors.footer);
  return story && inShort && river && footer ? { story, inShort, river, footer } : null;
}

/** The chapter in view: the one that holds the middle of the screen. */
function chapterNow({ story, inShort, footer }: Parts) {
  const middle = window.innerHeight / 2;
  if (footer.getBoundingClientRect().top < middle) return CONTACT;
  if (story.dataset.beat !== undefined) return BIO;
  if (inShort.getBoundingClientRect().top < middle) return IN_SHORT;
  const box = story.getBoundingClientRect();
  // Without motion the story is never pinned: it is in view while it holds the middle.
  if (story.dataset.motion === undefined && box.top < middle && box.bottom > middle) return BIO;
  // Past the pinned story without a beat means it has been read.
  return box.bottom < middle ? IN_SHORT : HERO;
}

/** The page offset each chapter's stop glides to. */
function offsetFor(chapter: number, { story, river }: Parts) {
  if (chapter === HERO) return 0;
  if (chapter === CONTACT) return document.documentElement.scrollHeight - window.innerHeight;
  if (chapter === IN_SHORT) {
    const top = river.getBoundingClientRect().top + window.scrollY;
    return top + (river.offsetHeight - window.innerHeight) * IN_SHORT_LAND;
  }
  return scrollForProgress(story, BIO_LAND);
}

/** A glide the camera's spring can follow: long for far, short for near. */
function glideTo(top: number) {
  const from = window.scrollY;
  const distance = top - from;
  if (Math.abs(distance) < 2) return () => {};
  const duration = Math.min(1800, 700 + Math.abs(distance) * 0.25);
  const start = performance.now();
  let frame = requestAnimationFrame(function step(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    window.scrollTo({ top: from + distance * eased, behavior: "instant" });
    if (t < 1) frame = requestAnimationFrame(step);
  });
  const stop = () => cancelAnimationFrame(frame);
  // The visitor's own scroll always wins over the glide.
  window.addEventListener("wheel", stop, { once: true, passive: true });
  window.addEventListener("touchstart", stop, { once: true, passive: true });
  return stop;
}

export function ChapterRail() {
  const [chapter, setChapter] = useState(-1);

  useEffect(() => {
    // The sections may mount after the rail, so they are looked up when first needed.
    let parts: Parts | null = null;
    let frame = 0;
    // The beat can change without a scroll (BioStory's refresh), so watch it too.
    const observer = new MutationObserver(() => request());
    const read = () => {
      frame = 0;
      if (!parts) {
        parts = findParts();
        if (!parts) {
          request();
          return;
        }
        observer.observe(parts.story, { attributes: true, attributeFilter: ["data-beat"] });
      }
      setChapter(chapterNow(parts));
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    request();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  const jump = (index: number) => {
    const parts = findParts();
    if (parts) glideTo(offsetFor(index, parts));
  };

  return (
    <nav className={styles.rail} aria-label="About chapters" data-shown={chapter >= 0 ? "" : undefined}>
      {MARKS.map((mark, index) => {
        const state = index < chapter ? "passed" : index === chapter ? "current" : "ahead";
        // The line below a stop: read, being read, or still ahead.
        const line = index < chapter ? "passed" : index === chapter ? "live" : "ahead";
        return (
          <div key={mark.label} className={styles.slot}>
            <button
              type="button"
              className={styles.stop}
              data-state={state}
              data-cursor="bare"
              aria-current={state === "current" ? "step" : undefined}
              aria-label={mark.label}
              onClick={() => jump(index)}
            >
              {/* Keyed on the state, so the drawing plays again on each arrival. */}
              <svg key={state} className={styles.mark} viewBox="0 0 24 24" aria-hidden="true">
                {mark.paths.map((d, k) => (
                  <path key={k} d={d} pathLength={1} style={{ "--k": k } as React.CSSProperties} />
                ))}
              </svg>
            </button>
            {index < MARKS.length - 1 ? (
              <span className={styles.segment} data-state={line} aria-hidden="true" />
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}
