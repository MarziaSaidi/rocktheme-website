"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode, Ref } from "react";

import { useGalleryPause } from "./motion";
import styles from "./PieceShell.module.css";
import type { PieceStageProps } from "./pieceStages";

/** Words in a piece's sentence that also do what they say, for a keyboard or a screen reader. */
export function Do(props: Readonly<ComponentProps<"button">>) {
  return <button type="button" className={styles.do} {...props} />;
}

function PauseControl() {
  const [paused, setPaused] = useGalleryPause();
  return (
    <button type="button" className={styles.quiet} data-pause="" onClick={() => setPaused(!paused)}>
      {/* Both words hold the width, so the row does not shift. */}
      <span aria-hidden={paused} data-off={paused || undefined}>
        Pause
      </span>
      <span aria-hidden={!paused} data-off={!paused || undefined}>
        Play
      </span>
    </button>
  );
}

/**
 * What stands around a live piece. The piece itself is the interface, so there
 * is no toolbar: its name, one sentence that says how to play, and the ways on.
 */
export function PieceShell({
  title,
  href,
  made,
  next,
  play,
  hint,
  className,
  children,
}: PieceStageProps &
  Readonly<{
    title: string;
    href: string;
    /** How to play, in one or two short sentences, with `Do` for the verbs. */
    play: ReactNode;
    /** The word that follows the mouse over something you can touch. */
    hint?: Ref<HTMLSpanElement>;
    /** The piece's own background, on its own page. */
    className?: string;
    children: ReactNode;
  }>) {
  const inGallery = Boolean(made);
  const Title = inGallery ? "h2" : "h1";

  return (
    <section
      className={inGallery ? styles.piece : `${styles.stage} ${className ?? ""}`}
      data-case-reel={inGallery ? undefined : ""}
      aria-labelledby="piece-title"
    >
      {children}
      <span ref={hint} className={styles.hint} aria-hidden="true" />
      <div className={styles.words}>
        <Title id="piece-title" className={styles.title}>
          {title}
        </Title>
        <p className={styles.play}>{play}</p>
        <div className={styles.ways}>
          {inGallery ? (
            <>
              {made}
              <Link className={styles.quiet} href={href} aria-label={`Open ${title} full screen`}>
                Full screen
              </Link>
              <PauseControl />
            </>
          ) : (
            <>
              <Link className={styles.quiet} href="/work/playground">
                Back to Playground
              </Link>
              {next ? (
                <Link className={styles.quiet} href={next.href}>
                  Next: {next.title}
                </Link>
              ) : null}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
