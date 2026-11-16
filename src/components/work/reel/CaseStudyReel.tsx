"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { FrameButton } from "@/components/primitives/FrameButton";
import type { CaseStudyColors } from "@/content/projects";

import { createReelEngine, type ReelEngine } from "./reelEngine";
import type { ReelCard, ReelFrame, ReelIntro, ReelItem, ReelNext } from "./reelItems";

import styles from "./CaseStudyReel.module.css";

/** The counting loader opens a hard load only; moving between studies never shows it. */
let mountedBefore = false;

const colorVars = (c: CaseStudyColors) =>
  ({
    "--reel-bg": c.bg,
    "--reel-text": c.text,
    "--reel-hl": c.highlight,
    "--reel-plate": c.plate,
  }) as CSSProperties;

/**
 * The study's colours on the reel and on the root, where the site's frame
 * (its header and sound corner, outside the reel) picks them up too.
 */
function applyColors(els: readonly HTMLElement[], c: CaseStudyColors) {
  for (const el of els) {
    for (const [k, v] of Object.entries(colorVars(c))) el.style.setProperty(k, String(v));
    el.style.setProperty("--reel-page", c.bg);
  }
}

function clearColors(el: HTMLElement) {
  for (const k of [
    ...Object.keys(colorVars({ bg: "#000", text: "#000", highlight: "#000", plate: "#000" })),
    "--reel-page",
  ]) {
    el.style.removeProperty(k);
  }
}

