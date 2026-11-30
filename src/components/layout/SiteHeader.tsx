import type { CSSProperties } from "react";

import { siteContent } from "@/content/site/siteContent";
import { DecodeText } from "@/motion/DecodeText";

import { HeaderPlace } from "./HeaderPlace";
import { HomeMark } from "./HomeMark";
import { MobileMenu } from "./MobileMenu";
import { PrimaryNav } from "./PrimaryNav";

import styles from "./SiteHeader.module.css";

/**
 * The frame's top and side (docs/typography-motion-system.md, Navigation).
 *
 * On twelve columns, along the top: the name, stacked, in the first; what
 * the page is about in the third and eighth (HeaderPlace); availability in
 * the tenth. Work and About stand at the left edge's middle (PrimaryNav). The
 * foot is each page's own, and the sound button stands apart (FrameSound).
 * A phone keeps the name and a menu button.
 */
export function SiteHeader() {
  return (
    <header className={styles.header} data-site-header="">
      <div className={styles.scrim} aria-hidden="true" />

      <HomeMark className={styles.wordmark} />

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
