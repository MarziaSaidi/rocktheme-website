import { SPAN, R0, R1, KOI, SPINE, RIPPLES, FOOD } from "./constants.js";
// Koi as followers of their own heads: the body is a chain, so every turn runs down to the tail by itself.
const rnd = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const polar = (a, r) => [r * Math.sin(a), r * Math.cos(a)];

export function createShoal(seed = 11) {
  const R = rnd(seed);
  const kinds = [
    [1.95, 0.285, 0],
    [1.62, 0.255, 1],
    [1.45, 0.225, 2],
    [1.75, 0.262, 3],
    [1.12, 0.195, 4],
  ];
  const start = [
    [-0.62, 3.45, 1],
    [0.42, 2.75, -1],
    [0.1, 3.7, 1],
    [-0.72, 2.45, 1],
    [0.95, 3.2, -1],
  ];
  const koi = kinds.map(([len, wid, coat], i) => {
    const [a, r, dir] = start[i],
      [x, y] = polar(a, r),
      h = dir > 0 ? -a : Math.PI - a;
    const pts = Array.from({ length: SPINE }, (_, j) => [
      x - (Math.cos(h) * j * len) / (SPINE - 1),
      y - (Math.sin(h) * j * len) / (SPINE - 1),
    ]);
    return {
      len,
      wid,
      coat,
      seed: i * 1.7 + 1,
      x,
      y,
      h,
      v: 0.5,
      dir,
      ph: R() * 6,
      wander: R() * 9,
      lane: r,
      pts,
      beat: 1,
      gulp: 0,
    };
  });
  const ripples = Array.from({ length: RIPPLES }, () => ({ x: 0, y: 0, age: 9, s: 0 }));
  let ri = 0;
  const food = Array.from({ length: FOOD }, () => ({ x: 0, y: 0, size: 0, on: false }));
  const spine = new Float32Array(KOI * SPINE * 2),
    rip = new Float32Array(RIPPLES * 4),
    fd = new Float32Array(FOOD * 3);
  let T = 0,
    nextRing = 1.4,
    startle = 0;
  const ripple = (x, y, s = 1) => {
    ripples[ri] = { x, y, age: 0, s };
    ri = (ri + 1) % RIPPLES;
  };
  const inPond = (x, y, m = 0) => {
    const r = Math.hypot(x, y),
      a = Math.atan2(x, y);
    return r > R0 + m && r < R1 - m && Math.abs(a) < SPAN / 2 - m / r;
  };
  return {
    koi,
    inPond,
    ripple,
    startle() {
      startle = 0.3;
    },
    feed(x, y, n = 3) {
      ripple(x, y, 0.9);
      let k = 0;
      for (const f of food) {
        if (f.on || k >= n) continue;
        const a = R() * 6.28,
          d = k ? 0.12 + R() * 0.22 : 0,
          fx = x + Math.cos(a) * d,
          fy = y + Math.sin(a) * d;
        if (inPond(fx, fy, 0.2)) Object.assign(f, { x: fx, y: fy, on: true, size: 0.001 });
        k++;
      }
    },
    step(dt, pointer) {
      T += dt;
      startle = Math.max(0, startle - dt * 0.9);
      for (const f of food)
        f.size = f.on ? Math.min(0.052, f.size + dt * 0.3) : Math.max(0, f.size - dt * 0.5);
      for (const k of koi) {
        let ax = 0,
          ay = 0,
          want = 0.42 + 0.12 * Math.sin(T * 0.5 + k.seed * 3);
        const r = Math.hypot(k.x, k.y),
          a = Math.atan2(k.x, k.y),
          ur = [k.x / r, k.y / r],
          ut = [ur[1], -ur[0]];
        // cruise along the arc in a lane that slowly wanders
        const lane = clamp(k.lane + 0.45 * Math.sin(T * 0.23 + k.seed * 2.1), R0 + 0.55, R1 - 0.62);
        if (a > SPAN / 2 - 0.42) k.dir = -1;
        if (a < -SPAN / 2 + 0.42) k.dir = 1;
        ax += ut[0] * k.dir + ur[0] * (lane - r) * 0.9;
        ay += ut[1] * k.dir + ur[1] * (lane - r) * 0.9;
        // keep clear of the whole neighbour, not only its head; look a little ahead
        const lx = k.x + Math.cos(k.h) * 0.3,
          ly = k.y + Math.sin(k.h) * 0.3;
        for (const o of koi)
          if (o !== k)
            for (const j of [0, 4, 8]) {
              const dx = lx - o.pts[j][0],
                dy = ly - o.pts[j][1],
                d = Math.hypot(dx, dy) || 1e-3,
                R2 = 1.05 + o.wid;
              if (d < R2) {
                const g = (1 - d / R2) * 3.6;
                ax += (dx / d) * g;
                ay += (dy / d) * g;
              }
            }
        let tgt = null,
          bd = 9;
        for (const f of food)
          if (f.on) {
            const d = Math.hypot(f.x - k.x, f.y - k.y);
            if (d < bd) {
              bd = d;
              tgt = f;
            }
          }
        if (
          tgt &&
          bd < 3.4 &&
          !koi.some((o) => o !== k && Math.hypot(tgt.x - o.x, tgt.y - o.y) < bd)
        ) {
          // the nearest one eats, the rest keep their manners
          ax += ((tgt.x - k.x) / bd) * 3.4;
          ay += ((tgt.y - k.y) / bd) * 3.4;
          want = 0.75 + 0.55 * clamp(bd, 0, 1);
          if (bd < 0.15) {
            tgt.on = false;
            k.gulp = 1;
            ripple(tgt.x, tgt.y, 0.6);
          }
        } else if (pointer && pointer.on) {
          // curious: come close, but keep a polite distance
          const dx = pointer.x - k.x,
            dy = pointer.y - k.y,
            d = Math.hypot(dx, dy);
          if (d < 2.2) {
            const g = d > 0.75 ? 0.95 : -0.8;
            ax += (dx / d) * g;
            ay += (dy / d) * g;
            want += 0.16;
          }
        }
        const lo = R0 + 0.62 - r,
          hi = r - (R1 - 0.58),
          en = Math.abs(a) - (SPAN / 2 - 0.3);
        if (en > 0) {
          ax -= ut[0] * Math.sign(a) * en * 26;
          ay -= ut[1] * Math.sign(a) * en * 26;
        }
        if (lo > 0) {
          ax += ur[0] * lo * 12;
          ay += ur[1] * lo * 12;
        }
        if (hi > 0) {
          ax -= ur[0] * hi * 12;
          ay -= ur[1] * hi * 12;
        }
        want += startle * 1.5;
        const turn = wrap(Math.atan2(ay, ax) - k.h);
        k.w = (k.w || 0) + (clamp(turn * 1.7, -1.35, 1.35) - (k.w || 0)) * (1 - Math.exp(-dt * 5));
        k.h += k.w * dt;
        k.v += (want - k.v) * (1 - Math.exp(-dt * 2.4));
        k.beat = 2.6 + k.v * 5.2 + Math.abs(k.w) * 0.8;
        k.ph += k.beat * dt;
        k.gulp = Math.max(0, k.gulp - dt * 2);
        const hh = k.h + 0.1 * Math.sin(k.ph + 0.4);
        k.x += Math.cos(hh) * k.v * dt;
        k.y += Math.sin(hh) * k.v * dt;
        {
          const q = Math.hypot(k.x, k.y),
            c = clamp(q, R0 + 0.26 + k.wid * 0.5, R1 - 0.28 - k.wid * 0.5),
            b = clamp(Math.atan2(k.x, k.y), -SPAN / 2 + 0.13, SPAN / 2 - 0.13);
          if (c !== q || b !== Math.atan2(k.x, k.y)) {
            const e = 1 - Math.exp(-dt * 14),
              [nx, ny] = polar(b, c);
            k.x += (nx - k.x) * e;
            k.y += (ny - k.y) * e;
          }
        }
        const p = k.pts,
          seg = k.len / (SPINE - 1);
        p[0][0] = k.x;
        p[0][1] = k.y;
        // the first joint keeps the head stiff; the rest are dragged, with a limit on how hard they bend
        let ph = k.h + Math.PI;
        for (let j = 1; j < SPINE; j++) {
          let d = Math.atan2(p[j][1] - p[j - 1][1], p[j][0] - p[j - 1][0]);
          const lim = j < 3 ? 0.07 : j < 8 ? 0.15 : 0.28;
          d = ph + clamp(wrap(d - ph), -lim, lim);
          p[j][0] = p[j - 1][0] + Math.cos(d) * seg;
          p[j][1] = p[j - 1][1] + Math.sin(d) * seg;
          ph = d;
        }
      }
      nextRing -= dt;
      if (nextRing < 0) {
        const k = koi[(R() * KOI) | 0];
        ripple(k.x, k.y, 0.5);
        nextRing = 1.6 + R() * 1.8;
      }
      koi.forEach((k, i) => {
        for (let j = 0; j < SPINE; j++) {
          const q = k.pts,
            A = q[Math.max(0, j - 1)],
            B = q[Math.min(SPINE - 1, j + 1)],
            dx = B[0] - A[0],
            dy = B[1] - A[1],
            l = Math.hypot(dx, dy) || 1,
            s = j / (SPINE - 1);
          const am = k.wid * (0.05 + 0.62 * s * s) * (0.7 + 0.5 * k.v) * Math.sin(k.ph - s * 5.2);
          spine[(i * SPINE + j) * 2] = q[j][0] - (dy / l) * am;
          spine[(i * SPINE + j) * 2 + 1] = q[j][1] + (dx / l) * am;
        }
      });
      ripples.forEach((q, i) => {
        q.age += dt;
        const f = clamp(1 - q.age / 1.9, 0, 1);
        rip.set([q.x, q.y, q.age, q.s * f * f], i * 4);
      });
      food.forEach((q, i) => fd.set([q.x, q.y, q.size], i * 3));
    },
    spine,
    rip,
    fd,
  };
}
