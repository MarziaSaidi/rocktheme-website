import { AbsoluteFill } from "remotion";
import { Board, Glow, Label, Phone, Pic } from "./parts";

/**
 * Survue storyboard. The bike light's own colour logic carries the film:
 * clear (green) → a car behind (amber) → too close (red), read at a glance.
 */
export const RED = "#ff2b45";
export const AMBER = "#f2c230";
export const GREEN = "#22d36b";
export const BG = "#0b0708";

export const Chevron = ({ size, glow }: { size: number; glow: number }) => (
  <svg
    width={size}
    height={size * 0.62}
    viewBox="0 0 100 62"
    style={{ filter: `drop-shadow(0 0 ${glow}px ${RED})` }}
  >
    <path
      d="M10 52 50 14l40 38"
      stroke={RED}
      strokeWidth="16"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);

/** Two lane lines on a ground plane, tilted away from the camera. */
export const Road = ({ color, children }: { color: string; children?: React.ReactNode }) => (
  <AbsoluteFill style={{ perspective: 1400, perspectiveOrigin: "50% 20%" }}>
    <div
      style={{
        position: "absolute",
        left: 960 - 420,
        top: -900,
        width: 840,
        height: 2200,
        transform: "rotateX(62deg)",
        transformOrigin: "50% 100%",
      }}
    >
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: i === 0 ? 0 : undefined,
            right: i === 1 ? 0 : undefined,
            width: 22,
            borderRadius: 11,
            background: color,
            boxShadow: `0 0 60px ${color}`,
          }}
        />
      ))}
      {children}
    </div>
  </AbsoluteFill>
);

/** The app's vehicle glyph (foundations/vehicle.png), redrawn as a vector. Front faces up. */
export const Car = ({ color, w }: { color: string; w: number }) => (
  <svg width={w} height={(w * 95) / 58} viewBox="0 0 58 95" fill="none">
    <rect x="9" y="1.5" width="40" height="92" rx="19" stroke={color} strokeWidth="2.2" />
    <path d="M14 17.5 23.5 7M44 17.5 34.5 7" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M13 37.5Q30 26 45.5 37.5L44.5 44.5Q30 41.5 14 44.5Z" fill={color} />
    <path d="M9.5 36.5 1.5 40.5 9.5 41.5ZM48.5 36.5 56.5 40.5 48.5 41.5Z" fill={color} />
    <path d="M12.6 47v18M45.4 47v18" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M15.5 68.5Q30 66.5 42.5 68.5L41.5 73Q30 77.5 16.5 73Z" fill={color} />
  </svg>
);

/** The app's cyclist glyph (foundations/cyclist.png), redrawn as a vector. Riding up. */
export const Cyclist = ({ h, color = "#fff" }: { h: number; color?: string }) => (
  <svg width={(h * 38) / 44} height={h} viewBox="0 0 38 44" fill="none">
    <g stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="27.6" cy="7.9" r="6.1" strokeWidth="2" />
      <circle cx="27.6" cy="36.1" r="6.1" strokeWidth="2" />
      <path d="M19 21.6h10.8" strokeWidth="2.3" strokeLinecap="butt" />
      <path d="M7.9 20.3 13.3 27 18.6 22.3" strokeWidth="5.3" />
      <path d="M15.1 9.3v6.6l-2.7 2.3" strokeWidth="2.3" />
    </g>
    <circle cx="3.2" cy="14" r="2.6" fill={color} />
  </svg>
);

export const Warn = ({ size, color }: { size: number; color: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3 2 20h20z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M12 10v4.5M12 17v.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const beats = [
  // 1 — the rear light
  () => (
    <>
      <Glow color={RED} r={900} o={0.28} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Chevron size={760} glow={60} />
      </AbsoluteFill>
    </>
  ),
  // 2 — clear road
  () => (
    <>
      <Glow color={GREEN} y={760} r={900} o={0.12} />
      <Road color={GREEN} />
      <div style={{ position: "absolute", left: 960 - 90, top: 770 }}>
        <Cyclist h={160} />
      </div>
    </>
  ),
  // 3 — a car behind
  () => (
    <>
      <Glow color={AMBER} y={600} r={900} o={0.14} />
      <Road color={AMBER} />
      <div style={{ position: "absolute", left: 960 - 70, top: 290 }}>
        <Car color={AMBER} w={140} />
      </div>
      <div style={{ position: "absolute", left: 960 - 90, top: 770 }}>
        <Cyclist h={160} />
      </div>
      <Label
        style={{
          left: 0,
          right: 0,
          top: 70,
          textAlign: "center",
          fontSize: 58,
          fontWeight: 600,
          display: "flex",
          justifyContent: "center",
          gap: 24,
          alignItems: "center",
        }}
      >
        <Warn size={64} color={AMBER} /> Vehicle Detected at Level Risk 1
      </Label>
    </>
  ),
  // 4 — too close
  () => (
    <>
      <Glow color={RED} y={560} r={1000} o={0.22} />
      <Road color={RED} />
      <div style={{ position: "absolute", left: 960 - 130, top: 380 }}>
        <Car color={RED} w={260} />
      </div>
      <div style={{ position: "absolute", left: 960 - 90, top: 800 }}>
        <Cyclist h={160} />
      </div>
      <div
        style={{
          position: "absolute",
          right: 170,
          top: 300,
          textAlign: "center",
          width: 420,
        }}
      >
        <div
          style={{
            width: 220,
            height: 220,
            borderRadius: 110,
            background: "#fff",
            color: "#000",
            fontSize: 120,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto",
          }}
        >
          2
        </div>
        <div style={{ fontSize: 56, fontWeight: 600, marginTop: 40 }}>
          MEDIUM RISK
        </div>
        <div style={{ fontSize: 34, color: "#cfc6c8", marginTop: 16 }}>
          A vehicle is approaching from behind
        </div>
      </div>
    </>
  ),
  // 5 — three states, one glance
  () => (
    <>
      <Glow color={RED} r={1100} o={0.1} />
      <AbsoluteFill style={{ perspective: 2600 }}>
        <AbsoluteFill style={{ transform: "rotateX(8deg) rotateY(-14deg) scale(1.02)" }}>
          <Phone src="survue/detection-clear.png" x={560} y={560} h={900} />
          <Phone src="survue/detection-level-one.png" x={960} y={540} h={900} />
          <Phone src="survue/detection-level-two.png" x={1360} y={520} h={900} />
        </AbsoluteFill>
      </AbsoluteFill>
    </>
  ),
  // 6 — wordmark
  () => (
    <>
      <Glow color={RED} y={420} r={700} o={0.22} />
      <Pic
        src="survue/logo.png"
        style={{ left: 960 - 520, top: 540 - 134, width: 1040 }}
      />
    </>
  ),
];

export const SURVUE_BEATS = beats.length;
export const SurvueBoard = () => <Board beats={beats} bg={BG} />;
export const survueNotes = [
  ["0–2.8s", "Rear light", "The logo’s chevron blinks like the light on the bike."],
  ["2.8–4.5s", "Clear road", "The chevron’s arms swing upright into the app’s two lanes, red to green; the cyclist rides at the top."],
  ["4.5–7s", "A car behind", "A car comes up from below (behind the rider); lanes turn amber with the app’s alert line."],
  ["7–9.7s", "Too close", "The car closes in, lanes go red, the app’s risk card counts up to 2."],
  ["9.7–12.3s", "One glance", "The road shrinks into the real level-two screen; the clear and level-one screens join it."],
  ["12.3–14s", "Wordmark", "Screens fade, the wordmark settles; loops to the start."],
];
