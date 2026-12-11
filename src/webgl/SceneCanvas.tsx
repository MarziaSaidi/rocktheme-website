"use client";

import { scrollForProgress } from "@/motion/bioPacing";
import { STORY_KEYS } from "./core/upriver";
import { useEffect, useRef, useState } from "react";

import { isSectionId, sectionAnchors, type SectionId } from "@/config/sections";
import { stableViewportHeight } from "@/config/viewport";
import { createPointerSource } from "@/motion/pointerSource";

import styles from "./SceneCanvas.module.css";
import { bioLeaveScroll, bioRestScroll } from "./riftChannel";
import { riverProgressAt, riverScrollAt } from "./core/aboutRiverJourney";
import { riverStopsOf } from "./core/cameraJourney";
import { afterDoorway, subscribeEntryArrival } from "./entryChannel";
import { subscribeJourneyView, type JourneyView } from "./journeyChannel";
import { subscribeSceneFocus } from "./sceneFocus";
import type { Wordmark } from "@/content/projects/wordmarks";
import type { JourneyStops } from "./core/cameraJourney";
import type { Environment, EnvironmentStats } from "./core/environment";
import type { AnchorRects, ObstacleRect } from "./modules/particleField";

/**
 * React leaf for the environment scene.
 *
 * It measures the DOM, mounts the canvas and manages the lifecycle. It passes
 * the scene plain rectangles and pointer samples, never components, never
 * project records. The heavy modules arrive through a dynamic import so nothing
 * from three.js is in the initial bundle.
 *
 * If WebGL is unavailable, unsupported, or the context stays lost, this renders
 * an empty canvas and sets `data-scene-fallback`, which brings in the CSS
 * environment layer. The page is complete either way.
 */

/** Elements carrying this attribute are flowed around by the particle field. */
const OBSTACLE_SELECTOR = "[data-scene-obstacle]";
/** Named rectangles a particle trail is composed against. */
const ANCHOR_SELECTOR = "[data-scene-anchor]";
/** A page canvas above the content, for particles that pass in front of it. */
const FRONT_LAYER_SELECTOR = "canvas[data-scene-front-layer]";

type SceneCanvasProps = Readonly<{
  /** Exposes stats for the development overlay. */
  onStats?: (stats: EnvironmentStats) => void;
  /**
   * The featured projects' logos, in project order: they rise out of the lake
   * on the Work page. Their number also sets the length of the Selected Work
   * stretch in the journey.
   */
  workMarks: readonly (Wordmark | null)[];
}>;

