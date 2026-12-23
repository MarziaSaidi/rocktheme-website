"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";

import { useGalleryPause } from "@/components/playground/motion";
import { Do, PieceShell } from "@/components/playground/PieceShell";
import type { PieceStageProps } from "@/components/playground/pieceStages";

import type { KoiFan } from "./engine/fan";
import styles from "./KoiFanStage.module.css";

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (listener: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
};

/** The open fan in its own units: rivet to silk edge, edge to edge, and down to the tassel's end. */
const FAN = { rise: 4.65, width: 9.5, height: 7.25 };
const HINTS = { water: "Feed", tassel: "Pull" } as const;

/**
 * Hang the fan so its silk edge just touches the tail of the title's g, as
 * large as the room above the tassel, and above the words on a phone, allows.
 */
function hang(fan: KoiFan, canvas: HTMLCanvasElement) {
  const box = canvas.getBoundingClientRect();
  const { width: w, height: h } = box;
  if (!w || !h) return;
  const narrow = w < 768;
  const title = canvas.closest("[data-playground-hero]")?.querySelector("h1");
  const sign = title?.getBoundingClientRect();
  const top = sign ? sign.bottom - box.top + sign.height * 0.13 : narrow ? h * 0.24 : h * 0.1;
  const foot = narrow ? 216 : h * 0.035;
  const unit = Math.min((w * (narrow ? 0.96 : 0.64)) / FAN.width, (h - top - foot) / FAN.height);
  fan.frame([w / unit, h / unit], [0, h / unit / 2 - top / unit - FAN.rise]);
}

/**
 * The live fan. There is nothing to press: tap the water and the koi come to
 * eat, pull the tassel and the fan follows the hand, then swings back.
 */
export function KoiFanStage({ made, next }: PieceStageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hint = useRef<HTMLSpanElement>(null);
  const fan = useRef<KoiFan | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [paused, setPaused] = useGalleryPause();
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

  useEffect(() => {
    let gone = false;
    let resized: ResizeObserver | undefined;
    let hello: number | undefined;
    import("./engine/fan")
      .then(async ({ createLivingFan }) => {
        // The title's size decides where the fan hangs.
        await document.fonts.ready;
        const el = canvas.current;
        if (gone || !el) return;
        const live = createLivingFan(el, {
          // The heavier "high" mesh drops frames on a laptop and looks the same at this size.
          quality: "low",
          pondWidth: el.clientWidth < 768 ? 1536 : 1920,
          fold: 1,
        });
        fan.current = live;
        hang(live, el);
        resized = new ResizeObserver(() => hang(live, el));
        resized.observe(el);
        setState("ready");
        // One slow sweep as a greeting, which also shows that it moves.
        if (!window.matchMedia(REDUCED).matches)
          hello = window.setTimeout(() => live.swing(), 1400);
      })
      .catch(() => {
        if (!gone) setState("failed");
      });
    return () => {
      gone = true;
      window.clearTimeout(hello);
      resized?.disconnect();
      fan.current?.destroy();
      fan.current = null;
    };
  }, []);

  useEffect(() => {
    if (state === "ready") fan.current?.pause(paused);
  }, [paused, state]);

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const tag = hint.current;
    if (!tag || event.pointerType !== "mouse") return;
    const over = event.buttons || paused ? null : (fan.current?.at(event) ?? null);
    tag.toggleAttribute("data-on", over !== null);
    if (!over) return;
    tag.textContent = HINTS[over];
    const box = event.currentTarget.getBoundingClientRect();
    tag.style.translate = `${event.clientX - box.left + 16}px ${event.clientY - box.top + 14}px`;
  };

  const feed = (
    <Do
      onClick={() => {
        setPaused(false);
        fan.current?.feed();
      }}
    >
      feed the koi
    </Do>
  );

  return (
    <PieceShell
      title="Koi Fan"
      href="/work/playground/koi-fan"
      made={made}
      next={next}
      hint={hint}
      className={styles.wall}
      play={
        state === "failed" ? (
          "A silk fan with a living pond on it. This browser can only show it still."
        ) : reduced ? (
          <>Touch the water to {feed}.</>
        ) : (
          <>
            Touch the water to {feed}. Pull the tassel to{" "}
            <Do
              onClick={() => {
                setPaused(false);
                fan.current?.swing();
              }}
            >
              move the fan
            </Do>
            .
          </>
        )
      }
    >
      <canvas
        ref={canvas}
        className={styles.canvas}
        data-state={state}
        role="img"
        aria-label="An open silk fan with a pond on it. Koi swim among lotus flowers."
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={() => hint.current?.removeAttribute("data-on")}
      />
      {state === "failed" ? (
        // eslint-disable-next-line @next/next/no-img-element -- still for browsers without WebGL
        <img
          className={styles.still}
          src="/images/playground/koi-fan.jpg"
          alt="The open silk fan with koi, lotus flowers and a dragonfly."
        />
      ) : null}
    </PieceShell>
  );
}
