"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";

import { DotArrow } from "@/components/primitives/DotArrow";
import { siteContent } from "@/content/site/siteContent";

import styles from "./SiteHeader.module.css";

/**
 * The header's words that change with the page. On the Work index, the role
 * beside the name; over the index, "Index". The About page needs no label:
 * the nav already marks it, and the page says who it is about.
 * A case study has only the way back to the index at the top right, styled as
 * the entry gate's "Enter".
 */
export function HeaderPlace() {
  const pathname = usePathname();
  const onIndex = pathname === "/";
  const onStudy = pathname.startsWith("/work/");
  const label = onIndex ? "Index" : null;
  const role = siteContent.role.split(" and ");

  return (
    <>
      {onIndex ? (
        <p className={styles.role} style={{ "--nav-index": 1 } as CSSProperties}>
          {role.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      ) : null}
      {label ? (
        <p key={label} className={styles.label} style={{ "--nav-index": 2 } as CSSProperties}>
          {label}
        </p>
      ) : null}
      {onStudy ? (
        <Link className={styles.toIndex} href="/" style={{ "--nav-index": 4 } as CSSProperties}>
          To index
          <DotArrow className={styles.toIndexArrow} />
        </Link>
      ) : null}
    </>
  );
}
