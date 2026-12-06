import {
  AdditiveBlending,
  Box3,
  CanvasTexture,
  LinearFilter,
  Color,
  EdgesGeometry,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  type Material,
  type Object3D,
  type PerspectiveCamera,
  type WebGLRenderer,
} from "three";

import { MOUNTAIN_SOURCE } from "./mountainSource";

/**
 * The mountain as it was made, shown in place over the lit world.
 *
 *   draw   the rock's feature edges as moonlit lines over a dark fill; a pen
 *          front of brighter ink runs down from the peak
 *   build  the same rock as plain grey clay, filling the drawing up from the
 *          water, the water a drafting grid
 *   light  moonlight sweeps across from the moon's side and the clay is real
 *
 * One value, `made`, from 0 to 3, says how far through it is. Each view is
 * a mesh or line set sharing the scene's own buffers, placed on the
 * original's world matrix every frame, and drawn only on its side of a
 * ragged front. Edges are built one mesh per frame, only once the bio is near.
 */

const MOON = new Color("#c4aaf0");
const LAVENDER = new Color("#b793d2");

/** Crease angle for feature lines; dense scans get a higher one. */
const EDGE_ANGLE = 34;
const EDGE_ANGLE_DENSE = 55;
const MAX_EDGE_VERTICES = 160_000;
/** How far beyond the rock the fronts start, as a share of its height, so they arrive and leave clean. */
const PAD = 0.05;
/** Beams building the rock, half from each side. */
const BEAMS = 16;
/** How far the drafting grid spreads over the water once the pen is down. */
const GROUND_REACH = 90;

type Reveal = {
  uOn: { value: number };
  /** 0: a world plane, 1: a ring on the water, 2: across the screen. */
  uMode: { value: number };
  /** Plane normal and offset, or ring centre and radius, or the screen share in w. */
  uKeep: { value: Vector4 };
  /** Width of the soft (dithered) edge, in the mode's units. */
  uBand: { value: number };
  /** How ragged the front is; its sign keeps two views that meet from overlapping. */
  uRag: { value: number };
  /** Brightness of the front itself. */
  uFront: { value: number };
  uRes: { value: Vector2 };
};

const reveal = (): Reveal => ({
  uOn: { value: 0 },
  uMode: { value: 0 },
  uKeep: { value: new Vector4() },
  uBand: { value: 1 },
  uRag: { value: 0 },
  uFront: { value: 0 },
  uRes: { value: new Vector2(1, 1) },
});

const worldVertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying float vDepth;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    #ifdef USE_NORMAL_VARYING
      vNormal = normalize(normalMatrix * normal);
    #else
      vNormal = vec3(0.0, 0.0, 1.0);
    #endif
    vec4 mv = viewMatrix * world;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;

const front = /* glsl */ `
  uniform float uOn, uMode, uBand, uRag, uFront;
  uniform vec4 uKeep;
  uniform vec2 uRes;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying float vDepth;
  float ragged(vec3 p) {
    return sin(p.x * 0.83 + p.z * 0.61) * 0.55
         + sin(p.y * 1.9 - p.x * 1.27) * 0.3
         + sin(p.z * 2.7 + p.y * 0.71) * 0.15;
  }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  /* How far inside the shown side this fragment is, negative outside it. */
  float reach() {
    float r = ragged(vWorld) * uRag;
    return uMode < 0.5 ? dot(uKeep.xyz, vWorld) - uKeep.w + r
         : uMode < 1.5 ? uKeep.w - length(vWorld.xz - uKeep.xz) + r
         : gl_FragCoord.x / uRes.x - uKeep.w + r;
  }
  /* The same, with everything outside the shown side discarded and a soft (dithered) edge. */
  float revealed() {
    float d = reach();
    if (uOn < 0.5 || d < 0.0 || hash(gl_FragCoord.xy) > d / uBand) discard;
    return d;
  }
  /* 1 right at the front, fading to 0 behind it. */
  float atFront(float d) { return uFront * (1.0 - smoothstep(0.0, uBand * 2.0, d)); }`;

const masked = (
  uniforms: Reveal,
  fragment: string,
  extra: Record<string, { value: unknown }> = {},
  normals = false,
) =>
  new ShaderMaterial({
    uniforms: { ...uniforms, ...extra },
    defines: normals ? { USE_NORMAL_VARYING: "" } : {},
    vertexShader: worldVertex,
    fragmentShader: front + fragment,
  });

