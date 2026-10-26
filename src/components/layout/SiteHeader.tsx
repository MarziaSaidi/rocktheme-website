import Link from "next/link";
import type { CSSProperties } from "react";

import { siteContent } from "@/content/site/siteContent";
import { DecodeText } from "@/motion/DecodeText";

import { HeaderPlace } from "./HeaderPlace";
import { MobileMenu } from "./MobileMenu";
import { PrimaryNav } from "./PrimaryNav";

import styles from "./SiteHeader.module.css";

/** The version this frame of the site is. */
const VERSION = "V-001";

/**
 * The frame's top and side (docs/typography-motion-system.md, Navigation).
 *
 * On twelve columns: the version and the name, stacked, in the first; what
 * the page is about in the third and eighth (HeaderPlace); availability in
 * the tenth. Work and About stand at the left edge's middle (PrimaryNav). The
 * foot is each page's own, and the sound button stands apart (FrameSound).
 * A phone keeps the version, the name and a menu button.
 */
export function SiteHeader() {
  const [first, ...rest] = siteContent.name.split(" ");

  return (
    <header className={styles.header} data-site-header="">
      <div className={styles.scrim} aria-hidden="true" />

      <p className={styles.version} style={{ "--nav-index": 0 } as CSSProperties}>
        {VERSION}
      </p>

      <Link
        className={styles.wordmark}
        href="/"
        aria-label={siteContent.name}
        style={{ "--nav-index": 0 } as CSSProperties}
      >
        <span aria-hidden="true">{first}</span>
        <span aria-hidden="true">{rest.join(" ")}</span>
      </Link>

      <HeaderPlace />

      <p className={styles.availability} style={{ "--nav-index": 3 } as CSSProperties}>
        <DecodeText text={siteContent.availability.label} />
      </p>

      <PrimaryNav />

      <MobileMenu
        toggleClassName={styles.menu}
        toggleStyle={{ "--nav-index": 1 } as CSSProperties}
      />
    </header>
  );
}
