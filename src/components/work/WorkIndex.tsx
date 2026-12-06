"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";

import { EnvironmentLayer } from "@/components/environment/EnvironmentLayer";
import Link from "next/link";

import { DotArrow } from "@/components/primitives/DotArrow";
import type { Wordmark } from "@/content/projects/wordmarks";
import { sectionAnchors } from "@/config/sections";
import { siteContent } from "@/content/site/siteContent";
import { publishWorkStation, takeWorkFocus } from "@/motion/workChannel";
import { publishJourneyView } from "@/webgl/journeyChannel";
import { setWordsKeepOut } from "@/webgl/keepOutChannel";

import { createDemoDust, DemoDustContext, type DemoDust } from "./demoDust";
import { WorkDemo, type WorkDemoMedia } from "./WorkDemo";
import styles from "./WorkIndex.module.css";
import { rememberWorkReturn, takeWorkReturn } from "./workReturn";

export type IndexDemo = WorkDemoMedia;

export type IndexProject = Readonly<{
  slug: string;
  title: string;
  year: string;
  role: string;
  category: string;
  /** One line on what the project is, so a reader can choose without opening it. */
  summary: string;
  href: string;
  /** The project's own logo, which the scene raises out of the lake; null shows the title instead. */
  wordmark: Wordmark | null;
  /** The recording that opens its case study, played small beside the logo (under it on a phone). */
  demo: IndexDemo | null;
}>;

/** How long a change of project keeps further input waiting, in ms. */
const SWAP_MS = 900;

/*
 * Whether project `station`'s logo has risen (or begun to): the scene names it on the
 * page's root (SceneCanvas.tsx). Named, so the next project's words never
 * take the last one's arrival for their own. Without the scene, at once.
 */
const subscribeSettled = (change: () => void) => {
  const observer = new MutationObserver(change);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-work-mark-settled", "data-work-mark-rising", "data-scene-fallback"],
  });
  return () => observer.disconnect();
};
const useMark = (station: number, state: "workMarkSettled" | "workMarkRising") =>
  useSyncExternalStore(
    subscribeSettled,
    () => {
      const root = document.documentElement;
      return root.hasAttribute("data-scene-fallback") || root.dataset[state] === String(station);
    },
    () => false,
  );

/** The logo's share of the screen, for the page to sit its words under it. */
const markStyle = (mark: Wordmark) =>
  ({
    "--mark-share-wide": mark.share.wide,
    "--mark-share-narrow": mark.share.narrow,
    "--mark-aspect": mark.aspect,
  }) as CSSProperties;

/**
 * The Work index: the first thing the site shows.
 *
 * Nothing scrolls. The camera stands at the hero lake, where only the water,
 * the sky and the moon remain, and the project on show rises out of the lake
 * as its own logo (webgl/modules/workLogos.ts). The wheel, the arrow keys, a
 * swipe or the index itself move to the next one: the logo sinks and the
 * next rises. The index loops: past the last project comes the first again,
 * and before the first, the last.
 */
