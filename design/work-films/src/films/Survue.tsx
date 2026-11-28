import {
  AbsoluteFill,
  Img,
  interpolateColors,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Glow } from "../boards/parts";
import { AMBER, BG, Car, Cyclist, GREEN, RED, Warn } from "../boards/Survue";
import { CAM, IN, OUT, Roll, Stage, Vignette, mix, prog } from "../kit";

/**
 * Survue — Work-index banner film. 14 s, loops on the wordmark.
 * Logo → dive into the chevron (the bike light blinks) → its two arms swing
 * upright into the app's lanes, red to green → the cyclist rides at the top,
 * a car comes up from behind (amber, Level Risk 1) → it closes in (red,
 * risk 2) → the whole road shrinks into the real detection screen → logo.
 *
 * The road is laid out in the app's own screen coordinates (×1.6), so the
 * pull-back lands exactly on detection-level-two.png.
 */
export const SURVUE_FRAMES = 420;

const T = {
  dive: [14, 44],
  blink: [44, 84],
  morph: [84, 120],
  rider: [108, 132],
  amber: [150, 172],
  carIn: [140, 192],
  alert: [176, 196],
  push: [150, 262],
  red: [214, 236],
  carNear: [210, 262],
  badge: [238, 262],
  pan: [222, 256],
  badgeOut: [278, 292],
  pull: [290, 328],
  body: [298, 320],
  screen: [326, 338],
  flanks: [332, 362],
  drift: [338, 368],
  out: [368, 392],
  logo: [384, 406],
} as const;

const LOGO_W = 1040;
const LOGO_H = (LOGO_W * 185) / 720;
// Where the chevron sits inside the logo, as a share of its box.
const CHEV = { x: 0.217, y: 0.12 };

// App screen (430×932 capture) → road coordinates.
const F = 1.6;
const RX = 820;
const RY = 100;
const ax = (x: number) => RX + (x - 213) * F;
const ay = (y: number) => RY + (y - 90) * F;
const LANE_L = ax(106);
const LANE_R = ax(320);
const LANE_TOP = ay(90);
const LANE_BOT = ay(588);
const CYC = { x: ax(280.6), y: ay(121.8), h: 130, end: (42.4 * F) / 130 };
const CAR_W = 120;
const CAR = { x: ax(147.5), y1: ay(354.5), y2: ay(205.5), end: (58 * F) / CAR_W };
const ALERT = { x: ax(220), y: ay(623), end: (15 * F) / 50 };

// The centre phone (h 900 at 960,540) and where the road lands inside it.
const PHONE_H = 900;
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

const laneColor = (f: number) =>
  interpolateColors(
    f,
    [T.morph[1] - 12, T.morph[1] + 6, T.amber[0], T.amber[1], T.red[0], T.red[1]],
    [RED, GREEN, GREEN, AMBER, AMBER, RED],
  );
const carColor = (f: number) => interpolateColors(f, [T.red[0], T.red[1]], [AMBER, RED]);

const Logo = ({ f }: { f: number }) => {
  const opening = f < 200;
  const dive = prog(f, T.dive[0], T.dive[1], CAM);
  const back = prog(f, T.logo[0], T.logo[1]);
  if (opening && dive >= 1) return null;
  if (!opening && back <= 0) return null;
  // Opening: zoom into the chevron while carrying it to the centre.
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

/** A phone body around one of the app's own screens. */
const Screen = ({
  src,
  x,
  y,
  h,
  body,
  img,
}: {
  src: string;
  x: number;
  y: number;
  h: number;
  body: number;
  img: number;
}) => {
  const w = (h * 430) / 932;
  const bez = h * 0.014;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x - w / 2 - bez,
          top: y - h / 2 - bez,
          width: w + bez * 2,
          height: h + bez * 2,
          borderRadius: h * 0.075,
          background: "#000",
          boxShadow: `0 0 0 ${bez}px #1d1b20 inset, 0 0 0 1.5px #3a3640 inset, 0 60px 120px rgba(0,0,0,0.65)`,
          opacity: body,
        }}
      />
      <Img
        src={staticFile(src)}
        style={{
          position: "absolute",
          left: x - w / 2,
          top: y - h / 2,
          width: w,
          height: h,
          borderRadius: h * 0.062,
          opacity: img,
        }}
      />
    </>
  );
};

