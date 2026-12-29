"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Image from "next/image";
import type { ReelCard, ReelFrame } from "./reelItems";
import styles from "./CaseStudyReel.module.css";

const subscribeToViewport = (notify: () => void) => {
  const query = window.matchMedia("(max-width: 999px)");
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const isNarrowViewport = () => window.matchMedia("(max-width: 999px)").matches;
const serverViewport = () => false;

const subscribeToMotion = (notify: () => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const serverMotion = () => true;

/** Original evidence, with visitor-controlled states and authored pointers. */
export function StudyExplorer({
  item,
  onClose,
  style,
  largeEvidence = false,
}: Readonly<{
  item: ReelCard | ReelFrame;
  onClose: () => void;
  style?: CSSProperties;
  largeEvidence?: boolean;
}>) {
  const dialog = useRef<HTMLDialogElement>(null);
  const screenButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const [shotIndex, setShotIndex] = useState(
    item.type === "frame" ? (item.annotations?.[0]?.shot ?? 0) : 0,
  );
  const [active, setActive] = useState(0);
  const [enlarged, setEnlarged] = useState(false);
  const [showPointers, setShowPointers] = useState(true);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const frame = item.type === "frame" ? item : null;
  const narrow = useSyncExternalStore(subscribeToViewport, isNarrowViewport, serverViewport);
  const still = useSyncExternalStore(subscribeToMotion, prefersReducedMotion, serverMotion);
  // Authored pointers use the original image coordinates. Only substitute
  // an unannotated responsive asset, so those coordinates never drift.
  const mobileEvidence = narrow && frame?.mobile && !frame.annotations?.length;
  const spec = mobileEvidence ? frame.mobile : frame?.spec;
  const shots = spec && spec.kind !== "video" ? spec.shots : [];
  const shot = shots[shotIndex];
  const annotations = frame?.annotations?.filter((a) => (a.shot ?? 0) === shotIndex) ?? [];

  return (
    <dialog
      ref={dialog}
      className={styles.explorer}
      style={style}
      data-reel-dialog=""
      data-large-evidence={largeEvidence ? "" : undefined}
      data-reading={item.type === "card" ? "" : undefined}
      aria-labelledby="explorer-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
    >
      <div className={styles.explorerInner}>
        <header className={styles.explorerHeader}>
          <div>
            <p className={styles.noteLabel}>
              {item.type === "card" ? "Design details" : "Screen details"}
            </p>
            <h2 id="explorer-title">{item.title ?? "Explore the screen"}</h2>
          </div>
          <button
            className={styles.closeExplorer}
            onClick={() => dialog.current?.close()}
            aria-label="Close detail view"
          >
            Close <span aria-hidden="true">×</span>
          </button>
        </header>
        {item.type === "card" ? (
          <div className={styles.fullStory}>
            {item.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {item.notes.map(([label, text]) => (
              <section className={styles.note} key={label}>
                <h3 className={styles.noteLabel}>{label}</h3>
                <p>{text}</p>
              </section>
            ))}
          </div>
        ) : spec?.kind === "video" ? (
          <video
            className={styles.explorerVideo}
            controls
            playsInline
            preload="metadata"
            poster={spec.poster.src}
            aria-label={item.label}
          >
            <source src={spec.src} type="video/mp4" />
            Your browser cannot play this recording.
          </video>
        ) : shot ? (
          <>
            <div className={styles.explorerToolbar}>
              {shots.length > 1 ? (
                <div className={styles.screenChoices} role="group" aria-label="Choose a screen">
                  {shots.map((s, i) => (
                    <button
                      key={`${s.src}-${i}`}
                      ref={(el) => {
                        screenButtons.current[i] = el;
                      }}
                      aria-pressed={shotIndex === i}
                      onClick={() => {
                        setShotIndex(i);
                        setActive(0);
                      }}
                    >
                      {s.label ?? `Screen ${i + 1}`}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <div
              className={styles.explorerEvidence}
              data-annotated={frame?.annotations?.length ? "" : undefined}
            >
              <div
                className={styles.screenStage}
                data-mobile-evidence={mobileEvidence ? "" : undefined}
                data-enlarged={enlarged ? "" : undefined}
              >
                <div
                  className={styles.annotatedImage}
                  style={{ "--image-ratio": shot.width / shot.height } as CSSProperties}
                >
                  {shot.loop && !still ? (
                    <video
                      key={shot.loop}
                      src={shot.loop}
                      poster={shot.src}
                      width={shot.width}
                      height={shot.height}
                      autoPlay
                      muted
                      loop
                      playsInline
                      aria-label={shot.alt ?? item.label}
                    />
                  ) : (
                    <Image
                      src={shot.src}
                      alt={shot.alt ?? item.label}
                      width={shot.width}
                      height={shot.height}
                      unoptimized
                    />
                  )}
                  {showPointers
                    ? annotations.map((a, i) => (
                        <button
                          className={styles.pointer}
                          key={a.title}
                          style={{ left: `${a.x}%`, top: `${a.y}%` }}
                          aria-pressed={active === i}
                          aria-label={`${i + 1}. ${a.title}`}
                          aria-describedby={`annotation-${i}`}
                          onClick={() => setActive(i)}
                        >
                          <span>{i + 1}</span>
                        </button>
                      ))
                    : null}
                </div>
                <div className={styles.screenTools}>
                  {!mobileEvidence && !(largeEvidence && narrow) ? (
                    <button
                      className={styles.enlargeScreen}
                      aria-pressed={enlarged}
                      onClick={() => setEnlarged(!enlarged)}
                    >
                      {enlarged ? "Fit to view" : "Zoom in"}
                    </button>
                  ) : null}
                  {annotations.length ? (
                    <button
                      className={styles.pointerToggle}
                      aria-pressed={showPointers}
                      onClick={() => setShowPointers(!showPointers)}
                    >
                      {showPointers ? "Hide pointers" : "Show pointers"}
                    </button>
                  ) : null}
                </div>
              </div>
              {annotations.length ? (
                <aside className={styles.annotations} aria-label="Design decisions">
                  <p className={styles.noteLabel}>What changed and why</p>
                  <ol>
                    {annotations.map((a, i) => (
                      <li key={a.title} data-active={active === i ? "" : undefined}>
                        <button
                          onClick={() => setActive(i)}
                          aria-pressed={active === i}
                          aria-describedby={`annotation-${i}`}
                        >
                          <span aria-hidden="true">{i + 1}</span>
                          {a.title}
                        </button>
                        {active === i ? (
                          <p id={`annotation-${i}`}>{a.body}</p>
                        ) : (
                          <span id={`annotation-${i}`} className={styles.srOnly}>
                            {a.body}
                          </span>
                        )}
                      </li>
                    ))}
                  </ol>
                  <div className={styles.decisionNavigation}>
                    <button
                      aria-label="Previous decision"
                      disabled={active === 0}
                      onClick={() => setActive(active - 1)}
                    >
                      Previous
                    </button>
                    <span aria-live="polite">
                      {active + 1} of {annotations.length}
                      <span className={styles.srOnly}>
                        . {annotations[active]?.title}. {annotations[active]?.body}
                      </span>
                    </span>
                    <button
                      aria-label="Next decision"
                      disabled={active === annotations.length - 1}
                      onClick={() => setActive(active + 1)}
                    >
                      Next
                    </button>
                  </div>
                </aside>
              ) : frame?.annotations?.length ? (
                <aside className={styles.comparisonPrompt}>
                  <p className={styles.noteLabel}>Compare the designs</p>
                  <p>
                    This is the original screen. View the revision to see the annotated changes.
                  </p>
                  <button
                    className={styles.viewScreen}
                    onClick={() => {
                      const index = frame.annotations?.[0]?.shot ?? 0;
                      setShotIndex(index);
                      setActive(0);
                      screenButtons.current[index]?.focus();
                    }}
                  >
                    View changes
                  </button>
                </aside>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    </dialog>
  );
}
