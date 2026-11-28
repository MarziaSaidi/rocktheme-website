import { AbsoluteFill, Img, staticFile } from "remotion";
import { Board, Glow, Label, Pic } from "./parts";

/**
 * Kairo storyboard. A visitor's own words become a working demo, then they
 * refine it in plain language.
 */
export const BG = "#060a14";
export const BLUE = "#3169dc";
export const ICE = "#f6f9ff";
export const INK = "#121826";
export const SOFT = "#66708a";

export const Spark = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={BLUE} strokeWidth="1.6" strokeLinejoin="round">
    <path d="M10 3.5 11.6 8.4 16.5 10 11.6 11.6 10 16.5 8.4 11.6 3.5 10 8.4 8.4z" />
    <path d="M18 3v4M16 5h4M18.5 15.5v3M17 17h3" strokeLinecap="round" />
  </svg>
);

export const Wordmark = ({ w }: { w: number }) => (
  <Img src={staticFile("kairo/logo.svg")} style={{ width: w, display: "block" }} />
);

export const bar = {
  position: "absolute" as const,
  background: ICE,
  color: INK,
  borderRadius: 40,
  boxShadow: `0 0 0 3px ${BLUE}33, 0 60px 140px rgba(0,0,0,0.55)`,
};

export const PERSONAS = [
  { name: "Dentist", initials: "D", job: "Manage consultations and send reminders" },
  { name: "Recruiter", initials: "R", job: "Coordinate interviewers and reduce no-shows" },
  { name: "Conservator", initials: "C", job: "Collect object details before the visit" },
];

const beats = [
  // 1 — wordmark
  () => (
    <>
      <Glow color={BLUE} r={900} o={0.4} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Wordmark w={980} />
      </AbsoluteFill>
    </>
  ),
  // 2 — their own words
  () => (
    <>
      <Glow color={BLUE} r={1000} o={0.35} />
      <Label style={{ left: 0, right: 0, top: 170, textAlign: "center", fontSize: 110, fontWeight: 600, letterSpacing: "-0.035em" }}>
        Now, <span style={{ color: "#7fa4f5" }}>make it yours.</span>
      </Label>
      <div style={{ ...bar, left: 140, top: 440, width: 1640, height: 200, display: "flex", alignItems: "center", padding: "0 30px 0 56px", boxSizing: "border-box", gap: 34 }}>
        <Spark size={80} />
        <span style={{ fontSize: 50, flex: 1, whiteSpace: "nowrap" }}>
          I’m a dentist and I need patients to book<span style={{ color: BLUE }}>|</span>
        </span>
        <div style={{ height: 140, width: 300, borderRadius: 28, background: BLUE, color: "#fff", fontSize: 50, display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
          Evolve →
        </div>
      </div>
      <Label style={{ left: 0, right: 0, top: 720, textAlign: "center", fontSize: 40, color: "#aab6d4" }}>
        Tell Kairo what you do and what you need. Watch the product adapt.
      </Label>
    </>
  ),
  // 3 — one product, different workflows
  () => (
    <>
      <Glow color={BLUE} r={1100} o={0.3} />
      <AbsoluteFill style={{ perspective: 2400 }}>
        <AbsoluteFill style={{ transform: "rotateX(10deg)" }}>
          {PERSONAS.map((p, i) => (
            <div
              key={p.name}
              style={{
                ...bar,
                left: 170 + i * 540,
                top: 260 + (i === 1 ? -40 : 0),
                width: 480,
                height: 560,
                borderRadius: 36,
                padding: 56,
                boxSizing: "border-box",
              }}
            >
              <div style={{ width: 130, height: 130, borderRadius: 65, background: "#e3ebfd", color: BLUE, fontSize: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {p.initials}
              </div>
              <div style={{ fontSize: 64, marginTop: 50, letterSpacing: "-0.02em" }}>{p.name}</div>
              <div style={{ fontSize: 40, color: SOFT, marginTop: 24, lineHeight: 1.3, whiteSpace: "normal" }}>{p.job}</div>
            </div>
          ))}
        </AbsoluteFill>
      </AbsoluteFill>
      <Label style={{ left: 0, right: 0, top: 880, textAlign: "center", fontSize: 44, color: "#c9d3ec" }}>
        A dentist, recruiter, and conservator need different scheduling workflows.
      </Label>
    </>
  ),
  // 4 — refine it in plain language
  () => (
    <>
      <Glow color={BLUE} r={1000} o={0.35} />
      <div style={{ ...bar, left: 120, top: 150, width: 1680, height: 170, borderRadius: 30, display: "flex", alignItems: "center", padding: "0 24px 0 48px", boxSizing: "border-box", gap: 30 }}>
        <span style={{ fontSize: 35, flex: 1, whiteSpace: "nowrap" }}>
          Make the trial lesson 60 minutes and leave 30 minutes after each lesson.
        </span>
        <div style={{ height: 116, padding: "0 32px", borderRadius: 22, background: INK, color: "#fff", fontSize: 35, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
          Update demo →
        </div>
      </div>
      <Label style={{ left: 140, top: 440, fontSize: 150, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1.05 }}>
        Piano Trial Lesson
        <br />
        <span style={{ color: "#7fa4f5" }}>(60 min)</span>
      </Label>
      <Label style={{ left: 146, top: 800, fontSize: 40, color: "#aab6d4" }}>
        Ms. Elena Park · Elena’s home piano studio
      </Label>
    </>
  ),
  // 5 — the real product
  () => (
    <>
      <Glow color={BLUE} r={1200} o={0.3} />
      <AbsoluteFill style={{ perspective: 2600 }}>
        <Pic
          src="kairo/review-refined.png"
          style={{
            left: 210,
            top: 150,
            width: 1500,
            borderRadius: 28,
            transform: "rotateY(-12deg) rotateX(6deg)",
            boxShadow: "0 70px 160px rgba(0,0,0,0.7)",
          }}
        />
      </AbsoluteFill>
    </>
  ),
  // 6 — wordmark
  () => (
    <>
      <Glow color={BLUE} r={900} o={0.4} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Wordmark w={980} />
      </AbsoluteFill>
    </>
  ),
];

export const KAIRO_BEATS = beats.length;
export const KairoBoard = () => <Board beats={beats} bg={BG} />;
export const kairoNotes = [
  ["0–1.5s", "Wordmark", "Blue light rises behind the logo."],
  ["1.5–4.5s", "Their own words", "The logo’s K becomes the cursor; the prompt types itself, Evolve presses."],
  ["4.5–7s", "Different people, different demos", "The prompt splits into three persona cards that build their own steps."],
  ["7–10s", "Refine in plain words", "A new request types in; “30 min” rolls to “60 min”."],
  ["10–12.5s", "The real product", "Pull back to the actual refined demo on its snowy page."],
  ["12.5–14s", "Wordmark", "Page sinks into the dark; logo returns. Loops."],
];
