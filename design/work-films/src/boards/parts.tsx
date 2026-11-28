import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { Stage, Vignette } from "../kit";

/** A storyboard: beat i is shown on frames [i*30, i*30+29]. */
export const BEAT = 30;
export const Board = ({
  beats,
  bg,
}: {
  beats: (() => ReactNode)[];
  bg?: string;
}) => {
  const f = useCurrentFrame();
  const Beat = beats[Math.min(beats.length - 1, Math.floor(f / BEAT))] ?? beats[0]!;
  return (
    <Stage bg={bg}>
      <Beat />
      <Vignette />
    </Stage>
  );
};

export const Glow = ({
  color,
  x = 960,
  y = 540,
  r = 700,
  o = 0.35,
}: {
  color: string;
  x?: number;
  y?: number;
  r?: number;
  o?: number;
}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(${r}px ${r * 0.7}px at ${x}px ${y}px, ${color}, transparent 70%)`,
      opacity: o,
    }}
  />
);

export const Pic = ({
  src,
  style,
}: {
  src: string;
  style?: CSSProperties;
}) => (
  <Img
    src={staticFile(src)}
    style={{ position: "absolute", display: "block", ...style }}
  />
);

/** Phone body around a full-screen capture (430×932 captures). */
export const Phone = ({
  src,
  x,
  y,
  h,
  style,
}: {
  src: string;
  x: number;
  y: number;
  h: number;
  style?: CSSProperties;
}) => {
  const w = (h * 430) / 932;
  const bez = h * 0.014;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2 - bez,
        top: y - h / 2 - bez,
        width: w + bez * 2,
        height: h + bez * 2,
        borderRadius: h * 0.075,
        background: "#1d1b20",
        boxShadow:
          "0 0 0 1.5px #3a3640 inset, 0 60px 120px rgba(0,0,0,0.65)",
        padding: bez,
        boxSizing: "border-box",
        ...style,
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          borderRadius: h * 0.062,
          display: "block",
        }}
      />
    </div>
  );
};

export const Label = ({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) => (
  <div
    style={{
      position: "absolute",
      whiteSpace: "nowrap",
      letterSpacing: "-0.01em",
      ...style,
    }}
  >
    {children}
  </div>
);
