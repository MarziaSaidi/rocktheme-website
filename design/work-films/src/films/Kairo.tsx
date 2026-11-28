import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { Glow } from "../boards/parts";
import { BG, BLUE, INK, PERSONAS, SOFT, Spark, Wordmark, bar } from "../boards/Kairo";
import { CAM, IN, Roll, Stage, Vignette, mix, prog, typed } from "../kit";

/**
 * Kairo — Work-index banner film. 14 s, loops on the wordmark.
 * Wordmark → "Now, make it yours." and the prompt types itself → Evolve →
 * three people, three workflows → refine in plain words, 30 min rolls to
 * 60 min → pull back to the real refined demo → wordmark.
 */
export const KAIRO_FRAMES = 420;

const T = {
  markOut: [12, 32],
  head: [18, 48],
  barIn: [40, 68],
  type1: [70, 124],
  press1: [128, 136],
  promptOut: [138, 156],
  people: [146, 182],
  pick: [186, 222],
  peopleOut: [222, 240],
  refine: [226, 250],
  title: [236, 260],
  type2: [248, 290],
  press2: [292, 300],
  roll: [302, 324],
  demo: [330, 362],
  out: [378, 394],
  mark: [390, 408],
} as const;

const PROMPT = "I’m a dentist and I need patients to book consultations.";
const REFINE = "Make the trial lesson 60 minutes and leave 30 minutes after each lesson.";

const Caret = ({ f, on }: { f: number; on: boolean }) => (
  <span style={{ color: BLUE, opacity: on && Math.floor(f / 8) % 2 === 0 ? 1 : on ? 0.25 : 0 }}>|</span>
);

