import { BufferAttribute, BufferGeometry, Color, Mesh, MeshStandardMaterial, Vector3 } from "three";

import { applyWaterlineContact } from "./rocks";

/*
 * Where in the doorway's texture atlas (intro-arch.glb, 2048²) the big cracked
 * block sits: clean stone, no moss or ivy. Each flagstone is painted with its
 * own crop of it, turned its own way.
 */
const ATLAS_STONE = { u0: 0.295, v0: 0.355, u1: 0.435, v1: 0.555 } as const;
/** Atlas units per metre: the grain at about the doorway's own scale. */
const ATLAS_PER_METRE = 0.2;

/*
 * A crazy-paved path of real flagstones in the doorway's own stone.
 *
 * The path is cut into irregular stones the way a mason lays crazy paving:
 * random cells (a Voronoi split of the path's strip), each pulled in from its
 * neighbours to leave a gap, its corners knocked off and its edges chipped.
 * Every stone has a nearly flat, uneven top, a worn bevel and real thickness,
 * and is painted with its own turned crop of the doorway's texture, a shade
 * lighter or darker than its neighbours. Moss creeps in from the joints, and
 * the border stones tip into the lake so the water takes their outer edges.
 * The caller lights the joints with the doorway's crack light.
 *
 * All the stones are one mesh. Each vertex knows its stone's place along the
 * path, so the paving can rise out of the lake stone by stone in the vertex
 * shader as the front passes (`setFront`).
 */

export type Frame = { centre: Vector3; across: Vector3 };

export type FlagstonesOptions = Readonly<{
  /** The path's length, metres along its centre line. */
  length: number;
  halfWidth: number;
  /** Out to here the paving is dry and level; beyond it the stones tip into the lake. */
  dryHalfWidth?: number;
  /** The centre line and the across direction at `s` metres along. */
  frameAt: (s: number) => Frame;
  /** The top of the paving at `s`: sinking past the last lamp. */
  topAt: (s: number) => number;
  rng: () => number;
  /** The doorway's own stone: its colour, normal and roughness maps paint the paving. */
  stone?: MeshStandardMaterial | null;
}>;

export type Flagstones = Readonly<{
  mesh: Mesh;
  /** How far along the path the paving has risen, metres. */
  setFront: (front: number) => void;
  /**
   * How far along the path the light has been, metres. Stones past it stand
   * in the dark; the light brings them up as it passes.
   */
  setLit: (lit: number) => void;
  dispose: () => void;
}>;

type P = { s: number; a: number };

/** Keeps the side of the line through `on` (normal `n`) that `n` points away from. */
function clip(polygon: P[], on: P, n: P): P[] {
  const out: P[] = [];
  const side = (p: P) => (p.s - on.s) * n.s + (p.a - on.a) * n.a;
  for (let i = 0; i < polygon.length; i++) {
    const p = polygon[i]!;
    const q = polygon[(i + 1) % polygon.length]!;
    const dp = side(p);
    const dq = side(q);
    if (dp <= 0) out.push(p);
    if (dp <= 0 !== dq <= 0) {
      const t = dp / (dp - dq);
      out.push({ s: p.s + (q.s - p.s) * t, a: p.a + (q.a - p.a) * t });
    }
  }
  return out;
}

const STONE_VERTEX_HEAD = /* glsl */ `
attribute vec2 aStone;
attribute float aEdge;
uniform float uFront;
varying float vStoneAlong;
varying vec3 vStoneWorld;
varying float vStoneSeed;
varying float vEdge;
`;
const NOISE = /* glsl */ `
float stoneHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float stoneNoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(stoneHash(i), stoneHash(i + vec3(1, 0, 0)), f.x), mix(stoneHash(i + vec3(0, 1, 0)), stoneHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(stoneHash(i + vec3(0, 0, 1)), stoneHash(i + vec3(1, 0, 1)), f.x), mix(stoneHash(i + vec3(0, 1, 1)), stoneHash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float stoneFbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * stoneNoise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}
`;