export function SceneCanvas({ onStats, workMarks }: SceneCanvasProps) {
  const workCount = workMarks.length;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let environment: Environment | null = null;
    let pointerSource: ReturnType<typeof createPointerSource> | null = null;
    let unsubscribePointer: (() => void) | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let pageObserver: ResizeObserver | null = null;
    let unsubscribeFocus: (() => void) | null = null;
    let unsubscribeEntry: (() => void) | null = null;
    let unsubscribeView: (() => void) | null = null;
    let statsTimer = 0;
    let recoveryTimer = 0;
    let obstacleFrame = 0;
    let disposed = false;

    const root = document.documentElement;

    /*
     * The CSS stand-in environment stays hidden until this is called. It is
     * for a scene that cannot run, not a placeholder while one loads.
     */
    const showFallback = () => {
      window.clearTimeout(recoveryTimer);
      recoveryTimer = 0;
      root.dataset.sceneFallback = "";
    };
    const hideFallback = () => {
      window.clearTimeout(recoveryTimer);
      recoveryTimer = 0;
      delete root.dataset.sceneFallback;
    };

    const measureObstacles = (): ObstacleRect[] => {
      const nodes = document.querySelectorAll<HTMLElement>(OBSTACLE_SELECTOR);
      const rects: ObstacleRect[] = [];

      nodes.forEach((node) => {
        const box = node.getBoundingClientRect();

        // Skip anything scrolled out of view; the field only needs what is on
        // screen, and off-screen rects would waste avoidance checks.
        if (box.bottom < 0 || box.top > window.innerHeight || box.width === 0) {
          return;
        }

        rects.push({ x: box.left, y: box.top, width: box.width, height: box.height });
      });

      return rects;
    };

    /*
     * Anchors are measured whether or not they are on screen: a trail keeps its
     * place against them as they scroll in.
     */
    const measureAnchors = (): AnchorRects => {
      const anchors: Record<string, ObstacleRect> = {};
      document.querySelectorAll<HTMLElement>(ANCHOR_SELECTOR).forEach((node) => {
        const name = node.dataset.sceneAnchor;
        const box = node.getBoundingClientRect();
        if (!name || box.width === 0) return;
        anchors[name] = { x: box.left, y: box.top, width: box.width, height: box.height };
      });
      return anchors;
    };

    /*
     * The camera journey's offsets. The About page is one shot from the hero
     * to the bio, scroll for scroll, and on to Contact: its stops are
     * measured from the page, so a change of copy or breakpoint moves the
     * bio's rests with it. The Work page stands at the hero's rest.
     */
    let view: JourneyView | null = null;
    const measureStops = (): JourneyStops => {
      // The small viewport: steady while a phone's browser bars come and go.
      const viewport = stableViewportHeight();
      // PROTOTYPE upriver: one valley, its camera keyed to these offsets.
      const upriverPage = document.querySelector<HTMLElement>("[data-upriver]");
      if (upriverPage) {
        const end = Math.max(0, document.documentElement.scrollHeight - viewport);
        const track = document.querySelector<HTMLElement>("[data-river-hold]");
        const story = document.querySelector<HTMLElement>("[data-bio-story]");
        const footer = document.getElementById(sectionAnchors.footer);
        const dive = document.querySelector<HTMLElement>("[data-footer-dive]");
        const top = (element: HTMLElement | null, fallback: number) =>
          element ? element.getBoundingClientRect().top + window.scrollY : fallback;
        const trackTop = top(track, viewport);
        const trackEnd = track ? trackTop + track.offsetHeight - viewport : trackTop + viewport;
        return {
          workStart: 0,
          workEnd: 0,
          descentEnd: 0,
          // The hero copy leaves on the arrival's progress (--arrival 0.26 to 0.41):
          // over this span it is gone as "In short" comes up the screen.
          about: Math.max(1, trackTop * 1.7),
          contact: end,
          upriver: {
            holdEnd: Math.max(1, trackTop - viewport * 1.1),
            factsStart: trackTop,
            factsEnd: trackEnd,
            story: STORY_KEYS.map((progress) =>
              story ? scrollForProgress(story, progress) : trackEnd + viewport * (1 + progress * 4),
            ),
            contactStart: top(footer, end) - viewport,
            // PROTOTYPE underwater: the dive runs down the footer's spacer.
            diveStart: top(dive, end) - viewport * 0.35,
            diveMid: top(dive, end) + viewport * 1.55,
            reefMid: top(dive, end) + viewport * 2.95,
            end,
          },
        };
      }
      const about = document.getElementById(sectionAnchors.about);
      const end = Math.max(0, document.documentElement.scrollHeight - viewport);
      // The mountain stays beside the full bio story. Measure its flow box,
      // never its sticky text, so resize and return visits share the same stops.
      const aboutRest = about ? bioRestScroll(about, viewport) : viewport;
      const reading = document.querySelector<HTMLElement>("[data-river-reading]");
      const footer = document.getElementById(sectionAnchors.footer);
      // Complete the valley departure before even the top of Contact enters.
      // The reading section provides space for the gradual departure.
      const footerEntry = footer
        ? footer.getBoundingClientRect().top + window.scrollY - viewport
        : end;
      const riverEnd = Math.min(end, footerEntry - viewport * 0.18);
      const contact = Math.max(aboutRest, end);
      const aboutLeave = about ? Math.min(contact, bioLeaveScroll(about, viewport)) : aboutRest;
      // The same route begins while the previous section leaves and runs
      // through both reading sections; neither boundary resets its progress.
      const riverStart = reading
        ? Math.max(aboutRest, reading.getBoundingClientRect().top + window.scrollY - viewport * 1.8)
        : undefined;
      // While "In short" is pinned, the camera's push by the willows lasts as
      // long as the facts take to arrive. Without its motion there is no pin.
      const pinned = document.querySelector<HTMLElement>("[data-river-hold]");
      const pinBox = pinned?.getBoundingClientRect();
      const riverHold =
        pinBox && pinBox.height > viewport * 1.2
          ? ([pinBox.top + window.scrollY, pinBox.bottom + window.scrollY - viewport] as const)
          : undefined;
      return {
        workStart: 0,
        workEnd: 0,
        descentEnd: 0,
        about: aboutRest,
        aboutLeave: riverStart ?? aboutLeave,
        contact,
        riverStart,
        riverEnd: reading ? Math.max((riverStart ?? aboutRest) + 1, riverEnd) : undefined,
        riverHold,
      };
    };

    /**
     * The offset the camera should stand at: on the Work page the hero's rest
     * at the lake, where the projects rise out of the water; otherwise the page's scroll.
     */
    const journeyOffset = () => (view?.kind === "work" ? 0 : window.scrollY);
    const memoryKey = "marzia-saidi:about-river-progress";
    let measuredStops: JourneyStops | null = null;
    let lastRiverProgress: number | null = null;
    let measuredWidth = window.innerWidth;
    let measuredHeight = stableViewportHeight();
    let restoringProgress: number | null = null;
    let restoreUntil = 0;
    let restoringAnchor = ["#in-short", "#willow-river"].includes(window.location.hash);
    if (window.location.hash === "#willow-river") {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search + "#in-short",
      );
    }
    try {
      const navigation = performance.getEntriesByType("navigation")[0] as
        PerformanceNavigationTiming | undefined;
      if (navigation?.type === "reload" || navigation?.type === "back_forward") {
        const saved = window.sessionStorage.getItem(memoryKey);
        if (saved !== null && Number.isFinite(Number(saved))) {
          restoringProgress = Math.min(1, Math.max(0, Number(saved)));
          restoringAnchor = false;
        }
      }
    } catch {
      /* Native restoration remains available when storage is blocked. */
    }
    const originalRestoration = window.history.scrollRestoration;
    if (restoringProgress !== null) window.history.scrollRestoration = "manual";
    let restorationStarted = false;
    const readProgress = (scroll: number, stops: JourneyStops | null) => {
      if (
        !stops ||
        stops.riverStart === undefined ||
        stops.riverEnd === undefined ||
        scroll < stops.riverStart ||
        scroll > stops.riverEnd
      )
        return null;
      return Math.min(1, riverProgressAt(scroll, riverStopsOf(stops)!));
    };
    const followPage = () => {
      environment?.setScroll(journeyOffset());
      if (window.innerWidth === measuredWidth && stableViewportHeight() === measuredHeight) {
        lastRiverProgress = readProgress(journeyOffset(), measuredStops);
      }
    };
    const releaseRestoration = () => {
      restoringProgress = null;
      restoringAnchor = false;
      restoreUntil = 0;
    };
    const saveProgress = () => {
      try {
        if (lastRiverProgress !== null && window.location.pathname === "/about")
          window.sessionStorage.setItem(memoryKey, String(lastRiverProgress));
        else window.sessionStorage.removeItem(memoryKey);
      } catch {
        /* Optional reload memory. */
      }
    };
    const syncJourney = () => {
      const next = measureStops();
      const resized =
        window.innerWidth !== measuredWidth || stableViewportHeight() !== measuredHeight;
      if (!restorationStarted && environment) {
        restorationStarted = true;
        restoreUntil = performance.now() + 2500;
      }
      if (resized && lastRiverProgress !== null) {
        restoringProgress = lastRiverProgress;
        restoreUntil = performance.now() + 800;
      }
      measuredWidth = window.innerWidth;
      measuredHeight = stableViewportHeight();
      measuredStops = next;
      environment?.setJourneyStops(next);
      if (
        performance.now() < restoreUntil &&
        next.riverStart !== undefined &&
        next.riverEnd !== undefined
      ) {
        const anchor = document.querySelector<HTMLElement>("[data-river-reading]");
        const desired =
          restoringAnchor && anchor
            ? anchor.getBoundingClientRect().top + window.scrollY - 70
            : restoringProgress !== null
              ? riverScrollAt(restoringProgress, riverStopsOf(next)!)
              : null;
        if (desired !== null) {
          window.scrollTo({ top: desired, behavior: "instant" });
          environment?.cutTo(desired);
        }
      }
      followPage();
    };
    window.addEventListener("pagehide", saveProgress);
    window.addEventListener("beforeunload", saveProgress);
    window.addEventListener("wheel", releaseRestoration, { passive: true });
    window.addEventListener("touchstart", releaseRestoration, { passive: true });
    window.addEventListener("keydown", releaseRestoration);

    const handleScroll = () => {
      if (performance.now() > restoreUntil) releaseRestoration();
      if (view?.kind !== "work") followPage();
      scheduleObstacleSync();
    };

    const scheduleObstacleSync = () => {
      if (obstacleFrame !== 0) {
        return;
      }

      obstacleFrame = requestAnimationFrame(() => {
        obstacleFrame = 0;
        environment?.setObstacles(measureObstacles());
        environment?.setAnchors(measureAnchors());
        syncChapter();
      });
    };

    const syncChapter = () => {
      let best: SectionId | null = null;
      let bestVisible = 0;
      document.querySelectorAll<HTMLElement>("[data-scene-section]").forEach((node) => {
        // Fallback layers are display:none while WebGL owns the backdrop, so
        // measure their owning section rather than the hidden layer itself.
        const rect = (node.closest("section, footer") ?? node).getBoundingClientRect();
        const visible = Math.max(
          0,
          Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0),
        );
        if (visible > bestVisible) {
          bestVisible = visible;
          best = isSectionId(node.dataset.sceneSection) ? node.dataset.sceneSection : null;
        }
      });
      environment?.setSection(best);
      // Keep the continuous camera journey alive between DOM sections.
      if (document.hidden) environment?.stop();
      else environment?.start();
    };

    const handleVisibility = () => {
      if (!environment) {
        return;
      }

      if (document.hidden) {
        environment.stop();
      } else {
        syncChapter();
      }
    };

    void (async () => {
      // The entry doorway downloads first; the landscape follows it.
      await afterDoorway();
      if (disposed) {
        return;
      }
      let createEnvironment: typeof import("./core/environment").createEnvironment;
      try {
        ({ createEnvironment } = await import("./core/environment"));
      } catch {
        // The scene chunk failed to load: the stand-in is the environment.
        showFallback();
        return;
      }

      if (disposed) {
        return;
      }

      environment = createEnvironment({
        canvas,
        reducedMotion: reducedMotionQuery.matches,
        onBeaconIntensity: (intensity) => {
          // The beacons light the DOM project edges through this one variable.
          root.style.setProperty("--scene-beacon-glow", intensity.toFixed(3));
        },
        onArrival: (progress) => {
          /*
           * The titles leave and arrive with the camera, not with the page:
           * `--arrival` runs 0 to 1 from the hero to the first stone, and
           * `data-arrived` marks the camera standing at its first project.
           */
          root.dataset.journey = "";
          root.style.setProperty("--arrival", (progress ?? 1).toFixed(4));
          root.toggleAttribute("data-arrived", progress === null || progress >= 0.97);
        },
        onWorkMarkSettled: (station) => {
          // The Work page's role, way in and demo come once the logo has risen; the value says whose.
          if (station === null) delete root.dataset.workMarkSettled;
          else root.dataset.workMarkSettled = String(station);
        },
        onWorkMarkRising: (station) => {
          // The demo gathers while its logo rises, so the two land together.
          if (station === null) delete root.dataset.workMarkRising;
          else root.dataset.workMarkRising = String(station);
        },
        onCameraSettled: (settled) => {
          // Project details enter only once the camera is really at rest.
          root.toggleAttribute("data-camera-settled", settled);
        },
        onMonolithFailure: () => {
          // The gallery shows its HTML screen images instead.
          root.dataset.monolithFailed = "";
        },
        onQualityChange: (settings) => {
          root.dataset.sceneTier = settings.tier;
        },
        onContextLost: () => {
          delete root.dataset.sceneActive;
          delete root.dataset.journey;
          setActive(false);
          /*
           * Browsers usually hand a lost context back within a moment. Hold
           * the stand-in off for that moment, so a brief loss reads as the
           * scene dimming and returning rather than a swap to stripes and
           * back. Only a context that stays lost brings the stand-in in.
           */
          window.clearTimeout(recoveryTimer);
          recoveryTimer = window.setTimeout(showFallback, 3000);
        },
        onContextRestored: () => {
          hideFallback();
          root.dataset.sceneActive = "";
          setActive(true);
          syncChapter();
        },
      });

      if (!environment) {
        // No WebGL. The CSS environment layer is the environment.
        showFallback();
        return;
      }

      root.dataset.sceneActive = "";
      setActive(true);

      environment.resize(canvas.clientWidth, canvas.clientHeight);
      syncJourney();
      environment.setObstacles(measureObstacles());
      environment.setAnchors(measureAnchors());
      environment.setFrontLayer(document.querySelector<HTMLCanvasElement>(FRONT_LAYER_SELECTOR));
      syncChapter();

      pointerSource = createPointerSource();
      unsubscribePointer = pointerSource.subscribe((sample) => {
        environment?.setPointer(sample);
      });

      // Sections publish the rectangle the environment should respond to.
      unsubscribeFocus = subscribeSceneFocus((rect) => {
        environment?.setFocus(rect);
      });

      environment.setWorkMarks(workMarks);
      unsubscribeView = subscribeJourneyView((next) => {
        view = next;
        environment?.setLake(next?.kind === "work" ? next.station : null);
        syncJourney();
      });

      unsubscribeEntry = subscribeEntryArrival(() => {
        environment?.beginEntryArrival();
      });

      resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        environment?.resize(entry.contentRect.width, entry.contentRect.height);
        syncJourney();
        scheduleObstacleSync();
      });
      resizeObserver.observe(canvas);
      // Sections change height as fonts and media settle.
      pageObserver = new ResizeObserver(syncJourney);
      pageObserver.observe(document.body);

      window.addEventListener("scroll", handleScroll, { passive: true });
      document.addEventListener("visibilitychange", handleVisibility);
      reducedMotionQuery.addEventListener("change", scheduleObstacleSync);

      syncChapter();

      if (onStats) {
        statsTimer = window.setInterval(() => {
          const current = environment?.stats();
          if (current) {
            onStats(current);
          }
        }, 500);
      }
    })();

    return () => {
      disposed = true;

      window.clearTimeout(recoveryTimer);
      if (statsTimer !== 0) {
        window.clearInterval(statsTimer);
      }
      if (obstacleFrame !== 0) {
        cancelAnimationFrame(obstacleFrame);
      }

      window.history.scrollRestoration = originalRestoration;
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pagehide", saveProgress);
      window.removeEventListener("beforeunload", saveProgress);
      window.removeEventListener("wheel", releaseRestoration);
      window.removeEventListener("touchstart", releaseRestoration);
      window.removeEventListener("keydown", releaseRestoration);
      document.removeEventListener("visibilitychange", handleVisibility);
      reducedMotionQuery.removeEventListener("change", scheduleObstacleSync);

      resizeObserver?.disconnect();
      pageObserver?.disconnect();
      unsubscribeFocus?.();
      unsubscribeEntry?.();
      unsubscribeView?.();
      unsubscribePointer?.();
      pointerSource?.destroy();
      environment?.destroy();

      delete root.dataset.sceneActive;
      delete root.dataset.sceneFallback;
      delete root.dataset.sceneTier;
      delete root.dataset.monolithFailed;
      delete root.dataset.journey;
      delete root.dataset.arrived;
      delete root.dataset.cameraSettled;
      delete root.dataset.workMarkSettled;
      delete root.dataset.workMarkRising;
      root.style.removeProperty("--scene-beacon-glow");
      root.style.removeProperty("--arrival");
    };
  }, [onStats, workCount, workMarks]);

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      data-scene-canvas={active ? "" : undefined}
      aria-hidden="true"
    />
  );
}
