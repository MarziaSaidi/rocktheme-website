"use client";

import { useEffect, useRef } from "react";

import { createFrameGuard } from "./frameGuard";
import { createFurRenderer, FUR, STROKES, type FurRenderer } from "./furRenderer";
import styles from "./FurTitle.module.css";
import { createPointerSource } from "./pointerSource";

/**
 * A page title in fur: three rendered line strips over the real words.
 *
 * The words stay in the heading for search and assistive technology. The strips
 * are plain images, so the title stands without JavaScript, without WebGL 2 and
 * with reduced motion. Where it can, a canvas takes over while the camera
 * stands at the hero: the fur grows in once the visitor is through the doorway,
 * a faint wind crosses it, and it lies down under the mouse and slowly recovers.
 * Where frames slip, the wind rests for the visit and only the mouse stirs it.
 *
 * `data-fur` on the heading: `pending` before the fur grows, `live` while the
 * canvas shows it, `still` when the strips do. The strips carry the camera's
 * exit (Hero.module.css), so the canvas settles and hands over before it starts.
 */

type FurTitleProps = Readonly<{
  id: string;
  lines: readonly [string, string, string];
  accessibleText: string;
  className?: string;
}>;

const FOLDER = "/images/titles/designer-who-ships";
const SOURCES = `${FOLDER}-1100.webp 1100w, ${FOLDER}-1900.webp 1900w`;
/** The strips' width at each layout (FurTitle.module.css: font size times 5.662). */
const SIZES = "(min-width: 64rem) 25vw, (min-width: 48rem) 50vw, 89vw";

const GROW_MS = 2300;
const WIND = 0.028;
/** The camera has begun to move: settle by here, before the exit starts. */
const RELEASED_AT = 0.03;
/** Frames after growth before slow ones count against the fur. */
const GUARD_WARMUP = 150;
/** Seconds for brushed fur to stand most of the way back up. */
const RECOVERY = 0.85;