export function createFlagstones(options: FlagstonesOptions): Flagstones {
  const { length, halfWidth: HW, frameAt, topAt, rng } = options;
  const DRY = options.dryHalfWidth ?? HW * 0.45;

  // ---- seeds: retain stone scale as the causeway becomes wider
  // Thrown, not gridded: uneven rows of two to four, big and small mixed.
  const seeds: P[] = [];
  for (let s = 0.1; s < length - 0.2;) {
    const along = 0.3 + rng() * 0.32;
    const rows = Math.max(2, Math.round((HW * 2) / 0.65)) + Math.floor(rng() * 2.6);
    for (let r = 0; r < rows; r++) {
      seeds.push({
        s: s + (rng() - 0.5) * along * 1.1,
        a: -HW + ((r + 0.2 + rng() * 0.6) / rows) * HW * 2,
      });
    }
    s += along;
  }

  const GAP = 0.028;
  const START = 0.15;
  const END = length - 0.2;

  const positions: number[] = [];
  const colours: number[] = [];
  const stoneAttr: number[] = [];
  const uvs: number[] = [];
  const edges: number[] = [];
  const index: number[] = [];
  const tone = new Color();
  const shade = new Color();

  seeds.forEach((seed) => {
    // The cell: the strip near the seed, cut by every near neighbour's bisector.
    let polygon: P[] = [
      { s: seed.s - 1.2, a: -HW },
      { s: seed.s + 1.2, a: -HW },
      { s: seed.s + 1.2, a: HW },
      { s: seed.s - 1.2, a: HW },
    ];
    polygon = clip(polygon, { s: START, a: 0 }, { s: -1, a: 0 });
    polygon = clip(polygon, { s: END, a: 0 }, { s: 1, a: 0 });
    // The path's own edge, a little ragged.
    polygon = clip(polygon, { s: 0, a: HW - GAP * 0.5 - rng() * 0.05 }, { s: 0, a: 1 });
    polygon = clip(polygon, { s: 0, a: -HW + GAP * 0.5 + rng() * 0.05 }, { s: 0, a: -1 });
    for (const other of seeds) {
      if (other === seed) continue;
      const ds = other.s - seed.s;
      const da = other.a - seed.a;
      const d = Math.hypot(ds, da);
      if (d > 1.4 || d < 1e-6) continue;
      const n = { s: ds / d, a: da / d };
      // The bisector, moved back toward this seed by half the gap.
      const half = d / 2 - GAP / 2;
      polygon = clip(polygon, { s: seed.s + n.s * half, a: seed.a + n.a * half }, n);
      if (polygon.length < 3) return;
    }
    if (polygon.length < 3) return;

    // Knock the corners off and chip the edges.
    const chamfered: P[] = [];
    for (let i = 0; i < polygon.length; i++) {
      const prev = polygon[(i + polygon.length - 1) % polygon.length]!;
      const p = polygon[i]!;
      const next = polygon[(i + 1) % polygon.length]!;
      const lp = Math.hypot(prev.s - p.s, prev.a - p.a);
      const ln = Math.hypot(next.s - p.s, next.a - p.a);
      const cut = Math.min(0.045 + rng() * 0.03, lp * 0.3, ln * 0.3);
      chamfered.push({
        s: p.s + ((prev.s - p.s) / lp) * cut,
        a: p.a + ((prev.a - p.a) / lp) * cut,
      });
      // Midway along the edge to the next corner, a small chip.
      chamfered.push({
        s: p.s + ((next.s - p.s) / ln) * cut,
        a: p.a + ((next.a - p.a) / ln) * cut,
      });
      if (ln > 0.18) {
        const t = 0.35 + rng() * 0.3;
        const inward = (rng() - 0.3) * 0.018;
        // Inward normal of the edge (the polygon winds anticlockwise in s, a).
        const ns = -(next.a - p.a) / ln;
        const na = (next.s - p.s) / ln;
        chamfered.push({
          s: p.s + (next.s - p.s) * t - ns * inward,
          a: p.a + (next.a - p.a) * t - na * inward,
        });
      }
    }
    // Area sign: make the outline wind one way for the triangles below.
    let area = 0;
    for (let i = 0; i < chamfered.length; i++) {
      const p = chamfered[i]!;
      const q = chamfered[(i + 1) % chamfered.length]!;
      area += p.s * q.a - q.s * p.a;
    }
    if (area < 0) chamfered.reverse();

    const centre = chamfered.reduce((c, p) => ({ s: c.s + p.s, a: c.a + p.a }), { s: 0, a: 0 });
    centre.s /= chamfered.length;
    centre.a /= chamfered.length;

    // With the doorway's map: each stone a little lighter or darker, the odd one warmer or greener.
    const painted = Boolean(options.stone?.map);
    const pick = rng();
    if (pick < 0.7) tone.setHSL(0.62 + rng() * 0.1, 0.03 + rng() * 0.05, 0.11 + rng() * 0.09);
    else if (pick < 0.86)
      tone.setHSL(0.22 + rng() * 0.12, 0.03 + rng() * 0.04, 0.12 + rng() * 0.06);
    else tone.setHSL(0.06 + rng() * 0.05, 0.05 + rng() * 0.05, 0.13 + rng() * 0.07);
    if (painted) {
      // Down to the doorway's charcoal: its tops face the sky and catch more light.
      const level = 0.4 + rng() * 0.22;
      tone.setRGB(level, level * (0.97 + rng() * 0.05), level * (0.95 + rng() * 0.06));
    }

    // This stone's crop of the atlas: as large as fits, somewhere in the block, turned.
    const reach = chamfered.reduce(
      (r, p) => Math.max(r, Math.hypot(p.s - centre.s, p.a - centre.a)),
      0.05,
    );
    const spanU = ATLAS_STONE.u1 - ATLAS_STONE.u0;
    const spanV = ATLAS_STONE.v1 - ATLAS_STONE.v0;
    const k = Math.min(ATLAS_PER_METRE, (Math.min(spanU, spanV) * 0.46) / reach);
    const cu = ATLAS_STONE.u0 + reach * k + rng() * Math.max(0, spanU - 2 * reach * k);
    const cv = ATLAS_STONE.v0 + reach * k + rng() * Math.max(0, spanV - 2 * reach * k);
    const turn = rng() * Math.PI * 2;
    const cos = Math.cos(turn) * k;
    const sin = Math.sin(turn) * k;
    const uvOf = (p: P) => {
      const ds = p.s - centre.s;
      const da = p.a - centre.a;
      return [cu + ds * cos - da * sin, cv + ds * sin + da * cos];
    };

    /*
     * Where the path goes under, each stone sinks at its own place along it,
     * so the water takes the paving along a ragged line, never a square end.
     * (A hash of the stone's place, not the generator: another draw would
     * reshuffle every stone after it.)
     */
    const hashed = Math.abs(Math.sin(centre.s * 12.9898 + centre.a * 78.233) * 43758.5453) % 1;
    const top = topAt(centre.s + (hashed - 0.5) * 2.2) - rng() * 0.025;
    const tiltS = (rng() - 0.5) * 0.06;
    const tiltA = (rng() - 0.5) * 0.06;
    const dome = 0.002 + rng() * 0.006;
    const BEVEL = 0.03;
    const THICK = 0.17;
    const seedValue = rng();

    const world = (p: P, y: number) => {
      const { centre: c, across } = frameAt(p.s);
      const w = c.clone().addScaledVector(across, p.a);
      return [w.x, y, w.z];
    };
    // Toward the path's border the stones tip down into the lake, so the
    // water takes their outer edges along a ragged line, as at the doorway's foot.
    const dip = 0.7 + rng() * 0.6;
    const border = (p: P) => {
      const t = Math.min(1, Math.max(0, (Math.abs(p.a) - DRY) / (HW - DRY)));
      return Math.pow(t * t * (3 - 2 * t), 1.4) * 0.12 * dip;
    };
    const height = (p: P, ring: number) =>
      top -
      border(p) +
      (p.s - centre.s) * tiltS +
      (p.a - centre.a) * tiltA +
      dome * (1 - ring * ring) -
      (ring >= 1 ? BEVEL * 0.6 : 0);

    const base = positions.length / 3;
    const push = (xyz: number[], c: Color, p: P, edge: number) => {
      positions.push(xyz[0]!, xyz[1]!, xyz[2]!);
      colours.push(c.r, c.g, c.b);
      stoneAttr.push(centre.s, seedValue);
      const uv = uvOf(p);
      uvs.push(uv[0]!, uv[1]!);
      edges.push(edge);
    };
    const count = chamfered.length;
    // Rings: centre (0), mid (0.55), bevel start (0.88), edge (1, dropped), bottom.
    const ringAt = (p: P, k: number): P => ({
      s: centre.s + (p.s - centre.s) * k,
      a: centre.a + (p.a - centre.a) * k,
    });
    push(world(centre, height(centre, 0)), tone, centre, 0);
    const rings = [0.55, 0.95, 1];
    rings.forEach((k, r) => {
      chamfered.forEach((p) => {
        const q = ringAt(p, k);
        // Worn edges are a little darker; the centre a touch lighter.
        shade.copy(tone).multiplyScalar(r === 2 ? 0.78 : r === 1 ? 0.95 : 1.04);
        push(
          world(q, height(q, k) + (r === 0 ? (rng() - 0.5) * 0.008 : 0)),
          shade,
          q,
          r === 0 ? 0 : r === 1 ? 0.55 : 1,
        );
      });
    });
    // The side, down into the water: its own top edge, so the arris is sharp.
    chamfered.forEach((p) => {
      shade.copy(tone).multiplyScalar(0.55);
      push(world(p, height(p, 1)), shade, p, 0.45);
    });
    chamfered.forEach((p) => {
      shade.copy(tone).multiplyScalar(0.35);
      // The side takes the stone's own grain, drawn down from its edge.
      push(
        world(p, top - THICK),
        shade,
        { s: p.s + (p.s - centre.s) * 0.25, a: p.a + (p.a - centre.a) * 0.25 },
        0.2,
      );
    });
    const ring = (r: number, i: number) => base + 1 + r * count + (i % count);
    // Centre fan.
    for (let i = 0; i < count; i++) index.push(base, ring(0, i), ring(0, i + 1));
    // Ring bands (0 to 2), then the side (3 to 4).
    for (const r of [0, 1, 3]) {
      for (let i = 0; i < count; i++) {
        const a = ring(r, i);
        const b = ring(r, i + 1);
        const c = ring(r + 1, i);
        const d = ring(r + 1, i + 1);
        index.push(a, c, b, b, c, d);
      }
    }
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("color", new BufferAttribute(new Float32Array(colours), 3));
  geometry.setAttribute("aStone", new BufferAttribute(new Float32Array(stoneAttr), 2));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  geometry.setAttribute("aEdge", new BufferAttribute(new Float32Array(edges), 1));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  // The triangles were wound in (s, a); make sure the tops face up.
  {
    const normal = geometry.attributes.normal as BufferAttribute;
    let up = 0;
    for (let i = 0; i < normal.count; i++) up += normal.getY(i);
    if (up < 0) {
      for (let i = 0; i < index.length; i += 3) {
        const t = index[i + 1]!;
        index[i + 1] = index[i + 2]!;
        index[i + 2] = t;
      }
      geometry.setIndex(index);
      geometry.computeVertexNormals();
    }
  }

  const front = { value: -10 };
  const lit = { value: 1000 };
  const arch = options.stone ?? null;
  const material = new MeshStandardMaterial({
    vertexColors: true,
    // The doorway's stone exactly: its maps, rough and dry, wet only at the water.
    map: arch?.map ?? null,
    normalMap: arch?.normalMap ?? null,
    normalScale: arch?.normalScale.clone(),
    roughnessMap: arch?.roughnessMap ?? null,
    roughness: arch ? 0.95 : 0.82,
    metalness: 0.02,
  });
  // Wet and dark only where the sides meet the lake, as at the doorway's foot.
  applyWaterlineContact(material, { value: 0.07 });
  const waterline = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    waterline.call(material, shader, renderer);
    shader.uniforms.uFront = front;
    shader.uniforms.uLit = lit;
    shader.uniforms.uPainted = { value: arch?.map ? 1 : 0 };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${STONE_VERTEX_HEAD}`)
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
        // Each stone rises out of the lake as the front passes it.
        float riseU = clamp((uFront - aStone.x - aStone.y * 0.25) / 1.1, 0.0, 1.0);
        float rise = 1.0 - pow(1.0 - riseU, 3.0);
        transformed.y -= (1.0 - rise) * 0.6;
        vStoneWorld = transformed;
        vStoneAlong = aStone.x;
        vStoneSeed = aStone.y;
        vEdge = aEdge;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\nvarying vec3 vStoneWorld;\nvarying float vStoneAlong;\nvarying float vStoneSeed;\nvarying float vEdge;\nuniform float uPainted;\nuniform float uLit;\n${NOISE}`,
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        vec3 sp = vStoneWorld * 7.0 + vStoneSeed * 31.0;
        float grain = stoneFbm(sp);
        float blotch = stoneFbm(sp * 0.35 + 5.0);
        // The doorway's map carries the grain; this only breaks up its repeats.
        diffuseColor.rgb *= mix(0.75 + 0.45 * blotch, 0.88 + 0.24 * blotch, uPainted);
        float fleck = stoneNoise(vStoneWorld * 140.0 + vStoneSeed * 7.0);
        diffuseColor.rgb *= 1.0 + mix(0.35, 0.12, uPainted) * smoothstep(0.8, 0.95, fleck) - mix(0.3, 0.1, uPainted) * smoothstep(0.25, 0.08, fleck);
        // Moss, the doorway's yellow-green, creeping in from the joints.
        float mossy = stoneFbm(sp * 0.8 + 11.0);
        float lichen = smoothstep(0.7 - 0.35 * vEdge, 0.8 - 0.3 * vEdge, mossy + 0.12 * stoneNoise(vStoneWorld * 60.0));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.075, 0.1, 0.018) * (0.7 + 0.6 * stoneNoise(vStoneWorld * 90.0)), lichen * 0.85);
        // Ahead of the light the paving waits in the dark; stone by stone it comes up as the light passes.
        diffuseColor.rgb *= mix(0.3, 1.0, 1.0 - smoothstep(uLit - 0.4, uLit + 1.4, vStoneAlong + vStoneSeed * 0.5));`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        /* glsl */ `#include <roughnessmap_fragment>
        // Moss is soft and dull; bare stone keeps the doorway's own roughness.
        roughnessFactor = clamp(roughnessFactor + 0.1 * lichen, 0.45, 1.0);`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        /* glsl */ `#include <normal_fragment_maps>
        {
          // Pitted, uneven surface: bump from the grain.
          float h = stoneFbm(vStoneWorld * 22.0 + vStoneSeed * 31.0) * 0.55 + grain * 0.45;
          vec3 dpx = dFdx(-vViewPosition);
          vec3 dpy = dFdy(-vViewPosition);
          float dhx = dFdx(h);
          float dhy = dFdy(h);
          vec3 r1 = cross(dpy, normal);
          vec3 r2 = cross(normal, dpx);
          float det = dot(dpx, r1);
          vec3 grad = sign(det) * (dhx * r1 + dhy * r2);
          normal = normalize(abs(det) * normal - grad * mix(0.014, 0.006, uPainted));
        }`,
      );
  };

  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;

  return {
    mesh,
    setFront: (value) => {
      front.value = value;
    },
    setLit: (value) => {
      lit.value = value;
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}
