"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { CaseStudyColors } from "@/content/projects";
import { isCaseFlight, landCaseFlight } from "@/motion/caseFlight";

import { createReelEngine, type ReelEngine } from "./reelEngine";
import type {
  ReelAbout,
  ReelCard,
  ReelFaq,
  ReelFrame,
  ReelIntro,
  ReelItem,
  ReelNext,
} from "./reelItems";

import styles from "./CaseStudyReel.module.css";
import { StudyExplorer } from "./StudyExplorer";

/** The counting loader opens a hard load only; moving between studies never shows it. */
let mountedBefore = false;
// Remember actual forward visits as well as the registry's default order.
const previousVisits = new Map<string, ReelNext>();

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

const frameAction = (frame: ReelFrame) => {
  if (frame.spec.kind === "video") return "Watch demo";
  if (frame.spec.shots.some((shot) => shot.label === "Before")) return "Compare designs";
  if (frame.annotations?.length) return "View annotated screen";
  return frame.spec.shots.length > 1 ? "View screens" : "View full screen";
};

/** A chapter as one list: a title opens its text below; one entry is open at a time. */
function Faq({ faq }: Readonly<{ faq: ReelFaq }>) {
  const [open, setOpen] = useState(0);
  return (
    <section
      id={faq.id}
      className={`${styles.card} ${styles.faq}`}
      data-reel-item=""
      data-reel-card=""
      data-stage={faq.stage}
      data-anchor-aliases={faq.anchorAliases?.join(" ")}
    >
      <p className={styles.cardLabel}>
        <span>{faq.number}</span>
        <span>{faq.label}</span>
      </p>
      <div className={styles.faqList}>
        {faq.entries.map((entry, i) => {
          const isOpen = i === open;
          const panel = `${faq.key}-${entry.id}`;
          return (
            <div key={entry.id} className={styles.faqEntry} data-open={isOpen ? "" : undefined}>
              <h2 className={styles.faqHeading}>
                <button
                  type="button"
                  className={styles.faqButton}
                  aria-expanded={isOpen}
                  aria-controls={panel}
                  onClick={() => setOpen(i)}
                >
                  <span>{entry.title}</span>
                  <span className={styles.faqIcon} aria-hidden="true" />
                </button>
              </h2>
              <div id={panel} className={styles.faqPanel} inert={!isOpen}>
                <div>
                  {entry.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Card({
  card,
  frame,
  onExplore,
  onViewScreen,
}: Readonly<{
  card: ReelCard;
  frame?: ReelFrame;
  onExplore: () => void;
  onViewScreen: () => void;
}>) {
  return (
    <article
      id={card.id}
      className={styles.card}
      data-size={card.size}
      data-text-only={card.textOnly ? "" : undefined}
      data-reel-item=""
      data-reel-card=""
      data-stage={card.stage}
      data-anchor-aliases={card.anchorAliases?.join(" ")}
    >
      <p className={styles.cardLabel}>
        {card.part && card.part > 1 ? (
          <>
            {/* Later stories in a chapter: the chapter is named once, on its first card. */}
            <span>
              {card.number}.{card.part}
            </span>
            <span className={styles.srOnly}>{card.label}</span>
          </>
        ) : (
          <>
            <span>{card.number}</span>
            <span>{card.label}</span>
          </>
        )}
      </p>
      <h2 className={styles.cardTitle} tabIndex={-1}>
        {card.title}
      </h2>
      {card.metric ? (
        <p className={styles.metric}>
          <span>{card.metric.value}</span> {card.metric.label}
        </p>
      ) : null}
      <div className={styles.cardBody}>
        {card.summary ? <p>{card.summary}</p> : null}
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
      <div className={styles.cardActions}>
        {frame ? (
          <button className={styles.viewScreen} onClick={onViewScreen} aria-haspopup="dialog">
            {frameAction(frame)}
            <span className={styles.srOnly}>: {card.title}</span>
          </button>
        ) : null}
        {card.notes.length || card.body.join(" ") !== card.summary ? (
          <button className={styles.readMore} onClick={onExplore} aria-haspopup="dialog">
            Design details<span className={styles.srOnly}> about {card.title}</span>{" "}
            <span aria-hidden="true">+</span>
          </button>
        ) : null}
      </div>
    </article>
  );
}

function ProjectAbout({ about }: Readonly<{ about: ReelAbout }>) {
  return (
    <section
      id="about-project"
      className={styles.projectAbout}
      aria-labelledby="about-project-title"
      data-reel-item=""
      data-reel-card=""
      data-stage="about-project"
    >
      <h2 id="about-project-title" className={styles.aboutTitle} tabIndex={-1}>
        About the project
      </h2>
      <div className={styles.aboutColumns}>
        <div className={styles.aboutCopy}>
          <p>{about.description}</p>
          <h3>My role</h3>
          <p>{about.contribution}</p>
        </div>
        <dl className={styles.aboutFacts}>
          {about.facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Frame({
  frame,
  paired,
  refFn,
  onExplore,
}: Readonly<{
  frame: ReelFrame;
  /** A story card above already offers this frame's action. */
  paired: boolean;
  refFn: (el: HTMLDivElement | null) => void;
  onExplore: () => void;
}>) {
  const [inView, setInView] = useState(false);
  const box = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    // Only touch screens need this: a mouse shows the action on hover instead.
    if (!box.current || matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView((entry?.intersectionRatio ?? 0) >= 0.6),
      { threshold: [0, 0.6, 1] },
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={(el) => {
        box.current = el;
        refFn(el);
      }}
      className={styles.frame}
      data-in-view={inView ? "" : undefined}
      role="group"
      aria-label={frame.spec.kind === "row" && frame.spec.product ? frame.label : frame.title ?? frame.label}
      data-reel-item=""
      data-full={frame.full ? "" : undefined}
      data-product-frame={frame.spec.kind === "row" && frame.spec.product ? "" : undefined}
      data-paired={paired ? "" : undefined}
      style={
        {
          "--aspect": frame.aspect,
          "--aspect-phone": frame.mobileAspect ?? (frame.full ? 1 : Math.max(frame.aspect, 0.8)),
        } as CSSProperties
      }
    >
      <button className={styles.exploreButton} onClick={onExplore} aria-haspopup="dialog">
        <span aria-hidden="true">+</span> {frameAction(frame)}
        <span className={styles.srOnly}>: {frame.title ?? frame.label}</span>
      </button>
    </div>
  );
}

export type CaseStudyReelProps = Readonly<{
  slug: string;
  intro: ReelIntro;
  items: readonly ReelItem[];
  colors: CaseStudyColors;
  next?: ReelNext;
  previous?: ReelNext;
}>;

export function CaseStudyReel({
  slug,
  intro,
  items,
  colors,
  next,
  previous: defaultPrevious,
}: CaseStudyReelProps) {
  const router = useRouter();
  const isSurvue = slug === "survue";
  const [previous] = useState(() => previousVisits.get(`/work/${slug}`) ?? defaultPrevious);
  const [showLoader] = useState(() => !mountedBefore && !isCaseFlight(`/work/${slug}`));
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const nextRef = useRef<HTMLAnchorElement>(null);
  const nextBar = useRef<HTMLSpanElement>(null);
  const previousRef = useRef<HTMLAnchorElement>(null);
  const previousBar = useRef<HTMLSpanElement>(null);
  const loader = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const frameEls = useRef(new Map<string, HTMLDivElement>());
  const engine = useRef<ReelEngine | null>(null);
  const [exploring, setExploring] = useState<ReelCard | ReelFrame | null>(null);

  useEffect(() => {
    mountedBefore = true;
    const el = root.current;
    if (!el || !canvas.current || !track.current || !introRef.current) return;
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
      intro: introRef.current,
      hint: hint.current,
      next: nextRef.current,
      nextBar: nextBar.current,
      previous: previousRef.current,
      previousBar: previousBar.current,
      loader: loader.current,
      count: count.current,
      cards: [...el.querySelectorAll<HTMLElement>("[data-reel-card]")],
      frames,
      colors,
      steadyEvidence: isSurvue,
      nextColors: next?.colors,
      onLanded: isCaseFlight(`/work/${slug}`) ? landCaseFlight : undefined,
      onBoundaryInView: (boundary) => {
        const adjacent =
          boundary === "next" ? next : boundary === "previous" ? previous : undefined;
        applyColors([el, document.documentElement], adjacent?.colors ?? colors);
      },
      onCarry: (direction) => {
        const adjacent = direction === "next" ? next : previous;
        if (!adjacent) return;
        if (direction === "next")
          previousVisits.set(adjacent.href, { title: intro.title, href: `/work/${slug}`, colors });
        applyColors([document.documentElement], adjacent.colors);
        carrying = true;
        router.push(direction === "previous" ? `${adjacent.href}#reel-end` : adjacent.href, {
          scroll: false,
        });
      },
    });
    let carrying = false;
    applyColors([el, document.documentElement], colors);
    if (next) router.prefetch(next.href);
    if (previous) router.prefetch(previous.href);
    return () => {
      engine.current?.destroy();
      engine.current = null;
      if (!carrying) clearColors(document.documentElement);
    };
  }, [slug, intro.title, items, colors, next, previous, router, isSurvue]);

  return (
    <div
      ref={root}
      className={styles.reel}
      style={colorVars(colors)}
      data-case-reel=""
      data-survue={isSurvue ? "" : undefined}
    >
      <canvas ref={canvas} className={styles.gl} aria-hidden="true" />

      <div className={styles.view}>
        <div ref={track} className={styles.track}>
          {previous ? (
            <Link
              ref={previousRef}
              href={`${previous.href}#reel-end`}
              scroll={false}
              className={`${styles.next} ${styles.previous}`}
              style={
                {
                  "--next-bg": previous.colors.bg,
                  "--next-text": previous.colors.text,
                  "--next-hl": previous.colors.highlight,
                } as CSSProperties
              }
              data-reel-previous=""
            >
              <span className={styles.nextLabel}>Previous case study</span>
              <span className={styles.nextTitle}>{previous.title}</span>
              <span className={`${styles.nextTrack} ${styles.previousTrack}`} aria-hidden="true">
                <span ref={previousBar} />
              </span>
              <span className={styles.nextHint} aria-hidden="true">
                Keep scrolling back
              </span>
            </Link>
          ) : null}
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
            {isSurvue ? (
              <nav className={styles.survueChapters} aria-label="Jump to case study section">
                <p className={styles.listTitle}>Jump to</p>
                <ul>
                  {[
                    ["distance-and-risk", "Riding decisions"],
                    ["unreliable-signal", "Device failures"],
                    ["around-the-ride", "Device pairing"],
                    ["whole-product", "My contribution"],
                  ].map(([id, label]) => (
                    <li key={id}>
                      <a
                        href={`#${id}`}
                        onClick={(event) => {
                          const target = root.current?.querySelector<HTMLElement>(`#${id}`);
                          if (
                            !target ||
                            !engine.current ||
                            event.metaKey ||
                            event.ctrlKey ||
                            event.shiftKey ||
                            event.altKey
                          ) return;
                          event.preventDefault();
                          target.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
                          engine.current.scrollTo(target);
                          window.history.replaceState(window.history.state, "", `#${id}`);
                        }}
                      >
                        {label}
                        <span aria-hidden="true">→</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
          </section>

          {items.map((item) =>
            item.type === "card" ? (
              <Card
                key={item.key}
                card={item}
                frame={items.find(
                  (f): f is ReelFrame => f.type === "frame" && f.key === `frame-${item.id}`,
                )}
                onExplore={() => setExploring(item)}
                onViewScreen={() => {
                  const frame = items.find(
                    (f): f is ReelFrame => f.type === "frame" && f.key === `frame-${item.id}`,
                  );
                  if (frame) setExploring(frame);
                }}
              />
            ) : item.type === "about" ? (
              <ProjectAbout key={item.key} about={item} />
            ) : item.type === "faq" ? (
              <Faq key={item.key} faq={item} />
            ) : (
              <Frame
                key={item.key}
                frame={item}
                paired={items.some((c) => c.type === "card" && item.key === `frame-${c.id}`)}
                onExplore={() => setExploring(item)}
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
              scroll={false}
              onNavigate={() =>
                previousVisits.set(next.href, { title: intro.title, href: `/work/${slug}`, colors })
              }
              className={styles.next}
              style={
                {
                  "--next-bg": next.colors.bg,
                  "--next-text": next.colors.text,
                  "--next-hl": next.colors.highlight,
                } as CSSProperties
              }
              data-reel-item=""
              data-reel-next=""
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
      {exploring ? (
        <StudyExplorer
          key={exploring.key}
          item={exploring}
          style={colorVars(colors)}
          largeEvidence={isSurvue}
          onClose={() => setExploring(null)}
        />
      ) : null}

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
