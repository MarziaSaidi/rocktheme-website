import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Easing,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
} from "remotion";

/** Work page night palette (src/styles/tokens.css). */
export const NIGHT = {
  bg: "#100b18",
  surface: "#191126",
  line: "#2e2240",
  text: "#f3f3f5",
  muted: "#aaaab3",
  lavender: "#b793d2",
};

export const FRAMA = "Frama, system-ui, sans-serif";
export const IVAR = "Ivar, Georgia, serif";

const FONTS: [string, string, string][] = [
  ["Frama", "fonts/PPFrama-Regular.woff2", "400"],
  ["Frama", "fonts/PPFrama-Semibold.woff2", "600"],
  ["Ivar", "fonts/IvarHeadline-Regular.woff2", "400"],
  // Forma's own faces (variable), copied from next's dev-overlay fonts.
  ["Geist", "fonts/geist-latin.woff2", "100 900"],
  ["Geist Mono", "fonts/geist-mono-latin.woff2", "100 900"],
];

/** Blocks rendering until the site's own faces are loaded. */
export const useSiteFonts = () => {
  const [handle] = useState(() => delayRender("site fonts"));
  useEffect(() => {
    Promise.all(
      FONTS.map(([family, file, weight]) => {
        const face = new FontFace(family, `url(${staticFile(file)})`, {
          weight,
        });
        document.fonts.add(face);
        return face.load();
      }),
    ).then(() => continueRender(handle));
  }, [handle]);
};

/** Expo-out: fast arrival, long settle. The house ease for entrances. */
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
/** Smooth in-out for camera moves. */
export const CAM = Easing.bezier(0.45, 0, 0.2, 1);
/** Quick departure for exits. */
export const IN = Easing.bezier(0.7, 0, 0.84, 0);

/** Clamped interpolate with the house ease. */
export const tw = (
  f: number,
  from: number,
  to: number,
  a: number,
  b: number,
  ease = OUT,
) =>
  interpolate(f, [from, to], [a, b], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/** 0→1 progress between two frames. */
export const prog = (f: number, from: number, to: number, ease = OUT) =>
  tw(f, from, to, 0, 1, ease);

export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export const Stage = ({
  bg = NIGHT.bg,
  children,
}: {
  bg?: string;
  children: ReactNode;
}) => {
  useSiteFonts();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        fontFamily: FRAMA,
        color: NIGHT.text,
        overflow: "hidden",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** A layer positioned by its centre, so scale moves stay anchored. */
export const At = ({
  x,
  y,
  w,
  h,
  style,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  style?: CSSProperties;
  children?: ReactNode;
}) => (
  <div
    style={{
      position: "absolute",
      left: x - w / 2,
      top: h === undefined ? y : y - h / 2,
      width: w,
      height: h,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Rolls one string into another, character by character, like a split-flap. */
export const Roll = ({
  from,
  to,
  p,
  stagger = 0.08,
  lineHeight = 1.15,
}: {
  from: string;
  to: string;
  p: number;
  stagger?: number;
  lineHeight?: number;
}) => {
  const n = Math.max(from.length, to.length);
  return (
    <span style={{ display: "inline-flex", fontVariantNumeric: "tabular-nums" }}>
      {Array.from({ length: n }, (_, i) => {
        const a = from[i] ?? " ";
        const b = to[i] ?? " ";
        if (a === b) return <span key={i}>{a}</span>;
        // Stagger across positions; every character finishes by p = 1.
        const start = n > 1 ? (i / (n - 1)) * stagger : 0;
        const local = Math.min(
          1,
          Math.max(0, (p - start) / Math.max(0.0001, 1 - stagger)),
        );
        const e = OUT(local);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              height: `${lineHeight}em`,
              overflow: "hidden",
              verticalAlign: "top",
            }}
          >
            <span
              style={{
                display: "flex",
                flexDirection: "column",
                transform: `translateY(${-e * lineHeight}em)`,
              }}
            >
              <span style={{ height: `${lineHeight}em` }}>{a}</span>
              <span style={{ height: `${lineHeight}em` }}>{b}</span>
            </span>
          </span>
        );
      })}
    </span>
  );
};

/** Types text out over progress p. */
export const typed = (text: string, p: number) =>
  text.slice(0, Math.round(text.length * Math.min(1, Math.max(0, p))));

/** Film grain-free soft vignette that keeps the edges in the night. */
export const Vignette = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(5,3,9,0.55) 100%)",
      pointerEvents: "none",
    }}
  />
);