function Card({ card }: Readonly<{ card: ReelCard }>) {
  return (
    <article
      id={card.id}
      className={styles.card}
      data-size={card.size}
      data-reel-item=""
      data-reel-card=""
      data-stage={card.stage}
    >
      <p className={styles.cardLabel}>
        <span>{card.number}</span>
        <span>{card.label}</span>
      </p>
      <h2 className={styles.cardTitle}>{card.title}</h2>
      {card.metric ? (
        <p className={styles.metric}>
          <span>{card.metric.value}</span> {card.metric.label}
        </p>
      ) : null}
      <div className={styles.cardBody}>
        {card.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {card.points.length ? (
          <ul>
            {card.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        ) : null}
        {card.quote ? (
          <blockquote>
            <p>{card.quote.text}</p>
            {card.quote.attribution ? <footer>{card.quote.attribution}</footer> : null}
          </blockquote>
        ) : null}
      </div>
      {card.notes.map(([label, text]) => (
        <div key={label} className={styles.note}>
          <p className={styles.noteLabel}>{label}</p>
          <p>{text}</p>
        </div>
      ))}
    </article>
  );
}

function Frame({
  frame,
  refFn,
}: Readonly<{ frame: ReelFrame; refFn: (el: HTMLDivElement | null) => void }>) {
  return (
    <div
      ref={refFn}
      className={styles.frame}
      role="img"
      aria-label={frame.label}
      data-reel-item=""
      data-full={frame.full ? "" : undefined}
      style={
        {
          "--aspect": frame.aspect,
          "--aspect-phone": frame.mobileAspect ?? (frame.full ? 1 : Math.max(frame.aspect, 0.8)),
        } as CSSProperties
      }
    />
  );
}

export type CaseStudyReelProps = Readonly<{
  slug: string;
  intro: ReelIntro;
  items: readonly ReelItem[];
  colors: CaseStudyColors;
  next?: ReelNext;
}>;

export function CaseStudyReel({ slug, intro, items, colors, next }: CaseStudyReelProps) {
  const router = useRouter();
  const [showLoader] = useState(() => !mountedBefore);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const leaves = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const nextRef = useRef<HTMLAnchorElement>(null);
  const nextBar = useRef<HTMLSpanElement>(null);
  const loader = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const frameEls = useRef(new Map<string, HTMLDivElement>());
  const engine = useRef<ReelEngine | null>(null);

  useEffect(() => {
    mountedBefore = true;
    const el = root.current;
    if (!el || !canvas.current || !leaves.current || !track.current || !introRef.current) return;
    const frames = items
      .filter((i): i is ReelFrame => i.type === "frame")
      .map((f) => ({
        el: frameEls.current.get(f.key)!,
        spec: f.spec,
        mobile: f.mobile,
        full: f.full,
      }))
      .filter((f) => f.el);
    engine.current = createReelEngine({
      root: el,
      track: track.current,
      canvas: canvas.current,
      leaves: leaves.current,
      intro: introRef.current,
      hint: hint.current,
      next: nextRef.current,
      nextBar: nextBar.current,
      loader: loader.current,
      count: count.current,
      cards: [...el.querySelectorAll<HTMLElement>("[data-reel-card]")],
      frames,
      colors,
      nextColors: next?.colors,
      onNextInView: (inView) => {
        applyColors([el, document.documentElement], inView && next ? next.colors : colors);
      },
      onCarry: () => {
        if (!next) return;
        // The next study's colours stay on the root across the route change, so nothing flashes.
        applyColors([document.documentElement], next.colors);
        carrying = true;
        router.push(next.href, { scroll: false });
      },
    });
    let carrying = false;
    applyColors([document.documentElement], colors);
    if (next) router.prefetch(next.href);
    return () => {
      engine.current?.destroy();
      engine.current = null;
      if (!carrying) clearColors(document.documentElement);
    };
  }, [slug, items, colors, next, router]);

  const firstFrame = items.find((i): i is ReelFrame => i.type === "frame");

  return (
    <div ref={root} className={styles.reel} style={colorVars(colors)} data-case-reel="">
      <canvas ref={canvas} className={styles.gl} aria-hidden="true" />
      <div ref={leaves} className={styles.leaves} aria-hidden="true" />

      <div className={styles.view}>
        <div ref={track} className={styles.track}>
          <section ref={introRef} className={styles.intro} aria-labelledby="reel-title">
            <p className={styles.meta}>{intro.meta}</p>
            <h1 id="reel-title" className={styles.title}>
              {intro.title}
            </h1>
            <div className={styles.lead}>
              {intro.lead.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className={styles.lists}>
              {intro.lists.map((list) => (
                <div key={list.title}>
                  <p className={styles.listTitle}>{list.title}</p>
                  <ul>
                    {list.rows.map((row) => (
                      <li key={row}>{row}</li>
                    ))}
                  </ul>
                </div>
              ))}
              {intro.link ? (
                <div>
                  <p className={styles.listTitle}>Links</p>
                  <a
                    className={styles.textLink}
                    href={intro.link.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {intro.link.label}
                  </a>
                </div>
              ) : null}
            </div>
            {firstFrame ? (
              <div className={styles.ctaRow}>
                <FrameButton
                  label={intro.cta}
                  onClick={() => {
                    const el = frameEls.current.get(firstFrame.key);
                    if (el) engine.current?.scrollTo(el);
                  }}
                />
              </div>
            ) : null}
          </section>

          {items.map((item) =>
            item.type === "card" ? (
              <Card key={item.key} card={item} />
            ) : (
              <Frame
                key={item.key}
                frame={item}
                refFn={(el) => {
                  if (el) frameEls.current.set(item.key, el);
                  else frameEls.current.delete(item.key);
                }}
              />
            ),
          )}

          {next ? (
            <Link
              ref={nextRef}
              href={next.href}
              className={styles.next}
              style={
                {
                  "--next-bg": next.colors.bg,
                  "--next-text": next.colors.text,
                  "--next-hl": next.colors.highlight,
                } as CSSProperties
              }
              data-reel-item=""
            >
              <span className={styles.nextLabel}>Next case study</span>
              <span className={styles.nextTitle}>{next.title}</span>
              <span className={styles.nextTrack} aria-hidden="true">
                <span ref={nextBar} />
              </span>
              <span className={styles.nextHint} aria-hidden="true">
                Keep scrolling
              </span>
            </Link>
          ) : null}
        </div>
      </div>

      <p ref={hint} className={styles.hint} aria-hidden="true">
        Scroll to explore <span>→</span>
      </p>

      {showLoader ? (
        <div ref={loader} className={styles.loader} data-reel-loader="" aria-hidden="true">
          <span className={styles.loaderBar} />
          <span ref={count} className={styles.loaderCount}>
            000
          </span>
        </div>
      ) : null}
      <noscript>
        <style>{"[data-reel-loader]{display:none}"}</style>
      </noscript>
    </div>
  );
}
