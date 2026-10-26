"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import { siteContent } from "@/content/site/siteContent";
import { useCurrentPlace } from "@/motion/useCurrentPlace";
import { SoundToggle } from "@/sound/SoundToggle";

import styles from "./MobileMenu.module.css";

/** Matches the header's phone breakpoint in SiteHeader.module.css. */
const PHONE_QUERY = "(max-width: 47.99rem)";

/**
 * Phone navigation: a dashed square in the header's corner, three lines that
 * cross into an X, opening a full-screen sheet: Work and About large, the
 * ways to reach me at the foot, and the sound button the desktop keeps in its
 * corner.
 *
 * While open, everything else on the page is inert and the document stops
 * scrolling, so focus and touch both stay inside the sheet.
 *
 * The sheet is position: fixed, so no ancestor may carry a transform or filter
 * (the header's reveal animation included); it would become the sheet's
 * containing block. That is why the reveal goes on the toggle, not a wrapper.
 */
type MobileMenuProps = Readonly<{
  /** The header's entrance reveal, applied to the toggle itself. */
  toggleClassName?: string;
  toggleStyle?: CSSProperties;
}>;

export function MobileMenu({ toggleClassName, toggleStyle }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  // The sheet marks where the camera is, as the desktop nav's lit line does.
  const { current } = useCurrentPlace();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;

    const header = buttonRef.current?.closest("header");
    const siblings = header?.parentElement
      ? Array.from(header.parentElement.children).filter(
          (element): element is HTMLElement => element !== header && element instanceof HTMLElement,
        )
      : [];

    siblings.forEach((element) => (element.inert = true));
    document.documentElement.dataset.menuOpen = "";
    firstLinkRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    // Rotating a tablet or widening a window past the breakpoint hides the
    // toggle, so the sheet must not stay open behind the desktop header.
    const phone = window.matchMedia(PHONE_QUERY);
    const onBreakpoint = () => {
      if (!phone.matches) setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    phone.addEventListener("change", onBreakpoint);

    return () => {
      siblings.forEach((element) => (element.inert = false));
      delete document.documentElement.dataset.menuOpen;
      window.removeEventListener("keydown", onKeyDown);
      phone.removeEventListener("change", onBreakpoint);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={toggleClassName ? `${styles.toggle} ${toggleClassName}` : styles.toggle}
        style={toggleStyle}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
      >
        <svg className={styles.icon} viewBox="0 0 56 56" fill="none" aria-hidden="true">
          <rect className={styles.square} x="0.5" y="0.5" width="55" height="55" />
          <line className={styles.line} x1="20" y1="23.5" x2="36" y2="23.5" />
          <line className={styles.line} x1="20" y1="27.5" x2="36" y2="27.5" />
          <line className={styles.line} x1="20" y1="31.5" x2="36" y2="31.5" />
        </svg>
      </button>

      <div id={panelId} className={styles.panel} data-open={open ? "" : undefined} inert={!open}>
        <nav className={styles.nav} aria-label="Primary">
          <ol className={styles.list}>
            {siteContent.navigation.map((item, index) => (
              <li
                key={item.key}
                className={styles.item}
                style={{ "--item-index": index } as CSSProperties}
              >
                <Link
                  ref={index === 0 ? firstLinkRef : undefined}
                  className={styles.link}
                  href={item.href}
                  aria-current={current === item.key ? "location" : undefined}
                  // Work lands on the first project's details (MonolithGallery).
                  data-work-entry={item.key === "selected-work" ? "" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <div
          className={styles.footer}
          style={{ "--item-index": siteContent.navigation.length } as CSSProperties}
        >
          <ul className={styles.contact} aria-label="Contact and profiles">
            {[siteContent.email, siteContent.linkedIn, siteContent.github].map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  {...(link.href.startsWith("mailto:")
                    ? {}
                    : { target: "_blank", rel: "noreferrer" })}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <SoundToggle />
        </div>
      </div>
    </>
  );
}
