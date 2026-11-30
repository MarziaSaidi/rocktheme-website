import { AbsoluteFill, Img, interpolateColors, staticFile, useCurrentFrame } from "remotion";
import { Glow } from "../boards/parts";
import { BG } from "../boards/Survue";
import { CAM, IN, OUT, Roll, Stage, Vignette, mix, prog } from "../kit";

/**
 * Survue — Work-index banner film, rebuilt on the 2026 v4 design. 14 s, loops
 * on the wordmark.
 * Logo → dive into the chevron (the bike light blinks) → its arms swing open
 * into the app's road, rider at the top → a car comes up from behind: green
 * "All clear · 110 m", amber "Car approaching · 64 m", red "Car close behind ·
 * 12 m" → the road shrinks into the real v4 ride screen on an iPhone, the other
 * two states join it → light mode sweeps across all three → logo.
 *
 * The road is laid out in the app's own screen coordinates (×1.6), from the
 * v4 Figma frames, so the pull-back lands exactly on the ride screen.
 */
export const SURVUE_FRAMES = 420;

// v4 zone colours, from the Figma frames.
const GREEN = "#4cc38a";
const AMBER = "#e5a83a";
const RED = "#e5484d";

const T = {
  dive: [14, 44],
  blink: [44, 84],
  morph: [84, 120],
  rider: [108, 132],
  carIn: [116, 150],
  pan: [124, 152],
  card: [132, 152],
  amber: [176, 196],
  toAmber: [176, 210],
  bannerA: [188, 202],
  red: [226, 246],
  toRed: [226, 260],
  bannerR: [236, 250],
  push: [150, 262],
  cardOut: [276, 290],
  pull: [288, 326],
  body: [296, 318],
  screen: [324, 336],
  flanks: [330, 358],
  light: [352, 372],
  drift: [336, 382],
  out: [382, 398],
  logo: [392, 412],
} as const;

const LOGO_W = 1040;
const LOGO_H = (LOGO_W * 185) / 720;
// Where the chevron sits inside the logo, as a share of its box.
const CHEV = { x: 0.217, y: 0.12 };

// App screen (430×932, v4) → road coordinates.
const F = 1.6;
const RX = 760;
const RY = 120;
const ax = (x: number) => RX + (x - 213) * F;
const ay = (y: number) => RY + (y - 90) * F;
// v4 road: dashed edges from (193,96)→(65,540) and (237,96)→(365,540), centre line at 215.
const EDGE_L = { x1: ax(193), y1: ay(96), x2: ax(65), y2: ay(540) };
const EDGE_R = { x1: ax(237), y1: ay(96), x2: ax(365), y2: ay(540) };
// The export is 88 pt square: the 56 pt disc plus its shadow margin.
const RIDER = { x: ax(264), y: ay(290), s: 88 * F };
// Car centre and size per state (start of each Figma timeline).
const CARS = {
  green: { x: ax(214.5), y: ay(520), w: 49 * F, h: 80 * F },
  amber: { x: ax(215.5), y: ay(452), w: 43 * F, h: 70 * F },
  red: { x: ax(214.5), y: ay(369.5), w: 35 * F, h: 57 * F },
};
const BANNER = {
  amber: { x: ax(214), y: ay(139), w: 198 * F, h: 46 * F },
  red: { x: ax(214.5), y: ay(129), w: 199 * F, h: 46 * F },
};

// The centre phone (screen h 860 at 960,540) and where the road lands inside it.
const PHONE_H = 860;
const PHONE_W = (PHONE_H * 430) / 932;
const K = PHONE_H / 932;
const SCREEN = { x: 960 - PHONE_W / 2, y: 540 - PHONE_H / 2 };
const PULL_S = K / F;
const PULL_T = { x: SCREEN.x + 213 * K - PULL_S * RX, y: SCREEN.y + 90 * K - PULL_S * RY };

// The chevron (Chevron size 620, centred), as two arms.
const CS = 6.2;
const C0 = { x: 960 - 50 * CS, y: 540 - 31 * CS };
const APEX = { x: C0.x + 50 * CS, y: C0.y + 14 * CS };
const BASE_L = { x: C0.x + 10 * CS, y: C0.y + 52 * CS };
const BASE_R = { x: C0.x + 90 * CS, y: C0.y + 52 * CS };

const zone = (f: number) =>
  interpolateColors(
    f,
    [T.morph[1] - 12, T.morph[1] + 6, T.amber[0], T.amber[1], T.red[0], T.red[1]],
    ["#e4002b", GREEN, GREEN, AMBER, AMBER, RED],
  );

