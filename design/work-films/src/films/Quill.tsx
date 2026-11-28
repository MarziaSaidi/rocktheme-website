import type { CSSProperties } from "react";
import {
  AbsoluteFill,
  Img,
  interpolateColors,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  CAM,
  IN,
  NIGHT,
  OUT,
  Roll,
  Stage,
  Vignette,
  mix,
  prog,
  tw,
} from "../kit";

/**
 * Quill & Pigeon — Work-index banner film. 14 s at 30 fps, loops on the wordmark.
 *
 * One camera travels over one contact table:
 * wordmark → the uploaded file → cells pour out into rows → push into Mia's
 * unreadable birthday → it rolls to the format the app asks for → pull back to
 * the review → import → real result counts → back to the wordmark.
 */
export const QUILL_FRAMES = 420;

const C = {
  ...NIGHT,
  cell: "#1a1227",
  cellLine: "#33264a",
  rose: "#e58aa0",
  roseBg: "#2a1322",
  green: "#9ccc8a",
  greenBg: "#17221a",
  amber: "#e2bd74",
  amberBg: "#272013",
  button: "#ede6f5",
};

// ——— Table geometry (table space, px) ———
const COLS = [
  { label: "Nickname", w: 250 },
  { label: "First name", w: 330 },
  { label: "Last name", w: 330 },
  { label: "Birthday", w: 420 },
];
const GAP = 16;
const ROW_H = 100;
const ROW_STEP = 116;
const HEAD = 64;
const TABLE_W = COLS.reduce((s, c) => s + c.w, 0) + GAP * (COLS.length - 1);
const colX = (i: number) =>
  COLS.slice(0, i).reduce((s, c) => s + c.w + GAP, 0);
const rowY = (r: number) => HEAD + r * ROW_STEP;

const ROWS: string[][] = [
  ["Liz", "Elizabeth", "Brown", "07-11-1984"],
  ["Rob", "Robert", "Smith", "04-22-1987"],
  ["Annie", "Anna", "O’Connor", "08-11-1989"],
  ["Rob 1", "Roberta", "Harris", "11-02"],
  ["Dan", "Jane", "Garcia", ""],
  ["Mia", "Maria", "Lopez", "02-30-1994"],
];
const MIA = 5;
const BAD = "02-30-1994";
const GOOD = "06-12-1985";
const TABLE_H = rowY(ROWS.length - 1) + ROW_H;
const BTN_W = 330;

// Focus points in table space
const DATE_X = colX(3) + COLS[3]!.w / 2;
const DATE_Y = rowY(MIA) + ROW_H / 2;
const MID_X = TABLE_W / 2;
const MID_Y = TABLE_H / 2;

// ——— Timeline (frames) ———
const T = {
  dive: [16, 40],
  chip: [30, 48],
  pour: [62, 118],
  flag: [120, 134],
  push: [134, 176],
  roll: [184, 214],
  ok: [204, 220],
  pull: [234, 276],
  chrome: [252, 282],
  press: [292, 300],
  grow: [300, 330],
  counts: [318, 346],
  rows: [328, 352],
  fold: [366, 392],
  mark: [388, 410],
} as const;

type Cam = { fx: number; fy: number; s: number; rx: number; rz: number };
const SHOTS: { at: number; cam: Cam }[] = [
  { at: 0, cam: { fx: MID_X, fy: MID_Y, s: 1.02, rx: 20, rz: -4 } },
  { at: 118, cam: { fx: MID_X, fy: MID_Y + 20, s: 1.12, rx: 16, rz: -3 } },
  { at: 134, cam: { fx: MID_X, fy: MID_Y + 20, s: 1.14, rx: 16, rz: -3 } },
  { at: 176, cam: { fx: DATE_X, fy: DATE_Y + 40, s: 2.75, rx: 0, rz: 0 } },
  { at: 234, cam: { fx: DATE_X, fy: DATE_Y + 40, s: 2.9, rx: 0, rz: 0 } },
  { at: 276, cam: { fx: MID_X, fy: MID_Y + 30, s: 0.94, rx: 0, rz: 0 } },
  { at: 420, cam: { fx: MID_X, fy: MID_Y + 30, s: 0.97, rx: 0, rz: 0 } },
];

const camAt = (f: number): Cam => {
  let i = 0;
  while (i < SHOTS.length - 2 && f >= SHOTS[i + 1]!.at) i++;
  const a = SHOTS[i]!;
  const b = SHOTS[i + 1]!;
  const moving = !(a.cam.s === b.cam.s && a.cam.fx === b.cam.fx);
  const p = prog(f, a.at, b.at, moving && b.at - a.at < 60 ? CAM : (t) => t);
  return {
    fx: mix(a.cam.fx, b.cam.fx, p),
    fy: mix(a.cam.fy, b.cam.fy, p),
    s: Math.exp(mix(Math.log(a.cam.s), Math.log(b.cam.s), p)),
    rx: mix(a.cam.rx, b.cam.rx, p),
    rz: mix(a.cam.rz, b.cam.rz, p),
  };
};