export type RenderPasses = Readonly<{
  /** Builds one more mesh's views; cheap once everything is built. */
  prepare: () => void;
  ready: () => boolean;
  /** Draws the making over the lit world already on screen. */
  draw: (renderer: WebGLRenderer, camera: PerspectiveCamera, made: number) => void;
  /**
   * PROTOTYPE upriver: false draws the drafting grid's lines only, with no
   * dark paper under them, so the river's banks, rocks and flowers stay seen.
   */
  setPaper: (on: boolean) => void;
  dispose: () => void;
}>;

const isVisible = (object: Object3D) => {
  for (let node: Object3D | null = object; node; node = node.parent)
    if (!node.visible) return false;
  return true;
};

const dpr = (renderer: WebGLRenderer) => renderer.getPixelRatio();

/**
 * The code the mountain is built from, as glyph coverage in alpha: the
 * source as one stream, wrapped into rows so that every cell holds a
 * character of it. The rain falls through it.
 */
function codeSheet() {
  const columns = 48;
  const stream = MOUNTAIN_SOURCE.join("  ");
  const lines = Math.ceil(stream.length / columns);
  const size = 28;
  const cellHeight = 36;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d")!;
  const family =
    getComputedStyle(document.body).getPropertyValue("--font-mono").trim() || "monospace";
  const font = `500 ${size}px ${family}`;
  context.font = font;
  const cellWidth = Math.ceil(context.measureText("M").width);
  canvas.width = columns * cellWidth;
  canvas.height = lines * cellHeight;
  const texture = new CanvasTexture(canvas);
  texture.generateMipmaps = false;
  texture.minFilter = LinearFilter;
  const paint = () => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.font = font;
    context.fillStyle = "#fff";
    context.textAlign = "center";
    context.textBaseline = "middle";
    [...stream].forEach((char, i) =>
      context.fillText(
        char,
        ((i % columns) + 0.5) * cellWidth,
        (Math.floor(i / columns) + 0.5) * cellHeight,
      ),
    );
    texture.needsUpdate = true;
  };
  paint();
  void document.fonts.load(font).then(paint);
  return { texture, columns, lines, aspect: cellWidth / cellHeight };
}

/** A shader drawn straight onto the screen, over (or, at the far plane, behind) the scene. */
const screenQuad = (material: ShaderMaterial, far: boolean) => {
  material.vertexShader = /* glsl */ `
    varying vec2 vScreen;
    void main() {
      vScreen = position.xy * 0.5 + 0.5;
      gl_Position = vec4(position.xy, ${far ? "0.99999" : "0.0"}, 1.0);
    }`;
  material.transparent = true;
  material.depthWrite = false;
  material.depthTest = far;
  material.blending = AdditiveBlending;
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  quad.renderOrder = far ? -10 : 10;
  return quad;
};

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

type Pair = { source: Object3D; views: Object3D[]; role: "rock" | "ground" };

