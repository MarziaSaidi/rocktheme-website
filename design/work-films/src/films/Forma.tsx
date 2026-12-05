import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Glow } from "../boards/parts";
import { Arch, BG, CLASSES, DAYS, GEIST, GEIST_MONO, INK, LINE, ON_ACCENT, ON_FIELD, SOFT, TEAL, card } from "../boards/Forma";
import { CAM, IN, Roll, Stage, Vignette, mix, prog } from "../kit";

/**
 * Forma — Work-index banner film. 14 s, loops on the wordmark.
 * Logo → dive into the arch → the week opens, Monday 9 → class cards, Yoga Flow
 * lifts → it unfolds into the confirm sheet, 200 rolls to 160 → confirm →
 * pull back to the real phone and tablet → logo.
 */
export const FORMA_FRAMES = 420;

const T = {
  dive: [14, 44],
  week: [62, 92],
  days: [70, 102],
  pick: [104, 116],
  date: [110, 128],
  weekOut: [136, 156],
  cards: [154, 190],
  lift: [190, 206],
  sheet: [214, 244],
  rows: [224, 250],
  roll: [266, 290],
  press: [300, 310],
  devices: [314, 352],
  out: [368, 392],
  logo: [384, 406],
} as const;

const LOGO_W = 1040;
const LOGO_H = (LOGO_W * 212) / 900;
/** Centre of the lime tile in logo.png. */
const MARK = { x: 0.118, y: 0.5 };
const SHEET_W = 1000;
const SHEET_H = 960;

