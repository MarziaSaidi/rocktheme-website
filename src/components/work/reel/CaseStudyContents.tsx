"use client";

import { useId, useRef, useState } from "react";
import type { ReelCard } from "./reelItems";
import styles from "./CaseStudyContents.module.css";

export function CaseStudyContents({
  chapters,
  currentStage,
  onNavigate,
}: Readonly<{
  chapters: readonly ReelCard[];
  currentStage: string | null;
  onNavigate: (id: string) => void;
}>) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const index = Math.max(
    0,
    chapters.findIndex((chapter) => chapter.stage === currentStage),
  );
  const current = chapters[index];
  if (!current) return null;

  return (
    <nav className={styles.contents} aria-label="Case study contents" data-reel-menu="">
      <button
        ref={trigger}
        className={styles.trigger}
        popoverTarget={id}
        aria-expanded={open}
        aria-controls={id}
        aria-label={`Open contents. Current section: ${current.label}`}
      >
        <svg className={styles.listIcon} viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M7 5h10M7 10h10M7 15h10M3 5h.01M3 10h.01M3 15h.01" />
        </svg>
        <span>{current.label}</span>
        <span className={styles.position} aria-hidden="true">
          {String(index + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
        </span>
        <svg className={styles.chevron} viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      <div
        ref={panel}
        id={id}
        popover="auto"
        className={styles.panel}
        onKeyDown={(event) => {
          if (event.metaKey || event.ctrlKey || event.altKey) return;
          if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
          const links = [...(panel.current?.querySelectorAll<HTMLAnchorElement>("a") ?? [])];
          if (!links.length) return;
          event.preventDefault();
          const focused = links.indexOf(document.activeElement as HTMLAnchorElement);
          const next =
            event.key === "Home"
              ? 0
              : event.key === "End"
                ? links.length - 1
                : (focused + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
          links[next]?.focus();
        }}
        onToggle={(event) => {
          const opening = event.newState === "open";
          setOpen(opening);
          if (opening)
            panel.current?.querySelector<HTMLAnchorElement>('[aria-current="location"]')?.focus();
        }}
      >
        <div className={styles.heading}>
          <p>On this page</p>
          <button
            className={styles.close}
            aria-label="Close contents"
            onClick={() => {
              panel.current?.hidePopover();
              trigger.current?.focus();
            }}
          >
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="m4 4 8 8M12 4l-8 8" />
            </svg>
          </button>
        </div>
        <ol>
          {chapters.map((chapter, chapterIndex) => (
            <li key={chapter.stage}>
              <a
                href={`#${chapter.id}`}
                aria-current={chapterIndex === index ? "location" : undefined}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  panel.current?.hidePopover();
                  onNavigate(chapter.id);
                }}
              >
                <span className={styles.number} aria-hidden="true">
                  {String(chapterIndex + 1).padStart(2, "0")}
                </span>
                <span>{chapter.label}</span>
                {chapterIndex === index ? (
                  <svg className={styles.check} viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="m3 8 3 3 7-7" />
                  </svg>
                ) : null}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
