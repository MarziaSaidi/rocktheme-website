import Link from "next/link";
import type { ComponentProps, Ref } from "react";

import { DotArrow } from "./DotArrow";
import styles from "./FrameButton.module.css";

type FrameButtonProps = Readonly<
  Omit<ComponentProps<typeof Link>, "children" | "className"> & {
    /** The label, set in the frame's mono capitals. */
    label: string;
    /** Words for assistive technology only, after the label. */
    hiddenLabel?: string;
    /** On a phone, the full width and twice the height: the page's one way on. */
    fill?: boolean;
    className?: string;
    ref?: Ref<HTMLAnchorElement>;
  }
>;

/** The arrow's cell: the dots, behind a dashed divider on the side facing the label. */
function Cell({ side }: Readonly<{ side: "before" | "after" }>) {
  return (
    <span className={side === "before" ? styles.before : styles.after} aria-hidden="true">
      <svg className={styles.divider} viewBox="0 0 1 28" preserveAspectRatio="none">
        <line x1="0.5" y1="1" x2="0.5" y2="27" />
      </svg>
      <DotArrow className={styles.dots} />
    </span>
  );
}

/**
 * The frame's button: a dashed outline, the label in mono capitals, and the
 * three-dot arrow in a cell of its own. Hovered, the outline turns solid and
 * the label and arrow slide one cell along, a second arrow arriving from the
 * left as the first leaves on the right.
 */
export function FrameButton({
  label,
  hiddenLabel,
  fill,
  className,
  ref,
  ...link
}: FrameButtonProps) {
  return (
    <Link
      ref={ref}
      className={className ? `${styles.button} ${className}` : styles.button}
      data-fill={fill ? "" : undefined}
      {...link}
    >
      <span className={styles.outline} aria-hidden="true">
        <svg>
          <rect className={styles.dashed} width="100%" height="100%" />
          <rect className={styles.solid} width="100%" height="100%" />
        </svg>
      </span>
      <Cell side="before" />
      <span className={styles.label}>
        {label}
        {hiddenLabel ? <span className={styles.hidden}>{hiddenLabel}</span> : null}
      </span>
      <Cell side="after" />
    </Link>
  );
}