// ——— Pieces ———
const cellBase: CSSProperties = {
  position: "absolute",
  height: ROW_H,
  borderRadius: 12,
  boxSizing: "border-box",
  display: "flex",
  alignItems: "center",
  padding: "0 30px",
  fontSize: 42,
  letterSpacing: "-0.01em",
  whiteSpace: "nowrap",
};

const Check = ({ p, size }: { p: number; size: number }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <circle
      cx="24"
      cy="24"
      r="20"
      stroke="currentColor"
      strokeWidth="2.5"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - p}
    />
    <path
      d="m15 24.5 6.5 6.5L33.5 18"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - tw(p, 0.35, 1, 0, 1)}
    />
  </svg>
);

const FileIcon = () => (
  <svg width="96" height="96" viewBox="0 0 24 24" fill="none">
    <path
      d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"
      stroke={C.lavender}
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path d="M14 3v5h5" stroke={C.lavender} strokeWidth="1.4" />
    <path
      d="M8.5 12.5h7M8.5 15.5h7M12 11v7"
      stroke={C.lavender}
      strokeWidth="1.2"
    />
  </svg>
);

const Table = ({ f }: { f: number }) => {
  const flag = prog(f, T.flag[0], T.flag[1]);
  const roll = prog(f, T.roll[0], T.roll[1], (t) => t);
  const ok = prog(f, T.ok[0], T.ok[1]);
  const chrome = prog(f, T.chrome[0], T.chrome[1]);
  const press = f < T.press[0] ? 0 : prog(f, T.press[0], T.press[1], IN);
  const grow = prog(f, T.grow[0], T.grow[1]);
  return (
    <div style={{ position: "relative", width: TABLE_W, height: TABLE_H }}>
      {/* Column labels */}
      {COLS.map((c, i) => (
        <div
          key={c.label}
          style={{
            position: "absolute",
            left: colX(i) + 30,
            top: 4,
            fontSize: 26,
            color: C.muted,
            opacity: prog(f, T.pour[0] + i * 3, T.pour[0] + 20 + i * 3),
          }}
        >
          {c.label}
        </div>
      ))}
      {ROWS.map((row, r) =>
        row.map((text, c) => {
          const order = r * 1.6 + c * 0.9;
          const start = T.pour[0] + order * 4;
          const p = prog(f, start, start + 26);
          // Each cell flies out of the file chip at the table's centre.
          const x0 = MID_X - COLS[c]!.w / 2;
          const y0 = MID_Y - ROW_H / 2 - 40;
          const x = mix(x0, colX(c), p);
          const y = mix(y0, rowY(r), p);
          const isDate = r === MIA && c === 3;
          const empty = text === "";
          let border = C.cellLine;
          let bg = C.cell;
          if (isDate) {
            border = flag > 0 ? C.rose : C.cellLine;
            bg = flag > 0 ? C.roseBg : C.cell;
            if (ok > 0) {
              border = C.green;
              bg = C.greenBg;
            }
          }
          return (
            <div
              key={`${r}-${c}`}
              style={{
                ...cellBase,
                left: x,
                top: y,
                width: COLS[c]!.w,
                opacity: p,
                scale: String(mix(0.55, 1, p)),
                border: `${isDate && flag > 0 ? 2 : 1.5}px solid ${border}`,
                background: bg,
                color: empty ? C.muted : C.text,
                justifyContent: isDate ? "space-between" : "flex-start",
              }}
            >
              {isDate ? (
                <>
                  <Roll from={BAD} to={GOOD} p={roll} stagger={0.5} />
                  <span
                    style={{
                      color: C.green,
                      display: "flex",
                      opacity: ok,
                    }}
                  >
                    <Check p={ok} size={46} />
                  </span>
                </>
              ) : empty ? (
                <span style={{ opacity: 0.55 }}>mm-dd-yyyy</span>
              ) : (
                text
              )}
            </div>
          );
        }),
      )}
      {/* The app's own validation message, under Mia's birthday */}
      <div
        style={{
          position: "absolute",
          left: colX(3) + 4,
          top: rowY(MIA) + ROW_H + 12,
          fontSize: 27,
          color: C.rose,
          opacity: flag * (1 - ok),
          translate: `0px ${mix(-8, 0, flag)}px`,
          whiteSpace: "nowrap",
        }}
      >
        Enter a date like 06-12-1985
      </div>
      {/* Review chrome, revealed on the pull back */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: -150,
          opacity: chrome,
          translate: `0px ${mix(16, 0, chrome)}px`,
        }}
      >
        <div style={{ fontSize: 56, fontWeight: 600, letterSpacing: "-0.02em" }}>
          Import Contacts
        </div>
        <div style={{ fontSize: 26, color: C.muted, marginTop: 10 }}>
          Review and edit your imported contacts before submitting.
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: TABLE_H + 52,
          fontSize: 26,
          color: C.muted,
          opacity: chrome,
        }}
      >
        You can add up to 100 recipients.
      </div>
      <div
        style={{
          position: "absolute",
          right: 0,
          top: TABLE_H + 30,
          height: 76,
          padding: "0 34px",
          borderRadius: 12,
          background: C.button,
          color: "#1a1227",
          fontSize: 30,
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          opacity: chrome * (1 - grow),
          scale: String(1 - 0.06 * Math.sin(press * Math.PI)),
          translate: `0px ${mix(16, 0, chrome)}px`,
        }}
      >
        Import 6 Contacts
      </div>
    </div>
  );
};

