import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  PointsMaterial,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  Vector4,
  type Material,
  type Object3D,
  type WebGLRenderer,
} from "three";

import type { Wordmark } from "@/content/projects/wordmarks";

import type { CameraPose } from "../core/cameraJourney";
import { readWordsKeepOut } from "../keepOutChannel";

/**
 * The Work page's projects, rising out of the lake.
 *
 * Each project's own logo, exactly as its company draws it, stands in the
 * water ahead of the hero camera. The one on show rises out of the lake to
 * the middle of the frame, water running off it in drops that ring the
 * surface, and hangs there; the lake's own mirror reflects it. Changing
 * project sinks it back below the surface before the next one rises.
 *
 * Nothing of a logo is drawn below the water: the surface is its edge, in the
 * view and in the mirror.
 */
export type WorkLogos = Readonly<{
  setMarks: (marks: readonly (Wordmark | null)[]) => void;
  /**
   * Places the logos for the camera they are seen from (the hero's rest pose).
   * On a wide screen a logo's left edge sits on the frame's third column,
   * `gutter` being its share of the width; on a phone it is centred.
   */
  place: (pose: CameraPose, aspect: number, narrow: boolean, gutter: number) => void;
  /** Raises project `index`, sinking any other; null sinks them all. */
  show: (index: number | null) => void;
  /** Entry-only choreography shared by both cameras; null restores normal browsing. */
  setEntryProgress: (progress: number | null) => void;
  /** Scale the project within the entry opening, leaving the lake full-size. */
  setEntryScale: (scale: number, x: number, y: number, stack: number) => void;
  /** The receiving scene takes over before the logo begins to rise. */
  setVisible: (visible: boolean) => void;
  entryContact: () => Vector3 | null;
  update: (deltaSeconds: number) => void;
  /** The project whose logo has finished rising, or null while none has. */
  settled: () => number | null;
  /** The project whose logo has begun to rise (or has risen), or null while none has. */
  rising: () => number | null;
  /** Everything here stays out of the lake's own mirror: the logos carry their own reflections. */
  reflectionExclusions: () => readonly Object3D[];
  destroy: () => void;
}>;

/** How far ahead of the camera the logos stand on the water, in metres. */
export const WORK_PLANE_DISTANCE = 22;
/**
 * Where the risen logo's middle settles, as a share of the frame's height
 * from the top. On a wide screen it shares that line with its demo, to its
 * right, well clear of the index above and the water below, and its words
 * sit under it. A phone settles it high, under the index, so its demo has
 * room beneath it before the water. (WorkIndex.module.css, --mark-middle.)
 */
const SETTLE_AT = { wide: 0.39, narrow: 0.28, compact: 0.2 } as const;
/**
 * Rising and sinking, in seconds; the next rises once the last is mostly down.
 * Short, so a visitor flicking through the work never waits on the water.
 * The demo beside it gathers over the same rise (demoDust.ts GATHER_SECONDS).
 */
export const RISE_SECONDS = 1.6;
/* After the entry the visitor has already waited through the journey: the
 * first logo rises quicker, and its words arrive while it is still rising. */
const ENTRY_RISE_SECONDS = 1.0;
const ENTRY_WORDS_AFTER = 0.45;
const SINK_SECONDS = 0.9;
const NEXT_RISES_AFTER = 0.5;
/** How strongly the logos keep their own colours under the moonlight. */
const OWN_LIGHT = 0.55;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3.2);
const easeInOut = (t: number) => t * t * (3 - 2 * t);

/** Every fragment below the water is discarded, in the view and in the mirror. */
function aboveWater<T extends Material>(material: T): T {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vWaterY;")
      .replace(
        "#include <worldpos_vertex>",
        "#include <worldpos_vertex>\nvWaterY = (modelMatrix * vec4(transformed, 1.0)).y;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vWaterY;")
      .replace("void main() {", "void main() {\n  if (vWaterY < 0.0) discard;");
  };
  return material;
}