const Logo = ({ f }: { f: number }) => {
  const opening = f < 200;
  const dive = prog(f, T.dive[0], T.dive[1], CAM);
  const back = prog(f, T.logo[0], T.logo[1]);
  if (opening && dive >= 1) return null;
  if (!opening && back <= 0) return null;
  const cx = 960 - LOGO_W / 2 + CHEV.x * LOGO_W;
  const cy = 540 - LOGO_H / 2 + CHEV.y * LOGO_H;
  const s = opening ? Math.exp(mix(0, Math.log(7), dive)) : mix(1.08, 1, back);
  const tx = opening ? (960 - cx) * dive : 0;
  const ty = opening ? (540 - cy) * dive : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 960 - LOGO_W / 2,
        top: 540 - LOGO_H / 2,
        width: LOGO_W,
        height: LOGO_H,
        transformOrigin: `${CHEV.x * 100}% ${CHEV.y * 100}%`,
        transform: `translate(${tx}px, ${ty}px) scale(${s})`,
        opacity: opening ? 1 - prog(f, T.dive[0] + 4, T.dive[0] + 16) : back,
      }}
    >
      <Img src={staticFile("survue/logo.png")} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

/**
 * An iPhone around one of the app's v4 screens: the shell from the Forma
 * studio (titanium band, black bezel, Dynamic Island). `light` reveals the
 * light-mode screen from the left, up to that share of the screen width.
 */
const Phone = ({
  dark,
  lightSrc,
  light,
  x,
  y,
  h,
  body,
  img,
}: {
  dark: string;
  lightSrc: string;
  light: number;
  x: number;
  y: number;
  h: number;
  body: number;
  img: number;
}) => {
  const k = h / 932;
  const w = 430 * k;
  const bz = 10 * k;
  const band = 4 * k;
  const r = 55 * k;
  const screen = { position: "absolute" as const, left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: r };
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x - w / 2 - bz - band,
          top: y - h / 2 - bz - band,
          width: w + 2 * (bz + band),
          height: h + 2 * (bz + band),
          borderRadius: r + bz + band,
          padding: band,
          boxSizing: "border-box",
          background: "linear-gradient(145deg, #e3e5e2, #a3a6a2 38%, #c9ccc8 62%, #8f928e)",
          boxShadow: "0 0 0 1px #6f726e, 0 60px 120px rgba(0,0,0,0.6)",
          opacity: body,
        }}
      >
        <div style={{ width: "100%", height: "100%", borderRadius: r + bz, background: "#050606" }} />
      </div>
      <Img src={staticFile(dark)} style={{ ...screen, opacity: img }} />
      {light > 0 && (
        <Img
          src={staticFile(lightSrc)}
          style={{ ...screen, opacity: img, clipPath: `inset(0 ${(1 - light) * 100}% 0 0)` }}
        />
      )}
      <div
        style={{
          position: "absolute",
          left: x - 63 * k,
          top: y - h / 2 + 11 * k,
          width: 126 * k,
          height: 37 * k,
          borderRadius: 18.5 * k,
          background: "#050606",
          opacity: Math.max(body, img),
        }}
      />
    </>
  );
};

const LEVELS = [
  { label: "All clear", note: "Car far behind", color: GREEN },
  { label: "Caution", note: "Car approaching", color: AMBER },
  { label: "High risk", note: "Hold your line and stay visible", color: RED },
] as const;