const Logo = ({ f }: { f: number }) => {
  const opening = f < 200;
  const dive = prog(f, T.dive[0], T.dive[1], CAM);
  const back = prog(f, T.logo[0], T.logo[1]);
  if (opening && f > T.dive[0] + 20) return null;
  if (!opening && back <= 0) return null;
  const cx = 960 - LOGO_W / 2 + MARK.x * LOGO_W;
  const cy = 540 - LOGO_H / 2 + MARK.y * LOGO_H;
  const s = opening ? Math.exp(mix(0, Math.log(6), dive)) : mix(1.08, 1, back);
  return (
    <div
      style={{
        position: "absolute",
        left: 960 - LOGO_W / 2,
        top: 540 - LOGO_H / 2,
        width: LOGO_W,
        height: LOGO_H,
        transformOrigin: `${MARK.x * 100}% ${MARK.y * 100}%`,
        transform: `translate(${opening ? (960 - cx) * dive : 0}px, ${opening ? (540 - cy) * dive : 0}px) scale(${s})`,
        opacity: opening ? 1 - prog(f, T.dive[0] + 4, T.dive[0] + 16) : back,
      }}
    >
      <Img src={staticFile("forma/logo.png")} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

export const Forma = () => {
  const f = useCurrentFrame();
  const dive = prog(f, T.dive[0], T.dive[1], CAM);
  const archIn = prog(f, T.dive[0] + 2, T.dive[0] + 10);
  const archOut = prog(f, T.week[0] - 6, T.week[0] + 12, IN);
  const markX = (960 - LOGO_W / 2 + MARK.x * LOGO_W - 960) * (1 - dive);
  const markY = (540 - LOGO_H / 2 + MARK.y * LOGO_H - 540) * (1 - dive);
  const markS = Math.exp(mix(Math.log(1 / 6), 0, dive));
  const week = prog(f, T.week[0], T.week[1]);
  const pick = prog(f, T.pick[0], T.pick[1]);
  const weekOut = prog(f, T.weekOut[0], T.weekOut[1], IN);
  const lift = prog(f, T.lift[0], T.lift[1]);
  const sheet = prog(f, T.sheet[0], T.sheet[1], CAM);
  const press = f < T.press[0] ? 0 : prog(f, T.press[0], T.press[1], IN);
  const devices = prog(f, T.devices[0], T.devices[1], CAM);
  const out = prog(f, T.out[0], T.out[1], IN);
  const drift = prog(f, T.devices[1], T.out[0], (t) => t);

  return (
    <Stage bg={BG}>
      <AbsoluteFill style={{ fontFamily: GEIST }}>
      <Glow color={TEAL} r={1000} o={0.12} />

      {/* The arch, macro */}
      {archIn > 0 && archOut < 1 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: archIn * (1 - archOut),
            transform: `translate(${markX}px, ${markY}px) scale(${markS * mix(1, 0.6, archOut)})`,
          }}
        >
          <Arch size={560} stroke={7} />
        </AbsoluteFill>
      )}

      {/* The week */}
      {week > 0 && weekOut < 1 && (
        <>
          <div
            style={{
              ...card,
              left: 110,
              top: mix(330, -40, weekOut),
              width: 1700,
              height: 300,
              display: "flex",
              alignItems: "center",
              padding: "0 24px",
              boxSizing: "border-box",
              transform: `scaleX(${mix(0.08, 1, week)})`,
              opacity: Math.min(1, week * 3) * (1 - weekOut),
            }}
          >
            {DAYS.map(([d, n], i) => {
              const p = prog(f, T.days[0] + i * 3, T.days[0] + 16 + i * 3);
              return (
                <div
                  key={d}
                  style={{
                    flex: 1,
                    height: 250,
                    borderRadius: 26,
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 14,
                    opacity: p,
                    transform: `translateY(${mix(30, 0, p)}px)`,
                  }}
                >
                  {i === 0 && (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 26,
                        background: TEAL,
                        transform: `scale(${mix(0.4, 1, pick)})`,
                        opacity: pick,
                      }}
                    />
                  )}
                  <span style={{ position: "relative", fontSize: 34, opacity: 0.75, color: i === 0 && pick > 0.5 ? ON_ACCENT : INK }}>{d}</span>
                  <span style={{ position: "relative", fontSize: 96, lineHeight: 1, color: i === 0 && pick > 0.5 ? ON_ACCENT : INK }}>{n}</span>
                </div>
              );
            })}
          </div>
          <div
            style={{
              position: "absolute",
              left: 130,
              top: mix(690, 320, weekOut),
              fontSize: 52,
              color: ON_FIELD,
              opacity: prog(f, T.date[0], T.date[1]) * (1 - weekOut),
              transform: `translateY(${mix(20, 0, prog(f, T.date[0], T.date[1]))}px)`,
            }}
          >
            Monday, November 9
          </div>
        </>
      )}

      {/* Class cards */}
      {f >= T.cards[0] && sheet < 1 && (
        <AbsoluteFill style={{ perspective: 2400, opacity: 1 - prog(f, T.sheet[0], T.sheet[0] + 14) }}>
          <AbsoluteFill style={{ transform: "rotateX(14deg) rotateZ(-3deg)", transformStyle: "preserve-3d" }}>
            {CLASSES.map((c, i) => {
              const p = prog(f, T.cards[0] + i * 7, T.cards[1] + i * 7);
              const first = i === 0;
              return (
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
                    borderRadius: 30,
                    opacity: p * (first ? 1 : mix(1, 0.5, lift)),
                    transform: `translateY(${mix(500, 0, p)}px) translateZ(${first ? 120 * lift : 0}px)`,
                  }}
                >
                  <div style={{ position: "absolute", left: 34, top: 36, bottom: 36, width: 8, borderRadius: 4, background: c.bar }} />
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 60, fontWeight: 500 }}>{c.name}</span>
                    <span style={{ fontSize: 34, color: SOFT, fontFamily: GEIST_MONO, height: "fit-content" }}>{c.cost}</span>
                  </div>
                  <div style={{ fontSize: 36, color: SOFT, marginTop: 14 }}>{c.time}</div>
                  <div style={{ fontSize: 36, color: c.stateColor, marginTop: 12 }}>● {c.state}</div>
                </div>
              );
            })}
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* Confirm sheet: grows out of the Yoga Flow card */}
      {sheet > 0 && devices < 1 && (
        <div
          style={{
            ...card,
            left: mix(260, 460, sheet),
            top: mix(90, 60, sheet),
            width: mix(1400, SHEET_W, sheet),
            height: mix(270, SHEET_H, sheet),
            padding: "70px 80px",
            boxSizing: "border-box",
            overflow: "hidden",
            transform: `scale(${mix(1, 0.5, devices)}) translateY(${mix(0, 300, devices)}px)`,
            opacity: 1 - prog(f, T.devices[0], T.devices[0] + 16),
          }}
        >
          <div style={{ fontSize: 60, fontWeight: 500, marginBottom: 30, opacity: prog(f, T.sheet[0] + 6, T.sheet[0] + 18) }}>Confirm booking</div>
          {[
            ["Class", "Yoga Flow"],
            ["Current balance", "200"],
            ["Class cost", "−40"],
          ].map(([k, v], i) => {
            const p = prog(f, T.rows[0] + i * 5, T.rows[1] + i * 5);
            return (
              <div
                key={k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  padding: "26px 0",
                  borderBottom: `2px solid ${LINE}`,
                  opacity: p,
                  transform: `translateY(${mix(20, 0, p)}px)`,
                }}
              >
                <span style={{ fontSize: 38, color: SOFT }}>{k}</span>
                <span style={{ fontSize: 44 }}>{v}</span>
              </div>
            );
          })}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              padding: "34px 0 0",
              opacity: prog(f, T.rows[0] + 15, T.rows[1] + 15),
            }}
          >
            <span style={{ fontSize: 44 }}>Balance after booking</span>
            <span style={{ fontSize: 150, lineHeight: 1, letterSpacing: "-0.03em", color: INK }}>
              <Roll from="200" to="160" p={prog(f, T.roll[0], T.roll[1], (t) => t)} stagger={0.3} />
            </span>
          </div>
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
              fontWeight: 500,
              opacity: prog(f, T.rows[0] + 20, T.rows[1] + 20),
              transform: `scale(${1 - 0.05 * Math.sin(press * Math.PI)})`,
            }}
          >
            Confirm · 40 credits
          </div>
        </div>
      )}

      {/* Real phone and tablet */}
      {devices > 0 && out < 1 && (
        <AbsoluteFill style={{ perspective: 2600, opacity: 1 - out }}>
          <AbsoluteFill
            style={{
              transform: `rotateY(${mix(-16, -10, drift)}deg) rotateX(6deg) scale(${mix(1, 0.92, out)})`,
            }}
          >
            <Img
              src={staticFile("forma/studio-ipad-device.png")}
              style={{ position: "absolute", left: 520, top: mix(700, 90, devices), height: 920, opacity: devices }}
            />
            <Img
              src={staticFile("forma/studio-iphone-device.png")}
              style={{
                position: "absolute",
                left: 1170,
                top: mix(900, 230, prog(f, T.devices[0] + 6, T.devices[1] + 6, CAM)),
                height: 780,
                opacity: prog(f, T.devices[0] + 6, T.devices[1]),
                filter: "drop-shadow(0 60px 80px rgba(0,0,0,0.6))",
              }}
            />
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      <Logo f={f} />
      </AbsoluteFill>
      <Vignette />
    </Stage>
  );
};