/** The night sky as a reflection map, so the wet logos catch the moon and the lavender air. */
function nightEnvironment(renderer: WebGLRenderer): Texture {
  const scene = new Scene();
  scene.add(
    new Mesh(
      new SphereGeometry(50, 32, 16),
      new ShaderMaterial({
        side: BackSide,
        vertexShader:
          "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: /* glsl */ `
          varying vec3 vD;
          void main(){
            float up = vD.y;
            vec3 c = mix(vec3(0.05, 0.035, 0.09), vec3(0.22, 0.16, 0.36), smoothstep(-0.1, 0.35, up));
            c = mix(c, vec3(0.08, 0.06, 0.13), smoothstep(0.35, 1.0, up));
            c += vec3(0.55, 0.45, 0.85) * exp(-pow(up / 0.1, 2.0)) * 0.45;
            c += vec3(0.30, 0.24, 0.46) * smoothstep(-0.2, 0.6, up) * 0.6;
            vec3 moon = normalize(vec3(0.55, 0.42, -0.72));
            c += vec3(1.0, 0.95, 1.0) * smoothstep(0.996, 0.999, dot(vD, moon)) * 6.0;
            c += vec3(0.7, 0.6, 1.0) * pow(max(dot(vD, moon), 0.0), 60.0) * 0.6;
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    ),
  );
  const generator = new PMREMGenerator(renderer);
  const texture = generator.fromScene(scene, 0).texture;
  generator.dispose();
  return texture;
}

/*
 * A logo hanging high over the water would mirror just as far below it, out
 * of the frame's lower edge. Its reflection starts at the waterline instead,
 * as a lake at night seems to show it: the logo's underside first, fading
 * with depth, broken by the water's slow ripple.
 */
const REFLECTION_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const REFLECTION_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    // Depth below the waterline: 0 at the surface, 1 at the reflection's far end.
    float depth = vUv.y;
    vec2 uv = vUv;
    uv.x += sin(depth * 70.0 - uTime * 1.6) * 0.004 * (0.25 + depth)
          + sin(depth * 23.0 + uTime * 0.9) * 0.003;
    // Thin dark lines across it, where the ripples turn away from the sky.
    float bands = 0.72 + 0.28 * smoothstep(-0.2, 0.6, sin(depth * 160.0 - uTime * 2.2));
    vec4 c = texture2D(uMap, uv);
    float fade = pow(1.0 - depth, 1.6);
    gl_FragColor = vec4(c.rgb * vec3(0.82, 0.78, 0.95), c.a * uOpacity * fade * bands);
    #include <colorspace_fragment>
  }
`;

/** How strong the reflection is, and how far it reaches, in logo heights. */
const REFLECTION = { opacity: 0.26, depth: 0.6 } as const;

type Logo = {
  root: Group;
  base: Vector3;
  reflection: Mesh<PlaneGeometry, ShaderMaterial>;
  face: MeshPhysicalMaterial;
  body: MeshPhysicalMaterial;
  plane: PlaneGeometry;
  texture: Texture;
  aspect: number;
  share: Wordmark["share"];
  width: number;
  height: number;
  /** Points on the letters' undersides, where water gathers and falls, in the logo's own units (0..1). */
  undersides: [number, number][];
  sunk: number;
  rest: number;
  y: number;
  from: number;
  to: number;
  startAt: number;
  duration: number;
};

export function createWorkLogos(
  scene: Scene,
  renderer: WebGLRenderer,
  reducedMotion: boolean,
): WorkLogos {
  const root = new Group();
  root.name = "work-logos";
  scene.add(root);
  const environment = nightEnvironment(renderer);
  const loader = new TextureLoader();
  let logos: (Logo | null)[] = [];
  let shown: number | null = null;
  let clock = 0;
  let placedWith: {
    eye: Vector3;
    target: Vector3;
    forward: Vector3;
    fov: number;
    aspect: number;
    narrow: boolean;
    gutter: number;
  } | null = null;
  let destroyed = false;
  let entryProgress: number | null = null;
  let entryStack = 0;
  /** When the entry's logo began to rise: once the demo has settled into its place, never before. */
  let entryRiseAt: number | null = null;
  /** Once the entry hands over mid-rise, its words stay up from this time on. */
  let handedWordsAt: number | null = null;
  const entryForward = new Vector3();
  const entryRight = new Vector3();
  const entryUp = new Vector3();
  const entryCentre = new Vector3();

  // ------------------------------------------------------------------ water
  const ringGeometry = new RingGeometry(0.94, 1, 96);
  ringGeometry.rotateX(-Math.PI / 2);
  type Ring = {
    mesh: Mesh<RingGeometry, MeshBasicMaterial>;
    age: number;
    size: number;
    strength: number;
    speed: number;
  };
  const rings: Ring[] = [];
  const ringPool: Mesh<RingGeometry, MeshBasicMaterial>[] = [];
  const ripple = (x: number, z: number, size: number, strength: number, speed = 1) => {
    if (reducedMotion) return;
    const mesh =
      ringPool.pop() ??
      new Mesh(
        ringGeometry,
        new MeshBasicMaterial({
          color: 0xd9ccf5,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
      );
    mesh.position.set(x, 0.004, z);
    root.add(mesh);
    rings.push({ mesh, age: 0, size, strength, speed });
  };

  const MAX_DROPS = 400;
  const dropPositions = new Float32Array(MAX_DROPS * 3).fill(-999);
  const dropGeometry = new BufferGeometry();
  dropGeometry.setAttribute("position", new BufferAttribute(dropPositions, 3));
  // The project's words, in normalised device coordinates: drops fade out
  // over them (a soft edge of about 20px), so the copy is never read through them.
  const keepOut = { value: new Vector4(0, 0, 0, 0) };
  const keepOutEdge = { value: new Vector2(0.05, 0.05) };
  const dropMaterial = new PointsMaterial({
    color: 0xeee6ff,
    size: 0.1,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  dropMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uKeepOut = keepOut;
    shader.uniforms.uKeepOutEdge = keepOutEdge;
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", "varying vec2 vKeepNdc;\nvoid main() {")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvKeepNdc = gl_Position.xy / gl_Position.w;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "void main() {",
        "uniform vec4 uKeepOut;\nuniform vec2 uKeepOutEdge;\nvarying vec2 vKeepNdc;\nvoid main() {",
      )
      .replace(
        "#include <premultiplied_alpha_fragment>",
        [
          "if (uKeepOut.z > uKeepOut.x) {",
          "  vec2 into = smoothstep(uKeepOut.xy - uKeepOutEdge, uKeepOut.xy, vKeepNdc)",
          "    * (1.0 - smoothstep(uKeepOut.zw, uKeepOut.zw + uKeepOutEdge, vKeepNdc));",
          "  gl_FragColor.a *= 1.0 - into.x * into.y;",
          "}",
          "#include <premultiplied_alpha_fragment>",
        ].join("\n"),
      );
  };
  const drops = new Points(dropGeometry, dropMaterial);
  drops.frustumCulled = false;
  root.add(drops);
  const falling: { position: Vector3; speed: number }[] = [];

  // ----------------------------------------------------------------- logos
  const undersidesOf = (
    image: HTMLImageElement | ImageBitmap,
    aspect: number,
  ): [number, number][] => {
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = Math.max(1, Math.round(400 / aspect));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return [];
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const alpha = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const points: [number, number][] = [];
    for (let x = 0; x < canvas.width; x += 2) {
      for (let y = 0; y < canvas.height - 1; y += 1) {
        const here = alpha[(y * canvas.width + x) * 4 + 3]!;
        const below = alpha[((y + 1) * canvas.width + x) * 4 + 3]!;
        if (here > 128 && below < 40) points.push([x / canvas.width, 1 - y / canvas.height]);
      }
    }
    return points;
  };

  const build = (mark: Wordmark): Logo => {
    const texture = loader.load(mark.src, (loaded) => {
      if (destroyed) return;
      logo.undersides = undersidesOf(loaded.image as HTMLImageElement, mark.aspect);
    });
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    // Wet: a clear coat over the logo's own colours, catching the night sky.
    const face = aboveWater(
      new MeshPhysicalMaterial({
        map: texture,
        emissiveMap: texture,
        emissive: new Color(0xffffff),
        emissiveIntensity: OWN_LIGHT,
        transparent: true,
        alphaTest: 0.35,
        roughness: 0.4,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMap: environment,
        envMapIntensity: 1.2,
        side: DoubleSide,
        // Brand colour stays consistent between the entry's filmic renderer
        // and the main scene's untonemapped presentation.
        toneMapped: false,
      }),
    );
    // A little body behind the face, so it is a thing standing in the water, not a sticker.
    const body = aboveWater(
      new MeshPhysicalMaterial({
        map: texture,
        transparent: true,
        alphaTest: 0.35,
        color: new Color(0x6d6478),
        roughness: 0.5,
        clearcoat: 0.6,
        envMap: environment,
        envMapIntensity: 0.8,
        toneMapped: false,
      }),
    );
    const plane = new PlaneGeometry(1, 1);
    plane.translate(0, 0.5, 0);
    const group = new Group();
    group.add(new Mesh(plane, face));
    for (let layer = 1; layer <= 8; layer += 1) {
      const slice = new Mesh(plane, body);
      slice.position.z = -layer * 0.012;
      group.add(slice);
    }
    const reflection = new Mesh(
      plane,
      new ShaderMaterial({
        vertexShader: REFLECTION_VERTEX,
        fragmentShader: REFLECTION_FRAGMENT,
        uniforms: { uMap: { value: texture }, uOpacity: { value: 0 }, uTime: { value: 0 } },
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    );
    // Flipped below the waterline, and drawn over the water it lies on.
    reflection.scale.y = -REFLECTION.depth;
    reflection.renderOrder = 10;
    group.add(reflection);
    group.visible = false;
    root.add(group);
    const logo: Logo = {
      root: group,
      base: new Vector3(),
      reflection,
      face,
      body,
      plane,
      texture,
      aspect: mark.aspect,
      share: mark.share,
      width: 1,
      height: 1,
      undersides: [],
      sunk: -1,
      rest: 0,
      y: -1,
      from: -1,
      to: -1,
      startAt: 0,
      duration: 1,
    };
    return logo;
  };

  const layout = (logo: Logo) => {
    if (!placedWith) return;
    const { eye, target, forward, fov, aspect, narrow, gutter } = placedWith;
    const halfWidth =
      WORK_PLANE_DISTANCE * Math.tan(Math.atan(Math.tan((fov * Math.PI) / 360) * aspect));
    const share = narrow ? logo.share.narrow : logo.share.wide;
    logo.width = 2 * halfWidth * share;
    logo.height = logo.width / logo.aspect;
    // The point on the logo's plane where its middle sits on screen.
    const probe = new PerspectiveCamera(fov, aspect, 0.1, 1000);
    probe.position.copy(eye);
    // Aimed where the hero camera really looks: it is tilted, not level.
    probe.lookAt(target);
    probe.updateMatrixWorld();
    // Match the short-phone composition in WorkIndex.module.css.
    const compact = window.matchMedia("(max-width: 47.99rem) and (max-height: 40rem)").matches;
    const settleAt = narrow ? (compact ? SETTLE_AT.compact : SETTLE_AT.narrow) : SETTLE_AT.wide;
    const across = narrow ? 0 : 2 * (gutter + share / 2) - 1;
    const ray = new Vector3(across, 1 - 2 * settleAt, 0.5).unproject(probe).sub(eye).normalize();
    const along = WORK_PLANE_DISTANCE / Math.max(1e-3, ray.dot(forward));
    const centre = eye.clone().addScaledVector(ray, along);
    logo.rest = centre.y - logo.height / 2;
    logo.sunk = -logo.height * 1.25;
    logo.root.position.set(centre.x, logo.y, centre.z);
    logo.base.copy(logo.root.position);
    // Square to the view, wherever across it the logo stands.
    logo.root.lookAt(centre.x - forward.x, logo.y, centre.z - forward.z);
    logo.root.scale.set(logo.width, logo.height, logo.height);
  };

  const move = (logo: Logo, to: number, duration: number, delay: number) => {
    logo.from = logo.y;
    logo.to = to;
    logo.startAt = clock + delay;
    logo.duration = duration;
    logo.root.visible = true;
  };

  const dispose = (logo: Logo | null) => {
    if (!logo) return;
    root.remove(logo.root);
    logo.plane.dispose();
    logo.face.dispose();
    logo.body.dispose();
    logo.texture.dispose();
    logo.reflection.material.dispose();
  };

  const scratch = new Vector3();

  return {
    setMarks: (marks) => {
      logos.forEach(dispose);
      logos = marks.map((mark) => (mark ? build(mark) : null));
      logos.forEach((logo) => logo && layout(logo));
    },

    place: (pose, aspect, narrow, gutter) => {
      const forward = new Vector3().subVectors(pose.target, pose.eye);
      forward.y = 0;
      forward.normalize();
      placedWith = {
        eye: pose.eye.clone(),
        target: pose.target.clone(),
        forward,
        fov: pose.fov,
        aspect,
        narrow,
        gutter,
      };
      logos.forEach((logo) => {
        if (!logo) return;
        const oldRest = logo.rest;
        const oldSunk = logo.sunk;
        layout(logo);
        // A rise or a sink under way carries on, towards the new heights.
        const remap = (value: number) =>
          value === oldRest ? logo.rest : value === oldSunk ? logo.sunk : value;
        logo.from = remap(logo.from);
        logo.to = remap(logo.to);
        if (!logo.root.visible) logo.y = logo.from = logo.to = logo.sunk;
        logo.root.position.y = logo.y;
      });
    },

    show: (index) => {
      if (index === shown) return;
      handedWordsAt = null;
      const sinking = logos.some(
        (logo, i) => logo && i !== index && logo.root.visible && logo.to !== logo.sunk,
      );
      logos.forEach((logo, i) => {
        if (!logo || i === index) return;
        if (logo.root.visible) {
          if (reducedMotion) {
            logo.y = logo.from = logo.to = logo.sunk;
            logo.root.visible = false;
          } else move(logo, logo.sunk, SINK_SECONDS, 0);
        }
      });
      const next = index === null ? null : logos[index];
      if (next) {
        if (reducedMotion) {
          next.y = next.from = next.to = next.rest;
          next.root.visible = true;
        } else move(next, next.rest, RISE_SECONDS, sinking ? NEXT_RISES_AFTER : 0.4);
      }
      shown = index;
    },

    reflectionExclusions: () => [root],
    setVisible: (visible) => {
      root.visible = visible;
    },

    setEntryProgress: (progress) => {
      if (progress === null && entryProgress !== null) {
        // Hand the entry's rise on to normal browsing, carrying on where it is.
        const logo = shown === null ? null : logos[shown];
        if (logo) {
          logo.from = entryRiseAt === null ? logo.y : logo.sunk;
          logo.to = logo.rest;
          logo.startAt = entryRiseAt ?? clock;
          logo.duration = ENTRY_RISE_SECONDS;
          handedWordsAt = (entryRiseAt ?? clock) + ENTRY_WORDS_AFTER;
          logo.root.visible = true;
        }
        entryRiseAt = null;
      }
      entryProgress = progress;
    },

    setEntryScale: (scale, x, y, stack) => {
      entryStack = stack;
      root.scale.setScalar(scale);
      root.position.set(0, 0, 0);
      if (!placedWith || (scale === 1 && x === 0 && y === 0 && stack === 0)) return;
      const { eye, target, fov, aspect } = placedWith;
      entryForward.copy(target).sub(eye).normalize();
      entryRight.crossVectors(entryForward, entryUp.set(0, 1, 0)).normalize();
      entryUp.crossVectors(entryRight, entryForward).normalize();
      entryCentre
        .copy(eye)
        .addScaledVector(entryForward, WORK_PLANE_DISTANCE)
        .addScaledVector(entryUp, 0.06 * WORK_PLANE_DISTANCE * Math.tan((fov * Math.PI) / 360));
      root.position.copy(entryCentre).multiplyScalar(1 - scale);
      const halfHeight = WORK_PLANE_DISTANCE * Math.tan((fov * Math.PI) / 360);
      root.position
        .addScaledVector(entryRight, x * 2 * halfHeight * aspect)
        .addScaledVector(entryUp, -y * 2 * halfHeight);
    },

    entryContact: () => {
      const logo = shown === null ? null : logos[shown];
      return logo ? new Vector3(logo.root.position.x, 0.02, logo.root.position.z) : null;
    },

    settled: () => {
      if (entryProgress !== null) {
        return entryRiseAt !== null && clock >= entryRiseAt + ENTRY_WORDS_AFTER ? shown : null;
      }
      const logo = shown === null ? null : logos[shown];
      if (logo && logo.to === logo.rest && handedWordsAt !== null && clock >= handedWordsAt)
        return shown;
      return logo && logo.to === logo.rest && clock >= logo.startAt + logo.duration ? shown : null;
    },

    rising: () => {
      if (entryProgress !== null) return entryProgress >= 1 ? shown : null;
      const logo = shown === null ? null : logos[shown];
      return logo && logo.to === logo.rest && clock >= logo.startAt ? shown : null;
    },

    update: (deltaSeconds) => {
      clock += deltaSeconds;
      // The entry's logo waits under the water while the demo moves from the
      // arch to its place beside it, so the two never cross; then it rises.
      if (entryProgress === null || entryStack > 0.001) entryRiseAt = null;
      else entryRiseAt ??= clock;
      logos.forEach((logo, index) => {
        if (!logo) return;
        const directed = index === shown && entryProgress !== null;
        // Framed in the arch, the whole group is scaled up towards the camera,
        // which would lift even a sunk logo clear of the water: keep it unseen
        // until its own rise begins, so only the demo shows there.
        if (directed) logo.root.visible = entryRiseAt !== null;
        if (!logo.root.visible) return;
        // The entry prepares the destination behind its closed passage.
        // Normal browsing retains its own rise/sink timing.
        const k = directed
          ? entryProgress!
          : Math.min(1, Math.max(0, (clock - logo.startAt) / logo.duration));
        const rising = logo.to > logo.from;
        // Headed up (or already there, after a re-placement), or headed down.
        const up = logo.to === logo.rest;
        const previous = logo.y;
        // Through the arch only the demo shows (it carries the logo already).
        const entryRise =
          entryRiseAt === null ? 0 : Math.min(1, (clock - entryRiseAt) / ENTRY_RISE_SECONDS);
        logo.y = directed
          ? logo.sunk + (logo.rest - logo.sunk) * easeOut(entryRise)
          : logo.from + (logo.to - logo.from) * (rising ? easeOut(k) : easeInOut(k));
        // Once up it hangs in the air with a slow breath, as if still carrying the water's weight.
        const breath =
          up && k >= 1 && !reducedMotion && !directed
            ? Math.sin(clock * 0.6) * logo.height * 0.03
            : 0;
        logo.root.position.set(logo.base.x, logo.y + breath, logo.base.z);
        // The reflection's top stays at the waterline, and shows once the logo has cleared it.
        logo.reflection.position.y = -logo.root.position.y / logo.height;
        const uniforms = logo.reflection.material.uniforms;
        uniforms.uTime!.value = clock;
        const reflection =
          REFLECTION.opacity *
          Math.min(1, Math.max(0, logo.root.position.y / (logo.height * 0.35)));
        // The reflection appears with the emerging letters, never ahead of
        // the particle landing as a premature ghost of the project.
        uniforms.uOpacity!.value = reflection;
        if (!up && k >= 1) logo.root.visible = false;
        if (reducedMotion || directed) return;
        logo.root.updateMatrixWorld();

        // Where it breaks the surface, rings spread along its length.
        if (Math.abs(logo.y - previous) > 1e-5 && Math.random() < 0.55) {
          scratch.set(Math.random() - 0.5, 0, (Math.random() - 0.5) * 0.12);
          scratch.applyMatrix4(logo.root.matrixWorld).setY(0);
          ripple(
            scratch.x,
            scratch.z,
            logo.height * (0.25 + Math.random() * 0.35),
            rising ? 0.55 : 0.35,
            rising ? 1 : 0.7,
          );
        }
        // Water running off: many drops as it surfaces, a slow drip once it hangs there.
        if (index === shown && up && logo.undersides.length) {
          const since = clock - logo.startAt;
          const rate = since < 0 ? 0 : 2.5 + 110 * Math.exp(-Math.max(0, since - 0.5) / 1.1);
          let count = rate * deltaSeconds;
          while (count > 0) {
            if (Math.random() < count && falling.length < MAX_DROPS) {
              const [u, v] = logo.undersides[(Math.random() * logo.undersides.length) | 0]!;
              scratch.set(u - 0.5, v, 0).applyMatrix4(logo.root.matrixWorld);
              if (scratch.y > 0.02) falling.push({ position: scratch.clone(), speed: 0 });
            }
            count -= 1;
          }
        }
      });

      const words = falling.length ? readWordsKeepOut() : null;
      if (words) {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        keepOut.value.set(
          (words.left / w) * 2 - 1,
          1 - (words.bottom / h) * 2,
          (words.right / w) * 2 - 1,
          1 - (words.top / h) * 2,
        );
        keepOutEdge.value.set(40 / w, 40 / h);
      } else keepOut.value.set(0, 0, 0, 0);
      for (let i = falling.length - 1; i >= 0; i -= 1) {
        const drop = falling[i]!;
        drop.speed += 9.8 * deltaSeconds;
        drop.position.y -= drop.speed * deltaSeconds;
        if (drop.position.y <= 0) {
          ripple(drop.position.x, drop.position.z, 0.45 + Math.random() * 0.3, 0.7, 0.8);
          falling.splice(i, 1);
        }
      }
      for (let i = 0; i < MAX_DROPS; i += 1) {
        const drop = falling[i];
        dropPositions[i * 3] = drop ? drop.position.x : 0;
        dropPositions[i * 3 + 1] = drop ? drop.position.y : -999;
        dropPositions[i * 3 + 2] = drop ? drop.position.z : 0;
      }
      dropGeometry.attributes.position!.needsUpdate = true;

      for (let i = rings.length - 1; i >= 0; i -= 1) {
        const ring = rings[i]!;
        ring.age += deltaSeconds;
        const radius = ring.size * (0.15 + ring.age * 1.4 * ring.speed);
        ring.mesh.scale.set(radius, 1, radius);
        ring.mesh.material.opacity =
          ring.strength * Math.max(0, 1 - ring.age / 2.2) * Math.min(1, ring.age * 8);
        if (ring.age > 2.2) {
          root.remove(ring.mesh);
          ringPool.push(ring.mesh);
          rings.splice(i, 1);
        }
      }
    },

    destroy: () => {
      destroyed = true;
      logos.forEach(dispose);
      logos = [];
      rings.forEach((ring) => ring.mesh.material.dispose());
      ringPool.forEach((mesh) => mesh.material.dispose());
      ringGeometry.dispose();
      dropGeometry.dispose();
      (drops.material as PointsMaterial).dispose();
      environment.dispose();
      scene.remove(root);
    },
  };
}