export function FurTitle({ id, lines, accessibleText, className }: FurTitleProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const heading = headingRef.current;
    const canvas = canvasRef.current;
    const image = heading?.querySelector("img");
    if (!heading || !canvas || !image) return;

    const setState = (state: "pending" | "live" | "still" | "failed" | null) => {
      if (state) heading.dataset.fur = state;
      else delete heading.dataset.fur;
    };
    // No picture: show the words themselves.
    const fail = () => setState("failed");
    if (image.complete && image.naturalWidth === 0) fail();
    image.addEventListener("error", fail);

    let disposed = false;
    let renderer: FurRenderer | null = null;
    let frame = 0;
    const cleanups: (() => void)[] = [() => image.removeEventListener("error", fail)];

    const run = async () => {
      const fur = new Image();
      const roots = new Image();
      roots.src = `${FOLDER}-roots.webp`;
      try {
        await image.decode();
        // A srcset image reports its size scaled by density; the canvas needs real pixels.
        fur.src = image.currentSrc;
        await Promise.all([fur.decode(), roots.decode()]);
      } catch {
        if (!disposed) setState(image.naturalWidth ? null : "failed");
        return;
      }
      if (disposed) return;
      renderer = createFurRenderer(canvas, fur, roots);
      if (!renderer) {
        setState(null);
        return;
      }

      const root = document.documentElement;
      const arrival = () => parseFloat(root.style.getPropertyValue("--arrival")) || 0;
      const guard = createFrameGuard();
      // The scene is still settling as the fur finishes growing; judge it after.
      guard.warmUp(GUARD_WARMUP);
      const strokes = new Float32Array(STROKES * 4);
      let next = 0;
      let box: DOMRect | null = null;
      let visible = true;
      let last = 0;
      let grown = 0;
      let time = 0;
      let calm = 0;

      const tick = (now: number) => {
        frame = 0;
        const elapsed = last ? now - last : 16;
        last = now;
        const dt = Math.min(elapsed / 1000, 1 / 20);
        time += dt;
        const away = arrival();
        // A visitor who leaves mid-growth sees it finish at once.
        grown = away >= RELEASED_AT ? 1 : Math.min(1, grown + (dt * 1000) / GROW_MS);
        if (grown === 1 && !guard.tripped) guard.sample(elapsed);
        const leaving = away >= RELEASED_AT;
        // On a busy machine the wind rests; the fur still answers the mouse.
        const want = guard.tripped ? 0 : Math.max(0, 1 - away / RELEASED_AT);
        calm += (want - calm) * (1 - Math.exp(-(want < calm ? 14 : 1.6) * dt));
        const fade = Math.exp(-dt / (leaving ? RECOVERY / 8 : RECOVERY));
        let brushed = 0;
        for (let i = 0; i < STROKES; i += 1) {
          const x = (strokes[i * 4 + 2]! *= fade);
          const y = (strokes[i * 4 + 3]! *= fade);
          brushed = Math.max(brushed, Math.abs(x), Math.abs(y));
        }
        if (brushed < 0.0006) strokes.fill(0);
        const settled = grown === 1 && want === 0 && calm < 0.01 && brushed < 0.0006;
        renderer?.draw({ time, grow: grown, wind: settled ? 0 : WIND * calm * grown, strokes });
        setState(settled ? "still" : "live");
        if (!settled) wake();
        else last = 0;
      };
      const wake = () => {
        if (!frame && visible && !disposed) frame = requestAnimationFrame(tick);
      };

      const pointer = createPointerSource();
      const unsubscribe = pointer.subscribe((sample) => {
        if (!sample.inside || grown < 1 || arrival() >= RELEASED_AT) return;
        const travel = Math.hypot(sample.dx, sample.dy);
        if (travel < 1) return;
        box ??= canvas.getBoundingClientRect();
        const em = box.width / FUR.width;
        const x = (sample.x - box.left) / em;
        const y = (sample.y - box.top) / em;
        if (x < -0.4 || y < -0.4 || x > FUR.width + 0.4 || y > box.height / em + 0.4) return;
        const lean = Math.min(0.05, (travel / em) * 0.12);
        strokes.set([x, y, (sample.dx / travel) * lean, (sample.dy / travel) * lean], next * 4);
        next = (next + 1) % STROKES;
        wake();
      });
      const onScroll = () => {
        box = null;
        if (!guard.tripped || heading.dataset.fur === "live") wake();
      };
      const onResize = () => {
        box = null;
        renderer?.resize();
        wake();
      };
      const sight = new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? true;
        last = 0;
        if (visible) wake();
      });
      sight.observe(heading);
      const onLost = (event: Event) => {
        event.preventDefault();
        visible = false;
        setState("still");
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize);
      canvas.addEventListener("webglcontextlost", onLost);
      cleanups.push(() => {
        unsubscribe();
        pointer.destroy();
        sight.disconnect();
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
        canvas.removeEventListener("webglcontextlost", onLost);
      });
      wake();
    };

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("pending");
      // The page is inert until the visitor is through the doorway.
      const gate = heading.closest("[inert]");
      if (gate) {
        const watch = new MutationObserver(() => {
          if (gate.hasAttribute("inert")) return;
          watch.disconnect();
          void run();
        });
        watch.observe(gate, { attributes: true, attributeFilter: ["inert"] });
        cleanups.push(() => watch.disconnect());
      } else {
        void run();
      }
    }

    return () => {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      cleanups.forEach((cleanup) => cleanup());
      // The canvas element may be reused by a remount, so its context is kept.
      renderer?.destroy();
      setState(null);
    };
  }, []);

  return (
    <h1
      ref={headingRef}
      id={id}
      aria-label={accessibleText}
      className={[styles.title, className].filter(Boolean).join(" ")}
      data-scene-obstacle=""
    >
      {lines.map((line, index) => (
        <span key={line} className={styles.line} data-line-index={index}>
          <span className={styles.inner} data-line-inner="">
            <span className={styles.words}>{line} </span>
            {/* eslint-disable-next-line @next/next/no-img-element -- one sprite, cut per line and read by the canvas */}
            <img
              className={styles.strip}
              src={`${FOLDER}-1100.webp`}
              srcSet={SOURCES}
              sizes={SIZES}
              width={1100}
              height={690}
              alt=""
              draggable={false}
              fetchPriority="high"
              style={{ "--strip": index } as React.CSSProperties}
            />
          </span>
        </span>
      ))}
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
    </h1>
  );
}
