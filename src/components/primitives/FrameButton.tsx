import Link from "next/link";
import type { ComponentProps, Ref } from "react";

import { DotArrow } from "./DotArrow";
import styles from "./FrameButton.module.css";

type Common = {
  /** The label, set in the frame's mono capitals. */
  label: string;
  /** Words for assistive technology only, after the label. */
  hiddenLabel?: string;
  /** On a phone, the full width and twice the height: the page's one way on. */
  fill?: boolean;
  /**
   * The site's way in: a set width with the label centred, stepping up from
   * desktop (240 x 40) to tablet (288 x 52) to phone (full width x 60).
   */
  large?: boolean;
  className?: string;
};

/** A link to a page, or, without `href`, a button that does something here. */
type FrameButtonProps = Readonly<
  | (Common &
      Omit<ComponentProps<typeof Link>, "children" | "className"> & {
        ref?: Ref<HTMLAnchorElement>;
      })
  | (Common &
      Omit<ComponentProps<"button">, "children" | "className"> & {
        href?: undefined;
        ref?: Ref<HTMLButtonElement>;
      })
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

function Content({ label, hiddenLabel }: Readonly<Pick<Common, "label" | "hiddenLabel">>) {
  return (
    <>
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
    </>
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
  large,
  className,
  ...rest
}: FrameButtonProps) {
  const shared = {
    className: className ? `${styles.button} ${className}` : styles.button,
    "data-fill": fill ? "" : undefined,
    "data-large": large ? "" : undefined,
  };
  const content = <Content label={label} hiddenLabel={hiddenLabel} />;

  return rest.href === undefined ? (
    <button type="button" {...(rest as ComponentProps<"button">)} {...shared}>
      {content}
    </button>
  ) : (
    <Link {...(rest as ComponentProps<typeof Link>)} {...shared}>
      {content}
    </Link>
  );
}
