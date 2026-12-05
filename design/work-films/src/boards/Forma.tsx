import { AbsoluteFill } from "remotion";
import { Board, Glow, Label, Pic } from "./parts";

/**
 * Forma storyboard. Find a class, see the cost, book it: the balance maths is
 * the hero moment.
 */
export const BG = "#0c0c0b";
/** Forma's one accent: lime, always behind its own dark ink. */
export const TEAL = "#cdf06a";
export const ON_ACCENT = "#161614";
/** App cards use Forma's light theme; the field around them stays dark. */
export const MINT = "#ffffff";
export const INK = "#161614";
export const SOFT = "#5a5a54";
export const LINE = "rgba(20,20,18,0.08)";
/** Text that sits on the dark field, not on a card. */
export const ON_FIELD = "#f0f0ea";
export const GEIST = "Geist, system-ui, sans-serif";
export const GEIST_MONO = "Geist Mono, ui-monospace, monospace";

/** The app's mark: an ink arch on a lime tile (app.html TALLY_MARK). */
export const Arch = ({ size, stroke }: { size: number; stroke: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 30 30"
    fill="none"
    style={{ background: TEAL, borderRadius: size * 0.286, padding: size * 0.163, boxSizing: "border-box" }}
  >
    <path
      d="M7 24V14a8 8 0 0 1 16 0v10M7 17h16M12 24V14a3 3 0 0 1 6 0"
      stroke={ON_ACCENT}
      strokeWidth={(stroke / 7) * 2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const card = {
  position: "absolute" as const,
  background: MINT,
  color: INK,
  border: `2px solid ${LINE}`,
  borderRadius: 36,
  boxShadow: "0 50px 120px rgba(0,0,0,0.5)",
};

export const DAYS = [
  ["Mon", "9"],
  ["Tue", "10"],
  ["Wed", "11"],
  ["Thu", "12"],
  ["Fri", "13"],
  ["Sat", "14"],
  ["Sun", "15"],
];

export const CLASSES = [
  {
    name: "Yoga Flow",
    time: "3:00 PM · Ines Marchetti · Studio A",
    cost: "40 credits",
    state: "Available · 7 spots left",
    bar: "#9cc28e",
    stateColor: INK,
  },
  {
    name: "Power Sculpt",
    time: "3:00 PM · Tomás Reyes · Studio B",
    cost: "30 credits",
    state: "Waitlist · 3 in line",
    bar: "#b6a4d8",
    stateColor: "#b4540f",
  },
  {
    name: "Engine Intervals",
    time: "6:30 PM · Kofi Mensah · Turf",
    cost: "45 credits",
    state: "Booked · your spot is held",
    bar: "#ee8f78",
    stateColor: "#466000",
  },
];

export const Row = ({ k, v, big }: { k: string; v: string; big?: boolean }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      padding: big ? "34px 0 0" : "26px 0",
      borderBottom: big ? undefined : `2px solid ${LINE}`,
    }}
  >
    <span style={{ fontSize: big ? 44 : 38, color: big ? INK : SOFT }}>{k}</span>
    <span style={{ fontSize: big ? 150 : 44, lineHeight: 1, letterSpacing: "-0.03em" }}>
      {v}
    </span>
  </div>
);

const beats = [
  // 1 — the arch
  () => (
    <>
      <Glow color={TEAL} r={900} o={0.5} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Arch size={560} stroke={7} />
      </AbsoluteFill>
    </>
  ),
  // 2 — pick a day
  () => (
    <>
      <Glow color={TEAL} r={1000} o={0.35} />
      <div style={{ ...card, left: 110, top: 330, width: 1700, height: 300, display: "flex", alignItems: "center", padding: "0 24px", boxSizing: "border-box" }}>
        {DAYS.map(([d, n], i) => (
          <div
            key={d}
            style={{
              flex: 1,
              height: 250,
              borderRadius: 26,
              background: i === 0 ? TEAL : "transparent",
              color: i === 0 ? ON_ACCENT : INK,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
            }}
          >
            <span style={{ fontSize: 34, opacity: 0.75 }}>{d}</span>
            <span style={{ fontSize: 96, lineHeight: 1 }}>{n}</span>
          </div>
        ))}
      </div>
      <Label style={{ left: 130, top: 690, fontSize: 52, color: ON_FIELD }}>
        Monday, November 9
      </Label>
    </>
  ),
  // 3 — pick a class
  () => (
    <>
      <Glow color={TEAL} r={1000} o={0.3} />
      <AbsoluteFill style={{ perspective: 2400 }}>
        <AbsoluteFill style={{ transform: "rotateX(14deg) rotateZ(-3deg)" }}>
          {CLASSES.map((c, i) => (
            <div
              key={c.name}
              style={{
                ...card,
                left: 260,
                top: 110 + i * 300,
                width: 1400,
                height: 270,
                padding: "40px 56px 0 80px",
                boxSizing: "border-box",
                opacity: i === 0 ? 1 : 0.55,
                transform: i === 0 ? "translateZ(120px)" : undefined,
                borderRadius: 30,
              }}
            >
              <div style={{ position: "absolute", left: 34, top: 36, bottom: 36, width: 8, borderRadius: 4, background: c.bar }} />
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 60 }}>{c.name}</span>
                <span style={{ fontSize: 32, color: SOFT, border: `2px solid ${LINE}`, borderRadius: 14, padding: "8px 18px", height: "fit-content" }}>{c.cost}</span>
              </div>
              <div style={{ fontSize: 36, color: SOFT, marginTop: 14 }}>{c.time}</div>
              <div style={{ fontSize: 36, color: c.stateColor, marginTop: 12 }}>● {c.state}</div>
            </div>
          ))}
        </AbsoluteFill>
      </AbsoluteFill>
    </>
  ),
  // 4 — know the cost before you book
  () => (
    <>
      <Glow color={TEAL} r={1000} o={0.4} />
      <div style={{ ...card, left: 460, top: 60, width: 1000, height: 960, padding: "70px 80px", boxSizing: "border-box" }}>
        <div style={{ fontSize: 60, marginBottom: 30 }}>Confirm booking</div>
        <Row k="Class" v="Yoga Flow" />
        <Row k="Current balance" v="200" />
        <Row k="Class cost" v="−40" />
        <Row k="Balance after booking" v="160" big />
        <div
          style={{
            marginTop: 70,
            height: 120,
            borderRadius: 26,
            background: TEAL,
            color: ON_ACCENT,
            fontSize: 44,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 600,
          }}
        >
          Confirm · 40 credits
        </div>
      </div>
    </>
  ),
  // 5 — on every screen
  () => (
    <>
      <Glow color={TEAL} r={1100} o={0.35} />
      <AbsoluteFill style={{ perspective: 2600 }}>
        <AbsoluteFill style={{ transform: "rotateY(-16deg) rotateX(6deg)" }}>
          <Pic src="forma/studio-ipad-device.png" style={{ left: 520, top: 90, height: 920 }} />
          <Pic src="forma/studio-iphone-device.png" style={{ left: 1170, top: 230, height: 780, filter: "drop-shadow(0 60px 80px rgba(0,0,0,0.6))" }} />
        </AbsoluteFill>
      </AbsoluteFill>
    </>
  ),
  // 6 — wordmark
  () => (
    <>
      <Glow color={TEAL} r={900} o={0.45} />
      <Pic src="forma/logo.png" style={{ left: 960 - 520, top: 540 - 122, width: 1040 }} />
    </>
  ),
];

export const FORMA_BEATS = beats.length;
export const FormaBoard = () => <Board beats={beats} bg={BG} />;
export const formaNotes = [
  ["0–1.5s", "The arch", "The logo’s arch draws itself as one line."],
  ["1.5–4s", "Pick a day", "The arch opens into the week; Monday 9 fills with lime."],
  ["4–6.5s", "Pick a class", "Class cards slide up from the day; Yoga Flow lifts toward the camera."],
  ["6.5–9.5s", "Know the cost", "Yoga Flow unfolds into the confirm sheet; 200 rolls down to 160."],
  ["9.5–12s", "Booked, on every screen", "The button press pulls back to the real phone and tablet designs."],
  ["12–14s", "Wordmark", "Devices settle into the logo; loops to the arch."],
];