export function WorkIndex({ projects }: Readonly<{ projects: readonly IndexProject[] }>) {
  const [current, setCurrent] = useState(0);
  const busyUntil = useRef(0);
  const count = projects.length;
  const settled = useMark(current, "workMarkSettled");
  const rising = useMark(current, "workMarkRising");

  // The dust the demos come and go as, on a canvas of its own over the page; none with reduced motion.
  const dustCanvasRef = useRef<HTMLCanvasElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const [dust, setDust] = useState<DemoDust | null>(null);
  useEffect(() => {
    const canvas = dustCanvasRef.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const created = createDemoDust(canvas);
    created?.setKeepOut(() => wordsRef.current?.getBoundingClientRect() ?? null);
    setDust(created);
    return () => {
      created?.destroy();
      setDust(null);
    };
  }, []);

  // The logo's falling drops in the scene fade out over the same words.
  useEffect(() => {
    setWordsKeepOut(() => wordsRef.current?.getBoundingClientRect() ?? null);
    return () => setWordsKeepOut(null);
  }, []);

  const ctaRef = useRef<HTMLAnchorElement>(null);
  // Both are read, and cleared, once: kept here so an effect run twice still has them.
  const arrival = useRef<{ slug: string | null; focus: boolean } | null>(null);

  // Coming back from a case study lands on the project it opened, and a
  // keyboard arrival lands on the shown project's case study link.
  useEffect(() => {
    arrival.current ??= { slug: takeWorkReturn(), focus: takeWorkFocus() };
    const { slug, focus } = arrival.current;
    const index = slug ? projects.findIndex((project) => project.slug === slug) : -1;
    // Applied a frame later, still before the scene and the marks have loaded.
    const frame = requestAnimationFrame(() => {
      if (index > 0) setCurrent(index);
      if (focus) ctaRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [projects]);

  useEffect(() => {
    publishJourneyView({ kind: "work", station: current, count });
    publishWorkStation({ station: current, count });
  }, [current, count]);

  useEffect(
    () => () => {
      publishJourneyView(null);
      publishWorkStation(null);
    },
    [],
  );

  const currentRef = useRef(current);
  useEffect(() => {
    currentRef.current = current;
  }, [current]);

  const go = useCallback(
    (next: number) => {
      const now = performance.now();
      if (next === currentRef.current || next < 0 || next >= count) return;
      if (now < busyUntil.current) return;
      busyUntil.current = now + SWAP_MS;
      setCurrent(next);
    },
    [count],
  );

  /** One project on, or back, round the loop. */
  const listRef = useRef<HTMLOListElement>(null);
  const step = useCallback(
    (direction: number) => {
      const next = (currentRef.current + direction + count) % count;
      go(next);
      // Focus follows the selection when it is on the index, so no ring stays behind on the last project.
      const list = listRef.current;
      if (list?.contains(document.activeElement)) list.querySelectorAll("button")[next]?.focus();
    },
    [go, count],
  );

  // The page itself never scrolls: wheel, keys and swipes step through the index.
  useEffect(() => {
    const inputBlocked = () =>
      Boolean(document.querySelector("[data-site-entry]")) ||
      document.documentElement.hasAttribute("data-menu-open");
    let wheelSum = 0;
    let wheelAt = 0;
    const onWheel = (event: WheelEvent) => {
      if (inputBlocked() || event.ctrlKey) {
        wheelSum = 0;
        return;
      }
      event.preventDefault();
      const now = performance.now();
      if (now - wheelAt > 400) wheelSum = 0;
      wheelAt = now;
      wheelSum += event.deltaY;
      if (Math.abs(wheelSum) < 40) return;
      const direction = Math.sign(wheelSum);
      wheelSum = 0;
      step(direction);
    };
    const keys: Record<string, number> = {
      ArrowDown: 1,
      ArrowRight: 1,
      PageDown: 1,
      ArrowUp: -1,
      ArrowLeft: -1,
      PageUp: -1,
    };
    const onKey = (event: KeyboardEvent) => {
      if (inputBlocked()) return;
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      const direction = keys[event.key];
      if (!direction) return;
      event.preventDefault();
      step(direction);
    };
    let touchFrom: { x: number; y: number } | null = null;
    const onTouchStart = (event: TouchEvent) => {
      touchFrom = null;
      if (inputBlocked()) return;
      const touch = event.touches.length === 1 ? event.touches[0] : null;
      touchFrom = touch ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (inputBlocked()) {
        touchFrom = null;
        return;
      }
      if (event.touches.length !== 1) {
        touchFrom = null;
        return;
      }
      if (event.cancelable) event.preventDefault();
    };
    // Up or left for the next project, down or right for the last: whichever way the swipe mostly went.
    const onTouchEnd = (event: TouchEvent) => {
      if (inputBlocked()) {
        touchFrom = null;
        return;
      }
      const touch = event.changedTouches[0];
      if (!touchFrom || !touch) return;
      const across = touchFrom.x - touch.clientX;
      const down = touchFrom.y - touch.clientY;
      touchFrom = null;
      const distance = Math.abs(across) > Math.abs(down) ? across : down;
      if (Math.abs(distance) < 40) return;
      step(Math.sign(distance));
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [step]);

  const project = projects[current];
  if (!project) return null;

  return (
    <DemoDustContext.Provider value={dust}>
      <section
        id={sectionAnchors["selected-work"]}
        className={styles.stage}
        data-scene-section="selected-work"
        data-work-index=""
        aria-labelledby="work-title"
      >
        <EnvironmentLayer sectionId="selected-work" />

        <h1 id="work-title" className={styles.hidden}>
          {siteContent.work.displayHeading}
        </h1>

        {/* Its label, "Index", is the frame's (HeaderPlace). */}
        <div className={styles.index} data-entry-secondary="">
          <ol ref={listRef} className={styles.list} aria-label={siteContent.work.galleryLabel}>
            {projects.map((item, index) => (
              <li key={item.slug}>
                <button
                  type="button"
                  className={styles.item}
                  aria-current={index === current ? "true" : undefined}
                  onClick={() => go(index)}
                >
                  <DotArrow className={styles.itemDots} />
                  {item.title}
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/*
         * The scene draws the logo. Without it (no WebGL), the logo is the image
         * itself where the scene would have raised it; without a logo, the name.
         */}
        {project.wordmark ? (
          // eslint-disable-next-line @next/next/no-img-element -- the company's own logo, drawn at its share of the screen
          <img
            className={styles.fallbackMark}
            src={project.wordmark.src}
            alt=""
            style={markStyle(project.wordmark)}
          />
        ) : (
          <p className={styles.fallbackTitle} aria-hidden="true">
            {project.title}
          </p>
        )}

        <div
          className={styles.detail}
          data-entry-project=""
          key={project.slug}
          data-settled={settled ? "" : undefined}
          style={project.wordmark ? markStyle(project.wordmark) : undefined}
        >
          <div ref={wordsRef} className={styles.words}>
            <p className={styles.summary} aria-live="polite">
              <span className={styles.hidden}>{project.title}: </span>
              {project.summary}
            </p>
            <p className={styles.role}>
              {/* A narrow screen breaks after the dot, never before it. */}
              <span className={styles.rolePart}>
                {project.role} <span aria-hidden="true">·</span>
              </span>{" "}
              <span className={styles.rolePart}>{project.category}</span>
            </p>
            <Link
              ref={ctaRef}
              className={styles.cta}
              href={project.href}
              onClick={() => rememberWorkReturn(project.slug)}
            >
              {siteContent.work.viewLabel}
              <span className={styles.hidden}> — {project.title}</span>
              <DotArrow className={styles.ctaArrow} />
            </Link>
          </div>
          {project.demo ? <WorkDemo demo={project.demo} rising={rising} /> : null}
        </div>

        <canvas ref={dustCanvasRef} className={styles.dust} aria-hidden="true" />

        {/* The frame's foot: the place in the index, then the ways to reach me. */}
        <ol className={styles.pills} aria-label="Projects" data-entry-secondary="">
          {projects.map((item, index) => (
            <li key={item.slug}>
              <button
                type="button"
                className={styles.pill}
                aria-label={item.title}
                aria-current={index === current ? "true" : undefined}
                onClick={() => go(index)}
              />
            </li>
          ))}
        </ol>
        <ul className={styles.links} aria-label="Profiles" data-entry-secondary="">
          <li>
            <a href={siteContent.linkedIn.href} target="_blank" rel="noreferrer">
              {siteContent.linkedIn.label}
            </a>
          </li>
          <li>
            <a href={siteContent.github.href} target="_blank" rel="noreferrer">
              {siteContent.github.label}
            </a>
          </li>
        </ul>
        <p className={styles.email} data-entry-secondary="">
          <a href={siteContent.email.href}>{siteContent.email.href.replace(/^mailto:/, "")}</a>
        </p>
      </section>
    </DemoDustContext.Provider>
  );
}
