"use client";

import {
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
} from "react";

import { DemoDustContext, type DustShot } from "./demoDust";
import styles from "./WorkDemo.module.css";

export type WorkDemoMedia = Readonly<{
  src: string;
  title: string;
  poster: string;
  /** The recording's size in pixels. */
  width: number;
  height: number;
  /** Pixels trimmed from the recording's edges, as on the case study's cover. */
  crop: Readonly<{ top: number; right: number; bottom: number; left: number }>;
  /** A recorded device's corner radius, in percent of the trimmed width and height. */
  corner: readonly [number, number] | null;
  device: "phone" | "browser";
}>;

/** Plays wherever motion is welcome; the recordings are small enough for a phone. */
const PLAYS = "(prefers-reduced-motion: no-preference)";
const subscribe = (change: () => void) => {
  const query = window.matchMedia(PLAYS);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};
const plays = () => window.matchMedia(PLAYS).matches;

/** The browser frame's corner radius, in CSS pixels (WorkDemo.module.css). */
const BROWSER_RADIUS = 10;

/**
 * The work, running beside its logo on the Work page: the recording that
 * opens its case study, framed as the device it was made for (a browser
 * recording carries its own browser bar, so it needs no chrome of ours).
 * Silent, looping, without controls; a hairline beneath it keeps time.
 *
 * Once `settled` (its logo has risen), it gathers out of shining dust and
 * starts from its first frame; when it leaves, it breaks back into dust
 * from whatever frame it was on (demoDust.ts). Without the dust it fades
 * in, and with reduced motion it holds its first frame.
 */
export function WorkDemo({ demo, settled }: Readonly<{ demo: WorkDemoMedia; settled: boolean }>) {
  const live = useSyncExternalStore(subscribe, plays, () => false);
  const dust = useContext(DemoDustContext);
  const figureRef = useRef<HTMLElement>(null);
  const screenRef = useRef<HTMLSpanElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const headRef = useRef<HTMLSpanElement>(null);

  const { width, height, crop, corner } = demo;
  const shownWidth = width - crop.left - crop.right;
  const shownHeight = height - crop.top - crop.bottom;

  /** The screen as it stands now, for the dust to take its place. */
  const shotRef = useRef<(source: DustShot["source"]) => DustShot | null>(() => null);
  useLayoutEffect(() => {
    shotRef.current = (source) => {
      const screen = screenRef.current;
      if (!screen) return null;
      const rect = screen.getBoundingClientRect();
      return {
        source,
        rect,
        crop: [crop.left / width, crop.top / height, shownWidth / width, shownHeight / height],
        radius: corner
          ? [(rect.width * corner[0]) / 100, (rect.height * corner[1]) / 100]
          : [BROWSER_RADIUS, BROWSER_RADIUS],
      };
    };
  });

  // In, once the logo has risen.
  useEffect(() => {
    const figure = figureRef.current;
    if (!settled || !figure || figure.dataset.shown) return;
    const play = () => {
      const video = videoRef.current;
      if (!video) return;
      video.currentTime = 0;
      video.play().catch(() => undefined);
    };
    if (!dust || !live || document.querySelector("[data-site-entry]")) {
      figure.dataset.shown = "fade";
      play();
      return;
    }
    let gathering: { cancel: () => void } | null = null;
    let cancelled = false;
    const poster = new Image();
    poster.src = demo.poster;
    poster
      .decode()
      .then(() => {
        const from = cancelled ? null : shotRef.current(poster);
        if (!from) return;
        gathering = dust.gather(from, () => {
          figure.dataset.shown = "dust";
          play();
        });
      })
      .catch(() => {
        if (cancelled) return;
        figure.dataset.shown = "fade";
        play();
      });
    return () => {
      cancelled = true;
      gathering?.cancel();
    };
  }, [settled, dust, live, demo.poster]);

  // Out, as dust, from the frame it was on: run before React takes it off the page.
  useLayoutEffect(() => {
    const figure = figureRef.current;
    const video = videoRef.current;
    return () => {
      if (!dust || figure?.dataset.shown !== "dust") return;
      if (!video || video.readyState < 2) return;
      const frame = document.createElement("canvas");
      frame.width = video.videoWidth;
      frame.height = video.videoHeight;
      frame.getContext("2d")?.drawImage(video, 0, 0, frame.width, frame.height);
      const from = shotRef.current(frame);
      if (from) dust.scatter(from);
    };
  }, [dust, live]);

  // The playhead, written straight to the DOM: nothing re-renders as it runs.
  useEffect(() => {
    const video = videoRef.current;
    const head = headRef.current;
    if (!live || !video || !head) return;
    let frame = 0;
    const tick = () => {
      if (video.duration) head.style.transform = `scaleX(${video.currentTime / video.duration})`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [live]);

  const screen = {
    aspectRatio: `${shownWidth} / ${shownHeight}`,
    "--media-width": `${(width / shownWidth) * 100}%`,
    "--media-left": `${(-crop.left / shownWidth) * 100}%`,
    "--media-top": `${(-crop.top / shownWidth) * 100}%`,
    ...(corner ? { "--corner-x": `${corner[0]}%`, "--corner-y": `${corner[1]}%` } : {}),
  } as CSSProperties;

  return (
    <figure ref={figureRef} className={styles.demo} data-device={demo.device}>
      <span ref={screenRef} className={styles.screen} style={screen}>
        {live ? (
          <video
            ref={videoRef}
            className={styles.media}
            src={demo.src}
            poster={demo.poster}
            muted
            loop
            playsInline
            preload="auto"
            aria-label={demo.title}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- the recording's own first frame, cropped as the video is
          <img className={styles.media} src={demo.poster} alt={demo.title} />
        )}
      </span>
      {live ? (
        <span className={styles.time} aria-hidden="true">
          <span ref={headRef} className={styles.head} />
        </span>
      ) : null}
    </figure>
  );
}