export const Survue = () => {
  const f = useCurrentFrame();
  const color = zone(f);

  const dive = prog(f, T.dive[0], T.dive[1], CAM);
  const chevIn = prog(f, T.dive[0] + 2, T.dive[0] + 10);
  // Two blinks, like the light on the bike.
  const blink =
    f >= T.blink[0] && f < T.blink[1]
      ? 0.5 + 0.5 * Math.cos(((f - T.blink[0]) / 20) * Math.PI * 2)
      : 1;
  const morph = prog(f, T.morph[0], T.morph[1], CAM);
  const dashed = prog(f, T.morph[1] - 8, T.morph[1] + 10);
  const rider = prog(f, T.rider[0], T.rider[1]);
  const carIn = prog(f, T.carIn[0], T.carIn[1], OUT);
  const toAmber = prog(f, T.toAmber[0], T.toAmber[1], CAM);
  const toRed = prog(f, T.toRed[0], T.toRed[1], CAM);
  const amber = prog(f, T.amber[0], T.amber[1]);
  const red = prog(f, T.red[0], T.red[1]);
  const bannerA = prog(f, T.bannerA[0], T.bannerA[1]) * (1 - prog(f, T.bannerR[0], T.bannerR[0] + 6));
  const bannerR = prog(f, T.bannerR[0], T.bannerR[1]);
  const card = prog(f, T.card[0], T.card[1]) * (1 - prog(f, T.cardOut[0], T.cardOut[1], IN));
  const push = prog(f, T.push[0], T.push[1], CAM);
  const pan = prog(f, T.pan[0], T.pan[1], CAM);
  const shift = (960 - ax(215)) * morph * (1 - pan);
  const pull = prog(f, T.pull[0], T.pull[1], CAM);
  const body = prog(f, T.body[0], T.body[1]);
  const screen = prog(f, T.screen[0], T.screen[1]);
  const flanks = prog(f, T.flanks[0], T.flanks[1], CAM);
  const light = prog(f, T.light[0], T.light[1], CAM);
  const drift = prog(f, T.drift[0], T.drift[1], (t) => t);
  const out = prog(f, T.out[0], T.out[1], IN);

  // The chevron rides the logo dive in, then its arms swing open into the road edges.
  const chevS = Math.exp(mix(Math.log(1 / 7), 0, dive));
  const chevX = (960 - LOGO_W / 2 + CHEV.x * LOGO_W - 960) * (1 - dive);
  const chevY = (540 - LOGO_H / 2 + CHEV.y * LOGO_H - 540) * (1 - dive);
  const arm = (base: { x: number; y: number }, edge: typeof EDGE_L) => ({
    x1: mix(APEX.x, edge.x1, morph),
    y1: mix(APEX.y, edge.y1, morph),
    x2: mix(base.x, edge.x2, morph),
    y2: mix(base.y, edge.y2, morph),
  });
  const glowPx = f < T.morph[0] ? 20 + 50 * blink : mix(70, 0, morph);

  // Camera: a slow push while the car closes in, then the whole road shrinks
  // into the centre phone's screen.
  const c = mix(1, 1.08, push);
  const camT = { x: ax(215) * (1 - c) + shift, y: 520 * (1 - c) };
  const sc = Math.exp(mix(Math.log(c), Math.log(PULL_S), pull));
  const tx = mix(camT.x, PULL_T.x, pull);
  const ty = mix(camT.y, PULL_T.y, pull);
  const roadOn = chevIn > 0 && screen < 1;

  // The car: in from below, then up the road towards the rider, smaller as it nears.
  const carX = mix(mix(CARS.green.x, CARS.amber.x, toAmber), CARS.red.x, toRed);
  const carY = mix(mix(mix(ay(700), CARS.green.y, carIn), CARS.amber.y, toAmber), CARS.red.y, toRed);
  const carW = mix(mix(CARS.green.w, CARS.amber.w, toAmber), CARS.red.w, toRed);
  const carH = mix(mix(CARS.green.h, CARS.amber.h, toAmber), CARS.red.h, toRed);
  const level = red > 0.5 ? 2 : amber > 0.5 ? 1 : 0;
  const L = LEVELS[level];
  const roadFill = `linear-gradient(180deg, rgba(255,255,255,0.01), ${color}24)`;

  return (
    <Stage bg={BG}>
      <Glow
        color={color}
        x={mix(960, ax(215), pan)}
        y={f < T.morph[0] ? 540 : 520}
        r={900}
        o={(f < T.morph[0] ? 0.28 * chevIn * blink : mix(0.28, 0.14, morph)) * (1 - pull) * (1 - out)}
      />

      {/* The real v4 ride screens: the road lands in the centre one */}
      {body > 0 && out < 1 && (
        <AbsoluteFill style={{ perspective: 2600 }}>
          <AbsoluteFill
            style={{
              transform: `rotateX(${mix(0, 4, drift)}deg) rotateY(${mix(0, -8, drift)}deg) scale(${mix(1, 0.92, out)})`,
              opacity: 1 - out,
            }}
          >
            {(
              [
                ["green", 960 - 470, -1],
                ["yellow", 960 + 470, 1],
              ] as const
            ).map(([state, x, side]) => {
              const fx = x + side * mix(160, 0, flanks);
              const edge = mix(-260, 2180, light);
              const pw = (760 * 430) / 932;
              return (
                <Phone
                  key={state}
                  dark={`survue/v4-ride-${state}.png`}
                  lightSrc={`survue/v4-ride-${state}-light.png`}
                  light={Math.min(1, Math.max(0, (edge - (fx - pw / 2)) / pw))}
                  x={fx}
                  y={560}
                  h={760}
                  body={flanks * 0.92}
                  img={flanks * 0.92}
                />
              );
            })}
            <Phone
              dark="survue/v4-ride-red.png"
              lightSrc="survue/v4-ride-red-light.png"
              light={Math.min(1, Math.max(0, (mix(-260, 2180, light) - SCREEN.x) / PHONE_W))}
              x={960}
              y={540}
              h={PHONE_H}
              body={body}
              img={screen}
            />
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* The road, in app coordinates */}
      {roadOn && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1920,
            height: 1080,
            transformOrigin: "0 0",
            transform: `translate(${tx}px, ${ty}px) scale(${sc})`,
            opacity: chevIn * (1 - prog(f, T.screen[0] + 4, T.screen[1])),
          }}
        >
          {/* Road surface, tinted by the zone */}
          <div
            style={{
              position: "absolute",
              left: ax(65),
              top: ay(96),
              width: 300 * F,
              height: 444 * F,
              background: roadFill,
              clipPath: `polygon(${(128 / 300) * 100}% 0, ${(172 / 300) * 100}% 0, 100% 100%, 0 100%)`,
              opacity: dashed,
            }}
          />
          <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
            {/* The chevron's arms, solid while they swing open */}
            <g
              transform={`translate(${960 + chevX} ${540 + chevY}) scale(${chevS}) translate(-960 -540)`}
              stroke={color}
              strokeWidth={mix(16 * CS, 2.5 * F, morph)}
              strokeLinecap="round"
              opacity={1 - dashed}
              style={{ filter: `drop-shadow(0 0 ${glowPx}px ${color})` }}
            >
              <line {...arm(BASE_L, EDGE_L)} />
              <line {...arm(BASE_R, EDGE_R)} />
            </g>
            {/* …then the app's dashed road edges and centre line */}
            <g opacity={dashed} fill="none">
              <g stroke="rgba(255,255,255,0.35)" strokeWidth={2.5 * F} strokeDasharray={`${14 * F} ${12 * F}`}>
                <line {...EDGE_L} />
                <line {...EDGE_R} />
              </g>
              <line
                x1={ax(215)}
                y1={ay(96)}
                x2={ax(215)}
                y2={ay(540)}
                stroke="rgba(255,255,255,0.22)"
                strokeWidth={1.5 * F}
                strokeDasharray={`${4 * F} ${10 * F}`}
              />
            </g>
          </svg>

          {/* The rider, at the top of the road */}
          <Img
            src={staticFile("survue/v4-rider.png")}
            style={{
              position: "absolute",
              left: RIDER.x - RIDER.s / 2,
              top: RIDER.y - RIDER.s / 2,
              width: RIDER.s,
              height: RIDER.s,
              opacity: rider,
              transform: `scale(${mix(0.8, 1, rider)})`,
            }}
          />

          {/* The car, coming up from behind, in the zone's colour */}
          {carIn > 0 &&
            (
              [
                ["green", 1 - amber],
                ["amber", amber * (1 - red)],
                ["red", red],
              ] as const
            ).map(([c2, o]) =>
              o > 0 ? (
                <Img
                  key={c2}
                  src={staticFile(`survue/v4-car-${c2}.png`)}
                  style={{
                    position: "absolute",
                    left: carX - carW / 2,
                    top: carY - carH / 2,
                    width: carW,
                    height: carH,
                    opacity: o * carIn,
                  }}
                />
              ) : null,
            )}

          {/* The app's alert banner */}
          {(
            [
              ["amber", bannerA],
              ["red", bannerR],
            ] as const
          ).map(([c2, o]) =>
            o > 0 ? (
              <Img
                key={c2}
                src={staticFile(`survue/v4-banner-${c2}.png`)}
                style={{
                  position: "absolute",
                  left: BANNER[c2].x - BANNER[c2].w / 2,
                  top: BANNER[c2].y - BANNER[c2].h / 2,
                  width: BANNER[c2].w,
                  height: BANNER[c2].h,
                  opacity: o,
                  transform: `translateY(${mix(-16 * F, 0, o)}px)`,
                }}
              />
            ) : null,
          )}
        </div>
      )}

      {/* The app's status card, beside the road */}
      {card > 0 && (
        <div
          style={{
            position: "absolute",
            left: 1180,
            top: 330,
            width: 600,
            opacity: card,
            transform: `translateX(${mix(50, 0, card)}px)`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 52, fontWeight: 600, color: L.color }}>
            <span style={{ width: 20, height: 20, borderRadius: 10, background: L.color }} />
            {L.label}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 18, color: L.color }}>
            <span style={{ fontSize: 230, fontWeight: 600, lineHeight: 1 }}>
              {red > 0 ? (
                <Roll from=" 64" to=" 12" p={prog(f, T.red[0], T.red[1] + 8)} lineHeight={1} />
              ) : (
                <Roll from="110" to=" 64" p={prog(f, T.amber[0], T.amber[1] + 8)} lineHeight={1} />
              )}
            </span>
            <span style={{ fontSize: 80, color: "#bdb4b6" }}>m</span>
          </div>
          <div style={{ fontSize: 44, color: "#d9d0d2", marginTop: 26 }}>{L.note}</div>
        </div>
      )}

      <Logo f={f} />
      <Vignette />
    </Stage>
  );
};