export const Kairo = () => {
  const f = useCurrentFrame();
  const markOut = prog(f, T.markOut[0], T.markOut[1], IN);
  const markIn = prog(f, T.mark[0], T.mark[1]);
  const head = prog(f, T.head[0], T.head[1]);
  const barIn = prog(f, T.barIn[0], T.barIn[1], CAM);
  const t1 = prog(f, T.type1[0], T.type1[1], (t) => t);
  const press1 = f < T.press1[0] ? 0 : prog(f, T.press1[0], T.press1[1], IN);
  const promptOut = prog(f, T.promptOut[0], T.promptOut[1], IN);
  const peopleOut = prog(f, T.peopleOut[0], T.peopleOut[1], IN);
  const refine = prog(f, T.refine[0], T.refine[1], CAM);
  const title = prog(f, T.title[0], T.title[1]);
  const t2 = prog(f, T.type2[0], T.type2[1], (t) => t);
  const press2 = f < T.press2[0] ? 0 : prog(f, T.press2[0], T.press2[1], IN);
  const demo = prog(f, T.demo[0], T.demo[1], CAM);
  const out = prog(f, T.out[0], T.out[1], IN);
  const drift = prog(f, T.demo[1], T.out[0], (t) => t);
  // Which persona is active: Dentist, then Recruiter, then Conservator.
  const active = Math.min(2, Math.floor(prog(f, T.pick[0], T.pick[1], (t) => t) * 3));

  return (
    <Stage bg={BG}>
      <Glow color={BLUE} r={1000} o={0.38} />

      {/* Wordmark: opening (rises away) and closing (settles back) */}
      {(markOut < 1 || markIn > 0) && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: f < 200 ? 1 - markOut : markIn,
            transform:
              f < 200
                ? `translateY(${mix(0, -260, markOut)}px) scale(${mix(1, 0.7, markOut)})`
                : `scale(${mix(1.08, 1, markIn)})`,
          }}
        >
          <Wordmark w={980} />
        </AbsoluteFill>
      )}

      {/* Headline + prompt */}
      {head > 0 && promptOut < 1 && (
        <AbsoluteFill style={{ opacity: 1 - promptOut, transform: `translateY(${mix(0, -120, promptOut)}px)` }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 170,
              display: "flex",
              justifyContent: "center",
              gap: 28,
              fontSize: 110,
              fontWeight: 600,
              letterSpacing: "-0.035em",
              whiteSpace: "nowrap",
            }}
          >
            {["Now,", "make", "it", "yours."].map((w, i) => {
              const p = prog(f, T.head[0] + i * 5, T.head[0] + 22 + i * 5);
              return (
                <span key={w} style={{ color: i === 0 ? "#f3f3f5" : "#7fa4f5", opacity: p, transform: `translateY(${mix(40, 0, p)}px)`, display: "inline-block" }}>
                  {w}
                </span>
              );
            })}
          </div>
          <div
            style={{
              ...bar,
              left: 960 - mix(180, 820, barIn),
              top: 440,
              width: mix(360, 1640, barIn),
              height: 200,
              opacity: Math.min(1, barIn * 2),
              display: "flex",
              alignItems: "center",
              padding: "0 30px 0 56px",
              boxSizing: "border-box",
              gap: 34,
              overflow: "hidden",
            }}
          >
            <Spark size={80} />
            <span style={{ fontSize: 44, flex: 1, whiteSpace: "nowrap", overflow: "hidden" }}>
              {typed(PROMPT, t1)}
              <Caret f={f} on={f < T.press1[0]} />
            </span>
            <div
              style={{
                height: 140,
                minWidth: 290,
                borderRadius: 28,
                background: press1 > 0 && press1 < 1 ? "#4a7ff0" : BLUE,
                color: "#fff",
                fontSize: 50,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${1 - 0.06 * Math.sin(press1 * Math.PI)})`,
              }}
            >
              Evolve →
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 720,
              textAlign: "center",
              fontSize: 40,
              color: "#aab6d4",
              opacity: prog(f, T.barIn[1] - 6, T.barIn[1] + 10),
            }}
          >
            Tell Kairo what you do and what you need. Watch the product adapt.
          </div>
        </AbsoluteFill>
      )}

      {/* Three people, three workflows */}
      {f >= T.people[0] && peopleOut < 1 && (
        <AbsoluteFill style={{ perspective: 2400, opacity: 1 - peopleOut }}>
          <AbsoluteFill style={{ transform: `rotateX(10deg) translateY(${mix(0, -200, peopleOut)}px)` }}>
            {PERSONAS.map((p, i) => {
              const k = prog(f, T.people[0] + i * 6, T.people[1] + i * 6);
              const on = f >= T.pick[0] && i === active;
              return (
                <div
                  key={p.name}
                  style={{
                    ...bar,
                    left: mix(720, 170 + i * 540, k),
                    top: mix(560, 260, k) - (on ? 40 : 0),
                    width: 480,
                    height: 560,
                    borderRadius: 36,
                    padding: 56,
                    boxSizing: "border-box",
                    opacity: k,
                    transform: `rotate(${mix((i - 1) * 8, 0, k)}deg)`,
                    boxShadow: on
                      ? `0 0 0 5px ${BLUE}, 0 60px 140px rgba(0,0,0,0.55)`
                      : bar.boxShadow,
                  }}
                >
                  <div style={{ width: 130, height: 130, borderRadius: 65, background: on ? BLUE : "#e3ebfd", color: on ? "#fff" : BLUE, fontSize: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {p.initials}
                  </div>
                  <div style={{ fontSize: 64, marginTop: 50, letterSpacing: "-0.02em" }}>{p.name}</div>
                  <div style={{ fontSize: 40, color: SOFT, marginTop: 24, lineHeight: 1.3 }}>{p.job}</div>
                </div>
              );
            })}
          </AbsoluteFill>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 900,
              textAlign: "center",
              fontSize: 44,
              color: "#c9d3ec",
              opacity: prog(f, T.people[1] - 6, T.people[1] + 10),
            }}
          >
            A dentist, recruiter, and conservator need different scheduling workflows.
          </div>
        </AbsoluteFill>
      )}

      {/* Refine in plain words */}
      {refine > 0 && demo < 1 && (
        <AbsoluteFill style={{ opacity: 1 - prog(f, T.demo[0], T.demo[0] + 16) }}>
          <div
            style={{
              ...bar,
              left: 120,
              top: mix(-200, 150, refine),
              width: 1680,
              height: 170,
              borderRadius: 30,
              display: "flex",
              alignItems: "center",
              padding: "0 24px 0 48px",
              boxSizing: "border-box",
              gap: 30,
            }}
          >
            <span style={{ fontSize: 35, flex: 1, whiteSpace: "nowrap", overflow: "hidden" }}>
              {typed(REFINE, t2)}
              <Caret f={f} on={f < T.press2[0]} />
            </span>
            <div
              style={{
                height: 116,
                padding: "0 32px",
                borderRadius: 22,
                background: INK,
                color: "#fff",
                fontSize: 35,
                display: "flex",
                alignItems: "center",
                whiteSpace: "nowrap",
                transform: `scale(${1 - 0.06 * Math.sin(press2 * Math.PI)})`,
              }}
            >
              Update demo →
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 140,
              top: 440,
              fontSize: 150,
              fontWeight: 600,
              letterSpacing: "-0.04em",
              lineHeight: 1.05,
              opacity: title,
              transform: `translateY(${mix(40, 0, title)}px)`,
              whiteSpace: "nowrap",
            }}
          >
            Piano Trial Lesson
            <br />
            <span style={{ color: "#7fa4f5" }}>
              (<Roll from="30" to="60" p={prog(f, T.roll[0], T.roll[1], (t) => t)} stagger={0.3} lineHeight={1.05} /> min)
            </span>
          </div>
          <div style={{ position: "absolute", left: 146, top: 800, fontSize: 40, color: "#aab6d4", opacity: title }}>
            Ms. Elena Park · Elena’s home piano studio
          </div>
        </AbsoluteFill>
      )}

      {/* The real refined demo */}
      {demo > 0 && out < 1 && (
        <AbsoluteFill style={{ perspective: 2600, opacity: 1 - out }}>
          <Img
            src={staticFile("kairo/review-refined.png")}
            style={{
              position: "absolute",
              left: 210,
              top: 150,
              width: 1500,
              borderRadius: 28,
              opacity: demo,
              transform: `translateY(${mix(260, 0, demo)}px) rotateY(${mix(-12, -7, drift)}deg) rotateX(${mix(14, 6, demo)}deg) scale(${mix(1.15, 1, demo) * mix(1, 0.92, out)})`,
              boxShadow: "0 70px 160px rgba(0,0,0,0.7)",
            }}
          />
        </AbsoluteFill>
      )}

      <Vignette />
    </Stage>
  );
};