const Result = ({ f }: { f: number }) => {
  const grow = prog(f, T.grow[0], T.grow[1]);
  const counts = prog(f, T.counts[0], T.counts[1]);
  const rows = (i: number) => prog(f, T.rows[0] + i * 6, T.rows[1] + i * 6);
  const fold = prog(f, T.fold[0], T.fold[1], CAM);
  if (f < T.grow[0] || f > T.mark[1]) return null;
  const lineFade = 1 - prog(f, T.mark[0] + 4, T.mark[1]);
  // Grows out of the Import button's place (lower right of the table at the
  // pulled-back camera) to a full card, then folds to the ink line.
  const cam = camAt(f);
  const bx = 960 + (TABLE_W - BTN_W / 2 - cam.fx) * cam.s;
  const by = 540 + (TABLE_H + 30 + 38 - cam.fy) * cam.s;
  const w = mix(mix(BTN_W * cam.s, 1560, grow), WORD_W, fold);
  const h = mix(mix(76 * cam.s, 780, grow), 3, OUT(fold));
  const cx = mix(mix(bx, 960, grow), 960, fold);
  const cy = mix(mix(by, 540, grow), 540 + WORD_H / 2 + 26, fold);
  const inner = Math.min(
    prog(f, T.grow[0] + 10, T.grow[1]),
    1 - prog(f, T.fold[0], T.fold[0] + 10),
  );
  const Num = ({ n, label, p }: { n: string; label: string; p: number }) => (
    <div style={{ opacity: p, translate: `0px ${mix(30, 0, p)}px` }}>
      <div
        style={{
          fontSize: 230,
          lineHeight: 1,
          letterSpacing: "-0.04em",
        }}
      >
        <Roll from="0" to={n} p={p} />
      </div>
      <div style={{ fontSize: 40, color: C.muted, marginTop: 16 }}>{label}</div>
    </div>
  );
  return (
    <div
      style={{
        position: "absolute",
        left: cx - w / 2,
        top: cy - h / 2,
        width: w,
        height: h,
        borderRadius: mix(12, 28, grow) * (1 - fold),
        background: interpolateColors(
          fold > 0 ? fold : grow,
          fold > 0 ? [0, 0.5, 1] : [0, 0.25, 1],
          fold > 0
            ? [C.surface, C.surface, C.lavender]
            : [C.button, C.surface, C.surface],
        ),
        border: `1.5px solid ${fold > 0.5 ? "transparent" : C.cellLine}`,
        boxShadow: `0 ${40 * grow * (1 - fold)}px ${120 * grow * (1 - fold)}px rgba(4,2,8,0.6)`,
        opacity: lineFade,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "84px 100px",
          opacity: inner,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ fontSize: 44, color: C.muted }}>Import completed</div>
          <div style={{ display: "flex", gap: 130, marginTop: 70 }}>
            <Num n="5" label="added" p={counts} />
            <Num n="1" label="merged" p={prog(f, T.counts[0] + 6, T.counts[1] + 6)} />
          </div>
          <div
            style={{
              fontSize: 42,
              color: C.amber,
              marginTop: 66,
              opacity: rows(2),
            }}
          >
            3 warnings to review
          </div>
        </div>
        <div
          style={{
            width: 680,
            display: "flex",
            flexDirection: "column",
            gap: 26,
            paddingTop: 128,
          }}
        >
          {[
            {
              name: "Dan",
              note: "Saved successfully",
              c: C.green,
              bg: C.greenBg,
            },
            {
              name: "Mia",
              note: "Merged with existing contact",
              c: C.amber,
              bg: C.amberBg,
            },
          ].map((r, i) => (
            <div
              key={r.name}
              style={{
                opacity: rows(i),
                translate: `${mix(60, 0, rows(i))}px 0px`,
                background: r.bg,
                border: `1.5px solid ${r.c}55`,
                borderRadius: 16,
                padding: "30px 36px",
              }}
            >
              <div style={{ fontSize: 50, fontWeight: 600 }}>{r.name}</div>
              <div style={{ fontSize: 38, color: r.c, marginTop: 10 }}>
                {r.note}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const WORD_W = 1240;
const WORD_H = (WORD_W * 180) / 1600;

const Wordmark = ({ f }: { f: number }) => {
  // Opening: hold, then dive into the ampersand.
  const dive = prog(f, T.dive[0], T.dive[1], IN);
  // Closing: the folded line wipes the wordmark back in.
  const mark = prog(f, T.mark[0], T.mark[1]);
  const opening = f < 200;
  if (opening && dive >= 1) return null;
  if (!opening && f < T.mark[0]) return null;
  const scale = opening ? Math.exp(mix(0, Math.log(16), dive)) : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: 960 - WORD_W / 2,
        top: 540 - WORD_H / 2,
        width: WORD_W,
        height: WORD_H,
        scale: String(scale),
        transformOrigin: "47.2% 58%",
        opacity: opening ? 1 - prog(f, T.dive[1] - 8, T.dive[1]) : 1,
        clipPath: opening
          ? undefined
          : `inset(${mix(50, 0, mark)}% 0% ${mix(50, 0, mark)}% 0%)`,
      }}
    >
      <Img
        src={staticFile("quill/wordmark.png")}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
};

const Chip = ({ f }: { f: number }) => {
  const inP = prog(f, T.chip[0], T.chip[1]);
  const out = prog(f, T.pour[0] - 4, T.pour[0] + 14, IN);
  if (inP <= 0 || out >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 960,
        top: 540,
        translate: "-50% -50%",
        scale: String(mix(0.86, 1, inP) * mix(1, 0.7, out)),
        opacity: inP * (1 - out),
        display: "flex",
        alignItems: "center",
        gap: 36,
        padding: "48px 64px",
        borderRadius: 18,
        border: `1.5px solid ${C.cellLine}`,
        background: C.cell,
        whiteSpace: "nowrap",
      }}
    >
      <FileIcon />
      <div>
        <div style={{ fontSize: 34, color: C.muted }}>Selected file</div>
        <div style={{ fontSize: 64, marginTop: 8, letterSpacing: "-0.01em" }}>
          Quill_and_Pigeon_Contact_Import.csv
        </div>
      </div>
    </div>
  );
};

export const Quill = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const tableOut = prog(f, T.grow[0] + 4, T.grow[1] - 6);
  return (
    <Stage>
      <AbsoluteFill style={{ perspective: 2400 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: TABLE_W,
            height: TABLE_H,
            transformOrigin: "0 0",
            transform: `translate(960px, 540px) rotateX(${cam.rx}deg) rotateZ(${cam.rz}deg) scale(${cam.s}) translate(${-cam.fx}px, ${-cam.fy}px)`,
            opacity: 1 - tableOut,
            filter: tableOut > 0 ? `blur(${tableOut * 8}px)` : undefined,
          }}
        >
          {f >= T.pour[0] - 2 && f < T.grow[1] && <Table f={f} />}
        </div>
      </AbsoluteFill>
      <Chip f={f} />
      <Result f={f} />
      <Wordmark f={f} />
      <Vignette />
    </Stage>
  );
};

export const quillStoryboard = [
  { frame: 0, title: "Wordmark", note: "Loop point. Holds half a second." },
  { frame: 30, title: "Into the ink", note: "Camera dives through the ampersand." },
  { frame: 46, title: "The uploaded file", note: "The real file name from the case study." },
  { frame: 100, title: "Cells pour out", note: "Each cell flies from the file into its row." },
  { frame: 150, title: "One date the app can’t read", note: "Mia’s birthday turns rose with the app’s message." },
  { frame: 200, title: "Rolls to the right format", note: "Push in; digits roll to the helper’s example." },
  { frame: 228, title: "Accepted", note: "Green border, check draws." },
  { frame: 285, title: "The review", note: "Pull back to the whole table, ready to import." },
  { frame: 350, title: "Import completed", note: "Real counts: 5 added, 1 merged, 3 warnings." },
  { frame: 398, title: "Back to the wordmark", note: "Card folds to a line that opens on the logo." },
];

