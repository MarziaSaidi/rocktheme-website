"use client";

import { useEffect, useRef } from "react";

import { useGalleryPaused } from "./motion";

/**
 * A piece's film in the gallery. Nothing is fetched until it is nearly on
 * screen, and only the films on screen play, so dozens cost no more than a few.
 */
export function PieceFilm({
  film,
  still,
  className,
}: Readonly<{ film: string; still: string; className?: string }>) {
  const ref = useRef<HTMLVideoElement>(null);
  const paused = useGalleryPaused();

  useEffect(() => {
    const video = ref.current;
    if (!video || paused) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let seen = false;
    const update = () => {
      if (seen && !reduced.matches) {
        if (!video.getAttribute("src")) video.src = film;
        video.play().catch(() => {});
      } else video.pause();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        seen = Boolean(entry?.isIntersecting);
        update();
      },
      { threshold: 0.2 },
    );
    observer.observe(video);
    reduced.addEventListener("change", update);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", update);
      video.pause();
    };
  }, [film, paused]);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized; the film covers it once it plays */}
      <img className={className} src={still} alt="" loading="lazy" decoding="async" />
      <video
        ref={ref}
        className={className}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
      />
    </>
  );
}
