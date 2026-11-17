import type { CaseStudyColors, Project } from "./project.types";

type Hex = `#${string}`;

const channels = (hex: Hex): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

const toHex = (rgb: readonly number[]): Hex =>
  `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;

/** `amount` of `a` over `b`, in sRGB. */
const mix = (a: Hex, b: Hex, amount: number): Hex => {
  const x = channels(a);
  const y = channels(b);
  return toHex(x.map((c, i) => c * amount + y[i]! * (1 - amount)));
};

/**
 * The reel's quiet label colour, matching `--reel-muted` in
 * CaseStudyReel.module.css: the text 64% over the page.
 */
export const mutedColor = (c: CaseStudyColors): Hex => mix(c.text, c.bg, 0.64);

/** WCAG relative luminance. */
export function luminance(hex: Hex): number {
  const [r, g, b] = channels(hex).map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

export function contrast(a: Hex, b: Hex): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

/**
 * The case study's colours: the record's own, or a dark field tinted toward
 * its accent for a project that has not been given any.
 */
export function getCaseStudyColors(project: Project): CaseStudyColors {
  const own = project.caseStudy.colors;
  if (own) return own;
  const accent = project.accentColor;
  return {
    bg: mix(accent, "#0b0b0c", 0.08),
    text: "#f2f0f3",
    highlight: mix(accent, "#ffffff", 0.62),
    plate: mix(accent, "#17171a", 0.1),
  };
}