export function createRenderPasses(
  world: Scene,
  options: Readonly<{ rift: Object3D; water: readonly Mesh[] }>,
): RenderPasses {
  const scene = new Scene();
  const sketch = reveal();
  const clay = reveal();
  const ground = reveal();
  const sheet = codeSheet();
  const time = { value: 0 };
  /** Where the bright band is on the finished hologram (world y). */
  const scan = { value: -1e5 };
  /** World height above the front in which sparks appear. */
  const spark = { value: 0 };
  const holo = { value: new Vector2(1, 1) };
  /** How strongly the beams and the code rain show: only while building. */
  const beams = { value: 0 };
  const span = { value: new Vector2(0, 1) };
  const frontLine = { value: new Vector3() };
  /** The maker's light on screen (0 to 1): its two points, and how bright each is. */
  const sources = { value: new Vector4() };
  const strength = { value: new Vector2() };
  const grid12 = { value: new Vector2(0, 100) };
  const rainBand = { value: new Vector2(0, 0) };
  /** The grid lifts off the water as the light comes back. */
  const fade = { value: 1 };
  const paper = { value: 1 };

  // Depth only: the lit rock where nothing is drawn over it still hides what is behind it.
  const depth = new MeshBasicMaterial({
    colorWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const sketchFill = masked(
    sketch,
    /* glsl */ `
    void main() {
      float d = revealed();
      gl_FragColor = vec4(vec3(0.047, 0.035, 0.071), 1.0);
    }`,
  );
  sketchFill.polygonOffset = true;
  sketchFill.polygonOffsetFactor = 1;
  sketchFill.polygonOffsetUnits = 1;
  const sketchLine = masked(
    sketch,
    /* glsl */ `
    uniform vec3 uMoon;
    void main() {
      float d = revealed();
      float pen = atFront(d);
      // Fresh ink is brighter; it settles to moonlight behind the pen.
      vec3 c = mix(uMoon, vec3(1.0, 0.97, 1.0), pen);
      gl_FragColor = vec4(c, mix(0.5, 1.0, pen) * (0.35 + 0.65 * exp(-vDepth * 0.012)));
    }`,
    { uMoon: { value: MOON } },
  );
  sketchLine.transparent = true;
  sketchLine.depthWrite = false;
  // The rock as it is built: a hologram, printed from the water up.
  const clayMaterial = masked(
    clay,
    /* glsl */ `
    uniform vec3 uLavender, uMoon;
    uniform float uTime, uScan, uSpark;
    /* x: fine scan lines per world unit, y: the travelling band's width (world). */
    uniform vec2 uHolo;
    float twinkle(vec3 p) {
      vec3 cell = floor(p * uHolo.x * 0.5);
      float h = hash(cell.xy + cell.z * 17.0);
      return step(0.86, h) * (0.5 + 0.5 * sin(uTime * (6.0 + h * 10.0) + h * 40.0));
    }
    void main() {
      if (uOn < 0.5) discard;
      float d = reach();
      if (d < 0.0) {
        // Just above the front: sparks where the rock is about to be.
        float ahead = -d / max(uSpark, 1e-4);
        float spark = ahead < 1.0 ? twinkle(vWorld + vec3(0.0, uTime * 0.6, 0.0)) * (1.0 - ahead) : 0.0;
        if (spark < 0.2) discard;
        gl_FragColor = vec4(mix(vec3(1.0), uMoon, ahead) * spark * 1.4, 1.0);
        return;
      }
      if (hash(gl_FragCoord.xy) > d / uBand) discard;
      vec3 n = normalize(vNormal);
      // A dark, see-through body whose faces catch the light by their angle, and bright rims.
      float rim = pow(1.0 - abs(n.z), 2.2);
      float facet = 0.5 + 0.5 * dot(n, normalize(vec3(-0.4, 0.6, 0.7)));
      vec3 c = vec3(0.03, 0.02, 0.055) + uLavender * (0.04 + 0.16 * facet * facet) + uMoon * rim * 0.9;
      // Fine scan lines, and a brighter band that runs down the finished rock.
      float lines = vWorld.y * uHolo.x;
      float stripe = min(fract(lines), 1.0 - fract(lines));
      c *= 1.0 - 0.28 * (1.0 - smoothstep(0.0, fwidth(lines) * 1.2, stripe));
      c += uMoon * exp(-pow((vWorld.y - uScan) / uHolo.y, 2.0)) * 0.55;
      // The front itself: where the beams meet, the rock is white-hot for a moment.
      c += mix(uMoon, vec3(1.0), 0.6) * atFront(d) * 1.3;
      gl_FragColor = vec4(c, 1.0);
    }`,
    {
      uLavender: { value: LAVENDER },
      uMoon: { value: MOON },
      uTime: time,
      uScan: scan,
      uSpark: spark,
      uHolo: holo,
    },
    true,
  );
  const holoLine = masked(
    clay,
    /* glsl */ `
    uniform vec3 uMoon;
    void main() {
      float d = revealed();
      gl_FragColor = vec4(uMoon, 0.42);
    }`,
    { uMoon: { value: MOON } },
  );
  holoLine.transparent = true;
  holoLine.depthWrite = false;
  holoLine.blending = AdditiveBlending;

  // Behind the rock while it is built: the code it is built from, falling.
  const rainMaterial = new ShaderMaterial({
    uniforms: {
      uCode: { value: sheet.texture },
      uSheet: { value: new Vector2(sheet.columns, sheet.lines) },
      uRes: clay.uRes,
      uTime: time,
      uOn: beams,
      /* Left and right edges of the rain, 0 to 1 across the screen. */
      uSpan: span,
      uCell: { value: 16 },
      /* The frame's first column line and its pitch (px). */
      uGrid: grid12,
      /* How far the rain keeps from the top and bottom of the screen (px). */
      uBand: rainBand,
      uAspect: { value: sheet.aspect },
      uLavender: { value: LAVENDER },
      uMoon: { value: MOON },
    },
    fragmentShader: /* glsl */ `
      uniform sampler2D uCode;
      #define TRAIL 18.0
      uniform vec2 uSheet, uRes, uSpan, uGrid, uBand;
      uniform float uTime, uOn, uCell, uAspect;
      uniform vec3 uLavender, uMoon;
      varying vec2 vScreen;
      float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
      void main() {
        if (uOn <= 0.0) discard;
        vec2 px = vScreen * uRes;
        // Two streams per column of the page's frame, on its line and its middle.
        float n = floor((px.x - uGrid.x) / (uGrid.y * 0.5));
        float line = uGrid.x + n * uGrid.y * 0.5;
        float at = line / uRes.x;
        if (at < uSpan.x || at > uSpan.y) discard;
        float width = uCell * uAspect;
        vec2 inCell = vec2((px.x - line) / width, 0.0);
        if (inCell.x < 0.0 || inCell.x > 1.0) discard;
        // Below the header, above the foot.
        float top = uRes.y - uBand.x, bottom = uBand.y;
        if (px.y > top || px.y < bottom) discard;
        float row = floor((top - px.y) / uCell);
        inCell.y = fract((top - px.y) / uCell);
        float rows = (top - bottom) / uCell;
        float h = hash(n);
        float head = fract(uTime * (0.07 + 0.08 * hash(n + 7.0)) + h) * (rows + TRAIL) ;
        float behind = head - row;
        if (behind < 0.0 || behind > TRAIL) discard;
        // Real code, read top to bottom down the column.
        float pick = mod(floor(h * 997.0) * 13.0 + row, uSheet.x * uSheet.y);
        vec2 cell = vec2(mod(pick, uSheet.x), floor(pick / uSheet.x));
        float ink = texture2D(uCode, vec2((cell.x + inCell.x) / uSheet.x, 1.0 - (cell.y + inCell.y) / uSheet.y)).a;
        float fresh = behind < 1.0 ? 1.0 : 0.0;
        float glow = mix(0.12 + 0.6 * pow(1.0 - behind / TRAIL, 1.4), 1.0, fresh);
        vec3 c = mix(uLavender, mix(uMoon, vec3(1.0), 0.6), fresh);
        float fadeEnds = smoothstep(0.0, 6.0, row) * smoothstep(0.0, 6.0, rows - row);
        gl_FragColor = vec4(c * ink * glow * fadeEnds * uOn * 1.1, 1.0);
      }`,
  });
  const rain = screenQuad(rainMaterial, true);

  // The beams that build it: two projectors above the rock, fanning onto the front.
  const laserMaterial = new ShaderMaterial({
    uniforms: {
      uRes: clay.uRes,
      uTime: time,
      uOn: beams,
      uFront: frontLine,
      uSources: sources,
      uMoon: { value: MOON },
      uLavender: { value: LAVENDER },
      uScale: { value: 1 },
    },
    fragmentShader: /* glsl */ `
      uniform vec2 uRes;
      uniform vec3 uFront; /* the front on screen: y, and its left and right ends (0 to 1) */
      uniform vec4 uSources; /* the two projectors on screen, 0 to 1 */
      uniform float uTime, uOn, uScale;
      uniform vec3 uMoon, uLavender;
      varying vec2 vScreen;
      float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
      float segment(vec2 p, vec2 a, vec2 b) {
        vec2 ab = b - a;
        float t = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
        return length(p - a - ab * t);
      }
      void main() {
        if (uOn <= 0.0) discard;
        vec2 px = vScreen * uRes;
        float light = 0.0;
        for (int i = 0; i < ${BEAMS}; i++) {
          float k = float(i);
          float side = mod(k, 2.0);
          float slot = floor(k / 2.0) / float(${BEAMS / 2 - 1});
          // Two projectors above the rock, one each side, fanning evenly across the front.
          vec2 from = (side < 0.5 ? uSources.xy : uSources.zw) * uRes;
          float sweep = slot + 0.035 * sin(uTime * 0.9 + k * 0.7);
          vec2 to = vec2(mix(uFront.y, uFront.z, clamp(sweep, 0.0, 1.0)), uFront.x) * uRes;
          float d = segment(px, from, to) / uScale;
          float flicker = 0.8 + 0.2 * sin(uTime * (7.0 + 5.0 * hash(k + 3.0)) + k * 2.0);
          float near = 1.0 - clamp(distance(px, to) / distance(from, to), 0.0, 1.0);
          light += (exp(-d * 1.8) * 0.35 + exp(-d * 0.3) * 0.035) * flicker * (0.3 + 0.7 * near);
        }
        // The front itself, a line of light across the rock.
        float line = abs(px.y - uFront.x * uRes.y) / uScale;
        float across = smoothstep(uFront.y - 0.03, uFront.y + 0.02, vScreen.x) * smoothstep(uFront.z + 0.03, uFront.z - 0.02, vScreen.x);
        light += (exp(-line * 0.9) * 0.6 + exp(-line * 0.12) * 0.12) * across;
        vec3 c = mix(uLavender, mix(uMoon, vec3(1.0), 0.5), clamp(light, 0.0, 1.0));
        gl_FragColor = vec4(c * light * uOn, 1.0);
      }`,
  });
  const lasers = screenQuad(laserMaterial, false);

  // The maker's light: one point (two while it projects) that does all the making.
  const makerMaterial = new ShaderMaterial({
    uniforms: {
      uRes: clay.uRes,
      uTime: time,
      uSources: sources,
      /* How bright each of the two points is. */
      uStrength: strength,
      uScale: { value: 1 },
      uMoon: { value: MOON },
      uLavender: { value: LAVENDER },
    },
    fragmentShader: /* glsl */ `
      uniform vec2 uRes, uStrength;
      uniform vec4 uSources;
      uniform float uTime, uScale;
      uniform vec3 uMoon, uLavender;
      varying vec2 vScreen;
      float point(vec2 px, vec2 at, float phase) {
        vec2 d = (px - at * uRes) / uScale;
        float r = length(d);
        float breathe = 0.9 + 0.1 * sin(uTime * 2.3 + phase);
        // A hot core, a soft halo and a thin level streak, as a lens sees a small bright light.
        return exp(-r * 0.32) * 1.5 + exp(-r * 0.045) * 0.32 * breathe + exp(-r * 0.012) * 0.06
             + exp(-abs(d.y) * 0.7) * exp(-abs(d.x) * 0.014) * 0.3;
      }
      void main() {
        vec2 px = vScreen * uRes;
        float a = uStrength.x > 0.0 ? point(px, uSources.xy, 0.0) * uStrength.x : 0.0;
        float b = uStrength.y > 0.0 ? point(px, uSources.zw, 2.0) * uStrength.y : 0.0;
        float light = a + b;
        if (light < 0.002) discard;
        vec3 c = mix(uLavender, mix(uMoon, vec3(1.0), 0.7), clamp(light, 0.0, 1.0));
        gl_FragColor = vec4(c * light, 1.0);
      }`,
  });
  const maker = screenQuad(makerMaterial, false);
  maker.renderOrder = 11;

  const grid = masked(
    ground,
    /* glsl */ `
    uniform vec3 uMoon, uLavender;
    uniform float uFade, uPaper;
    float line(float v, float w) {
      float d = abs(fract(v - 0.5) - 0.5) / fwidth(v);
      return 1.0 - min(d / w, 1.0);
    }
    void main() {
      revealed();
      float fade = exp(-vDepth * 0.03);
      // Drafting grid: a line every metre, a stronger one every five, on dark paper.
      float minor = max(line(vWorld.x, 0.6), line(vWorld.z, 0.6)) * 0.22 * fade;
      float major = max(line(vWorld.x / 5.0, 0.9), line(vWorld.z / 5.0, 0.9)) * 0.55 * fade;
      float ink = max(minor, major);
      vec3 c = mix(vec3(0.03, 0.022, 0.05), mix(uLavender, uMoon, major), ink);
      gl_FragColor = vec4(c, mix(ink, mix(0.78, 1.0, ink), uPaper) * uFade);
    }`,
    { uMoon: { value: MOON }, uLavender: { value: LAVENDER }, uFade: fade, uPaper: paper },
  );
  grid.transparent = true;
  grid.depthWrite = false;

  const owned: { dispose: () => void }[] = [
    depth,
    sketchFill,
    sketchLine,
    clayMaterial,
    holoLine,
    grid,
    sheet.texture,
    rainMaterial,
    laserMaterial,
    makerMaterial,
    rain.geometry,
    lasers.geometry,
    maker.geometry,
  ];
  const pairs: Pair[] = [];
  const bounds = new Box3();
  const centre = new Vector3();
  const corner = new Vector3();
  let queue: Mesh[] | null = null;
  /** The opening in the rock: where the maker's light goes in the end. */
  let way: Mesh | null = null;
  let built = false;

  const place = <T extends Object3D>(view: T): T => {
    view.matrixAutoUpdate = false;
    // The pass scene must not recompute these from its own (identity) root.
    view.matrixWorldAutoUpdate = false;
    view.frustumCulled = false;
    return view;
  };

  const collect = () => {
    const found: Mesh[] = [];
    options.rift.traverse((object) => {
      const mesh = object as Mesh;
      // The floating stones are placed by their own vertex shader (frustumCulled
      // off); a plain copy would stand in the wrong place, so they sit this out.
      if (mesh.isMesh && mesh.material instanceof MeshStandardMaterial && mesh.frustumCulled)
        found.push(mesh);
    });
    // The mountain loads on its own; wait for it rather than build a pass without it.
    if (found.length === 0) return;
    queue = found;
    scene.add(rain, lasers, maker);
    // The opening is not rock, but it stands in front of the water behind it.
    const opening = world.getObjectByName("rift-window") as Mesh | undefined;
    way = opening ?? null;
    if (opening) {
      const prime = place(new Mesh(opening.geometry, depth));
      prime.renderOrder = -2;
      scene.add(prime);
      pairs.push({ source: opening, views: [prime], role: "rock" });
    }
    for (const water of options.water) {
      const paper = place(new Mesh(water.geometry, grid));
      scene.add(paper);
      pairs.push({ source: water, views: [paper], role: "ground" });
    }
  };

  const buildOne = (source: Mesh) => {
    const geometry = source.geometry;
    let edges = new EdgesGeometry(geometry, EDGE_ANGLE);
    if (edges.attributes.position!.count > MAX_EDGE_VERTICES) {
      edges.dispose();
      edges = new EdgesGeometry(geometry, EDGE_ANGLE_DENSE);
      edges.setDrawRange(0, MAX_EDGE_VERTICES);
    }
    owned.push(edges);
    const prime = place(new Mesh(geometry, depth));
    prime.renderOrder = -2;
    const fill = place(new Mesh(geometry, sketchFill));
    const outline = place(new LineSegments(edges, sketchLine));
    const solid = place(new Mesh(geometry, clayMaterial));
    const wire = place(new LineSegments(edges, holoLine));
    scene.add(prime, fill, outline, solid, wire);
    pairs.push({ source, views: [prime, fill, outline, solid, wire], role: "rock" });
    world.updateMatrixWorld();
    bounds.union(new Box3().setFromObject(source));
  };

  const prepare = () => {
    if (built) return;
    if (!queue) return collect();
    const next = queue.shift();
    if (next) buildOne(next);
    if (queue.length === 0) {
      built = true;
      bounds.getCenter(centre);
    }
  };

  const sync = () => {
    world.updateMatrixWorld();
    for (const { source, views } of pairs) {
      const visible = isVisible(source);
      for (const view of views) {
        view.matrixWorld.copy(source.matrixWorld);
        const material = (view as Mesh).material as Material;
        const on =
          material === sketchFill || material === sketchLine
            ? sketch.uOn.value
            : material === clayMaterial || material === holoLine
              ? clay.uOn.value
              : material === grid
                ? ground.uOn.value
                : 1;
        view.visible = visible && on > 0;
      }
    }
  };

  /** The rock's extent on screen, each side 0 to 1 (y up). */
  const screenBox = (camera: PerspectiveCamera) => {
    const box = { left: Infinity, right: -Infinity, bottom: Infinity, top: -Infinity };
    for (let i = 0; i < 8; i++) {
      corner
        .set(
          i & 1 ? bounds.max.x : bounds.min.x,
          i & 2 ? bounds.max.y : bounds.min.y,
          i & 4 ? bounds.max.z : bounds.min.z,
        )
        .project(camera);
      box.left = Math.min(box.left, corner.x * 0.5 + 0.5);
      box.right = Math.max(box.right, corner.x * 0.5 + 0.5);
      box.bottom = Math.min(box.bottom, corner.y * 0.5 + 0.5);
      box.top = Math.max(box.top, corner.y * 0.5 + 0.5);
    }
    return box;
  };

  const onScreen = (x: number, y: number, z: number) => {
    corner.set(x, y, z).project(camera0!);
    return [corner.x * 0.5 + 0.5, corner.y * 0.5 + 0.5] as const;
  };
  let camera0: PerspectiveCamera | null = null;
  const mix2 = (a: readonly number[], b: readonly number[], t: number) =>
    [a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t] as const;
  /** Projectors at a front on screen: above it, just outside each of its ends. */
  const projectorsAt = (front: Vector3) =>
    [
      [front.y - 0.07, front.x + 0.26],
      [front.z + 0.1, front.x + 0.26],
    ] as const;
  /** The rock's front on screen at a world height: its y, and its left and right ends. */
  const frontAt = (h: number, box: ReturnType<typeof screenBox>, out: Vector3) => {
    const [, y] = onScreen(centre.x, h, centre.z);
    const rise = clamp((h - bounds.min.y) / (bounds.max.y - bounds.min.y));
    const half = ((box.right - box.left) / 2) * (1 - rise * 0.9);
    const middle = (box.left + box.right) / 2;
    return out.set(y, middle - half, middle + half);
  };
  const startFront = new Vector3();

  /** Where each front is for a given `made`. */
  const stage = (made: number, camera: PerspectiveCamera, renderer: WebGLRenderer) => {
    // Edges are measured against the rock, whatever its size in the world.
    const size = bounds.max.y - bounds.min.y;
    const top = bounds.max.y + PAD * size;
    const bottom = bounds.min.y - PAD * size;
    const height = top - bottom;
    camera0 = camera;
    renderer.getDrawingBufferSize(sketch.uRes.value);
    strength.value.set(0, 0);
    (makerMaterial.uniforms.uScale!.value as number) = dpr(renderer);
    const box = screenBox(camera);
    // Where the maker's light starts each beat, so it hands on without a jump.
    const projectorsFirst = projectorsAt(frontAt(bottom, box, startFront));
    const moonPoint = [box.left - 0.04, box.top + 0.08] as const;
    clay.uRes.value.copy(sketch.uRes.value);
    ground.uRes.value.copy(sketch.uRes.value);
    sketch.uOn.value = clay.uOn.value = ground.uOn.value = 0;
    fade.value = 1;
    beams.value = 0;
    spark.value = 0;
    scan.value = -1e5;
    time.value = performance.now() / 1000;
    holo.value.set(1 / (0.007 * size), 0.04 * size);
    // Whole, the hologram has a band of light running down it, again and again.
    if (made > 1.9) scan.value = bounds.max.y + 0.1 * size - ((time.value * 0.16) % 1.3) * size;

    if (made < 1) {
      // The pen runs down from the peak; once it reaches the water the grid spreads out.
      const t = made;
      sketch.uOn.value = 1;
      sketch.uMode.value = 0;
      sketch.uKeep.value.set(0, 1, 0, top - t * height);
      sketch.uBand.value = 0.03 * size;
      sketch.uRag.value = 0.035 * size;
      sketch.uFront.value = 1;
      ground.uOn.value = t > 0.7 ? 1 : 0;
      ground.uMode.value = 1;
      ground.uKeep.value.set(centre.x, 0, centre.z, smooth(0.7, 1, t) * GROUND_REACH);
      ground.uBand.value = 4;
      ground.uRag.value = 2;
      // The maker's light is the pen: it traces the rock's left flank down,
      // then climbs to where the first projector will stand.
      const pen = top - t * height;
      const flank = frontAt(Math.min(bounds.max.y, Math.max(bounds.min.y, pen)), box, startFront);
      const nib = [flank.y, flank.x] as const;
      const [x, y] = mix2(nib, projectorsFirst[0], smooth(0.86, 1, t));
      sources.value.set(x, y, x, y);
      strength.value.set(smooth(0, 0.05, t), 0);
    } else if (made < 2) {
      // The rock is printed from the water up as a hologram: beams from both
      // sides meet at a level front, sparks fly just above it, and the code
      // it is made from rains behind it. Once it is whole, a band of light
      // runs down it while it holds.
      const t = made - 1;
      const h = bottom + t * height;
      sketch.uOn.value = clay.uOn.value = ground.uOn.value = 1;
      sketch.uMode.value = clay.uMode.value = 0;
      sketch.uKeep.value.set(0, 1, 0, h);
      clay.uKeep.value.set(0, -1, 0, -h);
      sketch.uBand.value = 0.01 * size;
      clay.uBand.value = 0.006 * size;
      // A printer's front is level.
      sketch.uRag.value = clay.uRag.value = 0;
      sketch.uFront.value = 0;
      clay.uFront.value = 1;
      spark.value = 0.07 * size;
      ground.uMode.value = 1;
      ground.uKeep.value.set(centre.x, 0, centre.z, 1e5);

      // The front's ends on screen: the rock is a cone, narrowing to its peak.
      frontAt(h, box, frontLine.value);
      // The maker's light splits into two projectors that ride above the
      // front, and at the end they meet again high on the moon's side.
      const [left, right] = projectorsAt(frontLine.value);
      const split = smooth(0, 0.12, t);
      const meet = smooth(0.86, 1, t);
      const a = mix2(left, moonPoint, meet);
      const b = mix2(mix2(left, right, split), moonPoint, meet);
      sources.value.set(a[0], a[1], b[0], b[1]);
      strength.value.set(1, split * (1 - meet));
      beams.value = smooth(0.0, 0.08, t) * (1 - smooth(0.9, 1, t));
      // The rain keeps to the rock's side of the screen, clear of the words.
      span.value.set(Math.max(0, box.left - 0.06), Math.min(1, box.right + 0.1));
      (laserMaterial.uniforms.uScale!.value as number) = dpr(renderer);
      // The rain is set in the page's own grid: a stream down each column line.
      const ratio = dpr(renderer);
      const viewport = sketch.uRes.value.x / ratio;
      const margin = viewport < 768 ? 24 : viewport * 0.04375;
      const pitch = (viewport - 2 * margin + viewport * 0.016667) / 12;
      grid12.value.set(margin * ratio, pitch * ratio);
      rainBand.value.set((viewport < 768 ? 96 : 120) * ratio, 80 * ratio);
      (rainMaterial.uniforms.uCell!.value as number) = 14 * ratio;
    } else if (made < 3) {
      // Moonlight sweeps across the rock from the moon's side (the left) and
      // the clay is real; the grid lifts off the water as it goes. The
      // maker's light carries it, riding over the rock with the sweep.
      const t = made - 2;
      // Start and finish clear of the rock, so the sweep arrives and leaves clean.
      const from = Math.max(-0.1, box.left) - 0.06;
      const to = Math.min(1.1, box.right) + 0.06;
      clay.uOn.value = ground.uOn.value = 1;
      clay.uMode.value = 2;
      clay.uKeep.value.set(0, 0, 0, from + t * (to - from));
      clay.uBand.value = 0.035;
      clay.uRag.value = 0.012;
      clay.uFront.value = 0;
      ground.uMode.value = 1;
      ground.uKeep.value.set(centre.x, 0, centre.z, 1e5);
      fade.value = 1 - smooth(0.1, 0.9, t);
      // It rides over the rock, from its moon side to the other.
      const x = moonPoint[0] + t * (box.right + 0.02 - moonPoint[0]);
      sources.value.set(x, moonPoint[1], 0, 0);
      strength.value.set(1, 0);
    } else {
      // It's real. The maker's light drifts from where the sweep left it
      // into the way in, and goes out there.
      const t = made - 3;
      const start = [box.right + 0.02, moonPoint[1]] as const;
      let end: readonly [number, number] = [(box.left + box.right) / 2, (box.top + box.bottom) / 2];
      if (way) {
        if (!way.geometry.boundingBox) way.geometry.computeBoundingBox();
        const centreOf = way.geometry.boundingBox!.getCenter(corner).applyMatrix4(way.matrixWorld);
        end = onScreen(centreOf.x, centreOf.y, centreOf.z);
      }
      const e = smooth(0, 0.85, t);
      const [x, y] = mix2(start, end, e);
      // A soft arc rather than a straight line.
      sources.value.set(x, y + Math.sin(Math.PI * e) * 0.05, 0, 0);
      strength.value.set(1 - smooth(0.7, 1, t), 0);
    }
    ground.uFront.value = 0;
  };

  const draw: RenderPasses["draw"] = (renderer, camera, made) => {
    if (!built) {
      // Asked for before it was prepared (a jump straight into the bio): finish now if
      // the mountain is in, otherwise keep showing the lit world.
      for (let guard = 0; !built && guard < 64; guard++) prepare();
      if (!built) return;
    }
    stage(made, camera, renderer);
    sync();
    rain.visible = lasers.visible = beams.value > 0;
    maker.visible = strength.value.x > 0 || strength.value.y > 0;
    renderer.clearDepth();
    renderer.render(scene, camera);
  };

  return {
    setPaper: (on) => {
      paper.value = on ? 1 : 0;
    },
    prepare,
    ready: () => built,
    draw,
    dispose: () => {
      owned.forEach((item) => item.dispose());
      scene.clear();
    },
  };
}
