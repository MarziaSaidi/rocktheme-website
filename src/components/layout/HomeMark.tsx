"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties, MouseEvent } from "react";

import { siteContent } from "@/content/site/siteContent";
import { glideTo } from "@/motion/glide";

/**
 * The name in the header's corner, and where it leads from each page: from a
 * case study, the Work index; on the About page, back up to its hero. Nothing
 * reached from inside the site plays the arch entrance again (SiteEntry).
 */
export function HomeMark({ className }: Readonly<{ className?: string }>) {
  const pathname = usePathname();
  const onAbout = pathname === "/about";
  const [first, ...rest] = siteContent.name.split(" ");

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onAbout || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) window.scrollTo({ top: 0, behavior: "instant" });
    else glideTo(0);
  };

  return (
    <Link
      className={className}
      href={onAbout ? "/about" : "/"}
      aria-label={siteContent.name}
      style={{ "--nav-index": 0 } as CSSProperties}
      onClick={onClick}
    >
      <span aria-hidden="true">{first}</span>
      <span aria-hidden="true">{rest.join(" ")}</span>
    </Link>
  );
}
