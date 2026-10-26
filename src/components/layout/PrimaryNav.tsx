"use client";

import Link from "next/link";
import { useEffect, type CSSProperties } from "react";

import { DotArrow } from "@/components/primitives/DotArrow";
import { siteContent } from "@/content/site/siteContent";
import { useCurrentPlace } from "@/motion/useCurrentPlace";
import { watchWorkLinks } from "@/motion/workChannel";

import styles from "./SiteHeader.module.css";

/**
 * The frame's section links (docs/typography-motion-system.md, Navigation):
 * Work and About, stacked at the middle of the left edge. The current one is
 * lit, with the three-dot arrow before it; the other is dimmed. A case study
 * belongs to Work. The current link carries `aria-current="location"`.
 */
export function PrimaryNav() {
  const { current } = useCurrentPlace();

  // A keyboard visitor following a link to Selected Work arrives on a project.
  useEffect(() => watchWorkLinks(), []);

  return (
    <nav className={styles.nav} aria-label="Primary">
      <ul className={styles.navList}>
        {siteContent.navigation.map((item, index) => (
          <li
            key={item.key}
            className={styles.navItem}
            style={{ "--nav-index": index + 1 } as CSSProperties}
          >
            <Link
              className={styles.navLink}
              href={item.href}
              aria-current={current === item.key ? "location" : undefined}
              // Work lands on the first project's details, whatever the input.
              data-work-entry={item.key === "selected-work" ? "" : undefined}
            >
              <DotArrow className={styles.navDots} />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