export const Survue = () => {
  const f = useCurrentFrame();
  const lane = laneColor(f);
  const car = carColor(f);

  const dive = prog(f, T.dive[0], T.dive[1], CAM);
  const chevIn = prog(f, T.dive[0] + 2, T.dive[0] + 10);
  // Two blinks, like the light on the bike.
  const blink =
    f >= T.blink[0] && f < T.blink[1]
      ? 0.5 + 0.5 * Math.cos(((f - T.blink[0]) / 20) * Math.PI * 2)
      : 1;
  const morph = prog(f, T.morph[0], T.morph[1], CAM);
  const rider = prog(f, T.rider[0], T.rider[1]);
  const carIn = prog(f, T.carIn[0], T.carIn[1], OUT);
  const near = prog(f, T.carNear[0], T.carNear[1], CAM);
  const alert = prog(f, T.alert[0], T.alert[1]);
  const badge = prog(f, T.badge[0], T.badge[1]) * (1 - prog(f, T.badgeOut[0], T.badgeOut[1], IN));
  const push = prog(f, T.push[0], T.push[1], CAM);
  // The road sits centred until the risk card needs the right-hand side.
  const pan = prog(f, T.pan[0], T.pan[1], CAM);
  const shift = (960 - RX) * morph * (1 - pan);
  const pull = prog(f, T.pull[0], T.pull[1], CAM);
  const body = prog(f, T.body[0], T.body[1]);
  const screen = prog(f, T.screen[0], T.screen[1]);
  const flanks = prog(f, T.flanks[0], T.flanks[1], CAM);
  const drift = prog(f, T.drift[0], T.drift[1], (t) => t);
  const out = prog(f, T.out[0], T.out[1], IN);

  // The chevron rides the logo dive in, then its arms swing upright into lanes.
  const chevS = Math.exp(mix(Math.log(1 / 7), 0, dive));
  const chevX = (960 - LOGO_W / 2 + CHEV.x * LOGO_W - 960) * (1 - dive);
  const chevY = (540 - LOGO_H / 2 + CHEV.y * LOGO_H - 540) * (1 - dive);
  const arm = (base: { x: number; y: number }, laneX: number) => ({
    x1: mix(APEX.x, laneX, morph),
    y1: mix(APEX.y, LANE_TOP, morph),
    x2: mix(base.x, laneX, morph),
    y2: mix(base.y, LANE_BOT, morph),
  });
  const glowPx = f < T.morph[0] ? 20 + 50 * blink : mix(70, 34, morph);

  // Camera: a slow push while the car closes in, then the whole road shrinks
  // into the centre phone's screen.
  const c = mix(1, 1.1, push);
  const camT = { x: RX * (1 - c) + shift, y: 520 * (1 - c) };
  const sc = Math.exp(mix(Math.log(c), Math.log(PULL_S), pull));
  const tx = mix(camT.x, PULL_T.x, pull);
  const ty = mix(camT.y, PULL_T.y, pull);
  const roadOn = chevIn > 0 && screen < 1;

  return (
    <Stage bg={BG}>
      <Glow
        color={lane}
        x={mix(960, RX, pan)}
        y={f < T.morph[0] ? 540 : mix(540, 500, morph)}
        r={900}
        o={(f < T.morph[0] ? 0.28 * chevIn * blink : mix(0.28, 0.16, morph)) * (1 - pull) * (1 - out)}
      />

      {/* The real detection screens: the road lands in the centre one */}
      {body > 0 && out < 1 && (
        <AbsoluteFill style={{ perspective: 2600 }}>
          <AbsoluteFill
            style={{
              transform: `rotateX(${mix(0, 5, drift)}deg) rotateY(${mix(0, -9, drift)}deg) scale(${mix(1, 0.92, out)})`,
              opacity: 1 - out,
            }}
          >
            {[
              ["survue/detection-clear.png", 960 - 450, -1],
              ["survue/detection-level-one.png", 960 + 450, 1],
            ].map(([src, x, side]) => (
              <Screen
                key={src as string}
                src={src as string}
                x={(x as number) + (side as number) * mix(140, 0, flanks)}
                y={560}
                h={780}
                body={flanks * 0.9}
                img={flanks * 0.9}
              />
            ))}
            <Screen src="survue/detection-level-two.png" x={960} y={540} h={PHONE_H} body={body} img={screen} />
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
          <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
            <g
              transform={`translate(${960 + chevX} ${540 + chevY}) scale(${chevS}) translate(-960 -540)`}
              stroke={lane}
              strokeWidth={mix(16 * CS, 12, morph)}
              strokeLinecap="round"
              style={{ filter: `drop-shadow(0 0 ${glowPx}px ${lane})` }}
            >
              <line {...arm(BASE_L, LANE_L)} />
              <line {...arm(BASE_R, LANE_R)} />
            </g>
          </svg>

          {/* Cyclist, riding up at the top of the road */}
          <div
            style={{
              position: "absolute",
              left: CYC.x + Math.sin(f / 9) * 2 * (1 - pull),
              top: CYC.y,
              opacity: rider,
              transform: `translate(-50%, -50%) scale(${mix(0.86, 1, rider) * mix(1, CYC.end, pull)})`,
            }}
          >
            <Cyclist h={CYC.h} />
          </div>

          {/* The car, coming up from behind */}
          {carIn > 0 && (
            <div
              style={{
                position: "absolute",
                left: CAR.x,
                top: mix(mix(1300, CAR.y1, carIn), CAR.y2, near),
                transform: `translate(-50%, -50%) scale(${mix(1, CAR.end, pull)})`,
                filter: `drop-shadow(0 0 14px ${car})`,
              }}
            >
              <Car color={car} w={CAR_W} />
            </div>
          )}

          {/* The app's alert line, under the lanes */}
          <div
            style={{
              position: "absolute",
              left: ALERT.x,
              top: ALERT.y,
              display: "flex",
              alignItems: "center",
              gap: 22,
              fontSize: 50,
              fontWeight: 600,
              whiteSpace: "nowrap",
              opacity: alert,
              transform: `translate(-50%, -50%) translateY(${mix(16, 0, alert)}px) scale(${mix(1, ALERT.end, pull)})`,
            }}
          >
            <Warn size={56} color={car} /> Vehicle Detected at Level Risk 1
          </div>
        </div>
      )}

      {/* The app's risk card */}
      {badge > 0 && (
        <div
          style={{
            position: "absolute",
            left: 1440 - 260,
            top: 250,
            width: 520,
            textAlign: "center",
            opacity: badge,
            transform: `translateX(${mix(50, 0, badge)}px)`,
          }}
        >
          <div
            style={{
              width: 210,
              height: 210,
              borderRadius: 105,
              background: "#fff",
              color: "#000",
              fontSize: 112,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto",
              transform: `scale(${mix(0.7, 1, badge)})`,
            }}
          >
            <Roll from="1" to="2" p={prog(f, T.badge[0] + 6, T.badge[1] + 4)} />
          </div>
          <div style={{ fontSize: 56, fontWeight: 600, marginTop: 44 }}>MEDIUM RISK</div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 30 }}>
            <Warn size={96} color="#fff" />
          </div>
          <div style={{ fontSize: 42, color: "#e4dcde", marginTop: 26, lineHeight: 1.25 }}>
            A vehicle is approaching
            <br />
            from behind
          </div>
        </div>
      )}

      <Logo f={f} />
      <Vignette />
    </Stage>
  );
};
