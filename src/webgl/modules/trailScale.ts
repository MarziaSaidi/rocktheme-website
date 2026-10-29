import type { AnchorRects } from "./particleField";

/** Keep the desktop river's proportions when its two anchors are compressed. */
export function trailScale(width: number, height: number, anchors: AnchorRects) {
  const desktopSpread = height / 900;
  if (width >= 1280) return { spread: desktopSpread, travel: 1 };
  const heading = anchors.heading;
  const plane = anchors.plane;
  if (!heading || !plane) return { spread: desktopSpread, travel: 1 };
  const span =
    Math.max(heading.x + heading.width, plane.x + plane.width) - Math.min(heading.x, plane.x);
  const travel = Math.min(1, Math.max(1, span) / 900);
  return { spread: Math.min(desktopSpread, travel), travel };
}

/** Keep the authored right-to-left path from folding back when content stacks. */
export function responsiveTrailAnchors(width: number, anchors: AnchorRects): AnchorRects {
  if (width >= 1280 || !anchors.heading || !anchors.plane) return anchors;
  const { heading, plane } = anchors;
  const left = Math.min(heading.x, plane.x);
  const span = Math.max(heading.x + heading.width, plane.x + plane.width) - left;
  return {
    ...anchors,
    heading: { ...heading, x: left, width: span * 0.58 },
    plane: { ...plane, x: left + span * 0.66, width: span * 0.34 },
  };
}
