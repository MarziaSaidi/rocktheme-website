"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";

import type { CaseStudyColors } from "@/content/projects";
import { siteContent } from "@/content/site/siteContent";
import {
  getServerSoundState,
  getSoundState,
  setSoundState,
  subscribeSoundState,
  writeStoredPreference,
} from "@/sound/soundStore";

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

function applyColors(el: HTMLElement, c: CaseStudyColors) {
  for (const [k, v] of Object.entries(colorVars(c))) el.style.setProperty(k, String(v));
}

/** A label that rolls up on hover while its copy rolls in from below. */
function Roll({ children }: Readonly<{ children: string }>) {
  return (
    <span className={styles.roll}>
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

function SoundPill() {
  const state = useSyncExternalStore(subscribeSoundState, getSoundState, getServerSoundState);
  if (state.unsupported) return null;
  return (
    <button
      type="button"
      className={styles.round}
      data-sound-control=""
      aria-pressed={state.enabled}
      onClick={() => {
        const next = !state.enabled;
        setSoundState({ enabled: next });
        writeStoredPreference(next);
      }}
    >
      <span className={styles.srOnly}>Sound {state.enabled ? "on" : "off"}</span>
      <span className={styles.wave} aria-hidden="true" />
    </button>
  );
}

function ReelHeader() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent | PointerEvent) => {
      if (
        e instanceof KeyboardEvent
          ? e.key === "Escape"
          : !menuRef.current?.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", close);
    window.addEventListener("pointerdown", close);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", close);
    };
  }, [open]);

  const work =
    siteContent.navigation.find((n) => n.key === "selected-work") ?? siteContent.navigation[0]!;

  return (
    <header className={styles.head}>
      <Link className={styles.mark} href="/">
        {siteContent.name}
      </Link>
      <Link
        className={`${styles.pill} ${styles.pillLight} ${styles.back}`}
        href={work.href}
        data-work-entry=""
      >
        <svg className={styles.pillIcon} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M13 8H3m4-4L3 8l4 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        <Roll>{work.label}</Roll>
      </Link>
      <div className={styles.headRight} ref={menuRef}>
        <SoundPill />
        <a
          className={`${styles.pill} ${styles.pillDark}`}
          href={siteContent.email.href}
          data-contact-primary=""
        >
          <Roll>Let’s talk</Roll>
          <span className={styles.dot} aria-hidden="true" />
        </a>
        <button
          type="button"
          className={`${styles.pill} ${styles.pillLight}`}
          aria-expanded={open}
          aria-controls="reel-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <Roll>{open ? "Close" : "Menu"}</Roll>
          <span className={styles.dots} aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
        <nav
          id="reel-menu"
          className={styles.menu}
          data-open={open ? "" : undefined}
          data-reel-menu=""
          aria-label="Site"
          hidden={!open}
        >
          {siteContent.navigation.map((item) => (
            <Link
              key={item.key}
              className={styles.menuLink}
              href={item.href}
              onClick={() => setOpen(false)}
            >
              <Roll>{item.label}</Roll>
            </Link>
          ))}
          {[siteContent.email, siteContent.linkedIn, siteContent.github].map((link) => (
            <a
              key={link.label}
              className={styles.menuLink}
              href={link.href}
              {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              <Roll>{link.label}</Roll>
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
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
        applyColors(el, inView && next ? next.colors : colors);
        document.documentElement.style.setProperty(
          "--reel-page",
          (inView && next ? next.colors : colors).bg,
        );
      },
      onCarry: () => {
        if (!next) return;
        document.documentElement.style.setProperty("--reel-page", next.colors.bg);
        router.push(next.href, { scroll: false });
      },
    });
    document.documentElement.style.setProperty("--reel-page", colors.bg);
    if (next) router.prefetch(next.href);
    return () => {
      engine.current?.destroy();
      engine.current = null;
    };
  }, [slug, items, colors, next, router]);

  const firstFrame = items.find((i): i is ReelFrame => i.type === "frame");

  return (
    <div ref={root} className={styles.reel} style={colorVars(colors)} data-case-reel="">
      <canvas ref={canvas} className={styles.gl} aria-hidden="true" />
      <div ref={leaves} className={styles.leaves} aria-hidden="true" />
      <ReelHeader />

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
                <button
                  type="button"
                  className={styles.cta}
                  onClick={() => {
                    const el = frameEls.current.get(firstFrame.key);
                    if (el) engine.current?.scrollTo(el);
                  }}
                >
                  <span className={styles.ctaDot} aria-hidden="true" />
                  <svg className={styles.ctaArrow} viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M2 8h11m-4-4 4 4-4 4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                  </svg>
                  <span className={styles.ctaText}>{intro.cta}</span>
                </button>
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
