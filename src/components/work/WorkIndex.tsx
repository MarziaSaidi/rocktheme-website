"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";

import { EnvironmentLayer } from "@/components/environment/EnvironmentLayer";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { DotArrow } from "@/components/primitives/DotArrow";
import type { Wordmark } from "@/content/projects/wordmarks";
import { sectionAnchors } from "@/config/sections";
import { siteContent } from "@/content/site/siteContent";
import {
  cancelCaseFlight,
  launchCaseFlight,
  prepareCaseFlight,
  type CaseOpening,
} from "@/motion/caseFlight";
import { publishWorkStation, takeWorkFocus } from "@/motion/workChannel";
import { publishJourneyView } from "@/webgl/journeyChannel";
import { publishPavilionExhibit, setPavilionHover } from "@/webgl/pavilionChannel";

import type { WorkDemoMedia } from "./WorkDemo";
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
  /** The link's words, when it is not a case study. */
  viewLabel?: string;
  /** The project's own logo, which the scene raises out of the lake; null shows the title instead. */
  wordmark: Wordmark | null;
  /** The recording that opens its case study, played small beside the logo (under it on a phone). */
  demo: IndexDemo | null;
  /** What its case study opens on; null opens the study without the flight. */
  opening: CaseOpening | null;
}>;

/** How long a change of project keeps further input waiting, in ms. */
const SWAP_MS = 900;

/** A lamp from the path outside: lit for the project on show, dark glass for the rest. */
function LampMark() {
  return (
    <svg className={styles.lamp} viewBox="0 0 16 26" fill="none" aria-hidden="true">
      <path
        className={styles.lampGlass}
        d="M2 2.5c2 1.4 4 1.4 6 .4s4-1 6-.4c-.9 3.3-.3 5.6-.6 8.2C13 14 10.9 16 8 16s-5-2-5.4-5.3C2.3 8.1 2.9 5.8 2 2.5Z"
      />
      <path className={styles.lampStem} d="M8 16v7.5" />
      <circle className={styles.lampLight} cx="8" cy="10" r="2.25" />
    </svg>
  );
}

/** One permanent pavilion; scroll, keys, index and swipes select its exhibit. */
export function WorkIndex({ projects }: Readonly<{ projects: readonly IndexProject[] }>) {
  const [current, setCurrent] = useState(0);
  const busyUntil = useRef(0);
  const router = useRouter();
  const count = projects.length;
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
    const project = projects[current];
    publishPavilionExhibit(
      project?.demo
        ? {
            slug: project.slug,
            src: project.demo.src,
            poster: project.demo.poster,
            aspect: project.demo.width / project.demo.height,
          }
        : null,
    );
  }, [current, count, projects]);

  useEffect(
    () => () => {
      publishJourneyView(null);
      publishWorkStation(null);
      publishPavilionExhibit(null);
      setPavilionHover(false);
      cancelCaseFlight();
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
      if (document.documentElement.hasAttribute("data-case-flight")) return;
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
      document.documentElement.hasAttribute("data-case-flight") ||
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

  // The study's opening picture loads once the visitor has settled on its project.
  useEffect(() => {
    const opening = project?.opening;
    if (!opening) return;
    const timer = window.setTimeout(() => prepareCaseFlight(opening), 1500);
    return () => window.clearTimeout(timer);
  }, [project]);

  if (!project) return null;

  /** An ordinary click flies into the screen; anything else stays an ordinary link. */
  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    rememberWorkReturn(project.slug);
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    if (
      project.opening &&
      launchCaseFlight(project.opening, project.href, () => router.push(project.href))
    )
      event.preventDefault();
  };

  return (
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
                <span className={styles.activeDot} aria-hidden="true" />
                {item.title}
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* The actual moving evidence is a texture on the pavilion's 3D screen.
          Its poster stays available immediately and when WebGL cannot run. */}
      {project.demo ? (
        <div className={styles.fallbackDisplay} key={`poster-${project.slug}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- original project poster, including WebGL fallback */}
          <img src={project.demo.poster} alt={project.demo.title} />
        </div>
      ) : null}

      {/* The hanging screen opens its project too. The named link is the one beside it. */}
      <Link
        className={styles.screenLink}
        href={project.href}
        aria-hidden="true"
        tabIndex={-1}
        onClick={open}
        onPointerEnter={() => setPavilionHover(true)}
        onPointerLeave={() => setPavilionHover(false)}
      />

      <div className={styles.detail} data-entry-project="" key={project.slug}>
        <h2 className={styles.projectTitle} aria-live="polite">
          <span className={styles.titleRise} data-entry-title="">
            {project.title}
          </span>
        </h2>
        <p className={styles.summary}>{project.summary}</p>
        <Link ref={ctaRef} className={styles.cta} href={project.href} onClick={open}>
          {project.viewLabel ?? siteContent.work.viewLabel}
          <span className={styles.hidden}> — {project.title}</span>
          <DotArrow className={styles.ctaArrow} />
        </Link>
      </div>

      <ol className={styles.pills} aria-label="Projects" data-entry-secondary="">
        {projects.map((item, index) => (
          <li key={item.slug}>
            <button
              type="button"
              className={styles.pill}
              aria-label={item.title}
              aria-current={index === current ? "true" : undefined}
              onClick={() => go(index)}
            >
              <LampMark />
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
