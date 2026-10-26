/** Which way the dots point. */
export type DotArrowDirection = "right" | "down" | "left" | "up";

const TURN: Record<DotArrowDirection, number> = { right: 0, down: 90, left: 180, up: 270 };

/**
 * The frame's arrow: three small rounded dots, two stacked and one beside
 * them, pointing the way. Used in the frame's buttons, beside the current
 * page in the side navigation, and before "Scroll down". Always decorative.
 */
export function DotArrow({
  direction = "right",
  className,
}: Readonly<{ direction?: DotArrowDirection; className?: string }>) {
  return (
    <svg
      className={className}
      width="6"
      height="6"
      viewBox="0 0 6 6"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      style={TURN[direction] ? { rotate: `${TURN[direction]}deg` } : undefined}
    >
      <rect rx="1" width="2" height="2" />
      <rect rx="1" x="3.4" y="2" width="2" height="2" />
      <rect rx="1" y="4" width="2" height="2" />
    </svg>
  );
}
