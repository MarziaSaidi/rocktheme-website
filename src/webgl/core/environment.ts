import type { PosePoint as UpriverPosePoint } from "./chapterFrame";
import {
  upriverPerchScale,
  UPRIVER_RIFT,
  UPRIVER_RIVER,
  upriverKeys,
  upriverPose,
  submergeAt,
  upriverSandKey,
  UPRIVER_ORIGIN,
  type UpriverAnchors,
} from "./upriver";
import { createUnderwater } from "../modules/underwater";
import { riverHoldWeight, riverProgressAt, riverScenePresence } from "./aboutRiverJourney";
import { emitSoundEvent } from "../../sound/soundEvents";
import {
  publishEntryDestination,
  readEntryProgress,
  subscribeExperienceEntry,
} from "../entryChannel";
import {
  Color,
  Fog,
  Group,
  Light,
  Mesh,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";

import { sceneViewportForWidth, type SceneViewport } from "@/config/responsive";
import { SECTION_IDS, type SectionId } from "@/config/sections";
import type { PointerSample } from "@/motion/pointerSource";

import { createHorizonLights, type HorizonLights } from "../modules/horizonLights";
import { createStormSky } from "../modules/stormSky";
import {
  createParticleField,
  type AnchorRects,
  type ObstacleRect,
  type ParticleField,
} from "../modules/particleField";
import { createReflectiveFloor, type ReflectiveFloor } from "../modules/reflectiveFloor";
import { createWillowRiver } from "../modules/willowRiver";
import { createHeroLandscape, type HeroLandscape } from "../modules/heroLandscape";
import { createWorkPavilion } from "../modules/workPavilion";
import type { Wordmark } from "@/content/projects/wordmarks";
import { createRift, type Rift } from "../modules/rift";
import { createRenderPasses } from "../modules/renderPasses";
import { applyBioShot } from "./bioShot";
import { isLit, publishPassInfo, readPassInput } from "../renderPassChannel";
import { createPortalRain } from "../modules/portalRain";
import { createBioDust } from "../modules/bioDust";
import { consumeBioRain, readBioDust } from "../bioDustChannel";
import {
  announceRiftMoment,
  publishRiftAnchor,
  publishRiftRect,
  publishRiftSeen,
  readRiftInput,
  UPRIVER_RIFT_FROM,
} from "../riftChannel";
import { createMonolith, type Monolith } from "../modules/monolith";
import { createRocks, type Rocks } from "../modules/rocks";
import {
  arrivalKeyframes,
  bioShots,
  departureKeyframes,
  descentKeyframes,
  waterSettle,
  chapterFrames,
  chapterRest,
  getSceneSection,
  heroLandscapeConfig,
  journeyWaypoints,
  monolithConfig,
  lightningConfig,
  resolveCamera,
  workStations,
} from "../sceneConfig";
import type { EnvironmentLightingConfig, Vector3Tuple } from "../sceneTypes";
import { createAerialTerrain } from "../modules/aerialTerrain";
import { aerialMist, disposeAtmosphereTextures } from "../modules/distanceFog";
import { workStretchesFor } from "../workJourney";
import {
  evaluateJourney,
  nearestRest,
  riverStopsOf,
  smootherstep,
  type CameraPose,
  type JourneyRests,
  type JourneyStops,
} from "./cameraJourney";
import { toWorld } from "./chapterFrame";
import { detectCapability } from "./capability";
import { createWeather } from "./weather";
import {
  createQualityManager,
  particleCountFor,
  pickInitialTier,
  type QualitySettings,
} from "./quality";

/**
 * Scene lifecycle.
 *
 * Owns the renderer, the two render passes, the frame loop and disposal. Every
 * module is constructed here and torn down here, so there is exactly one place
 * to look for a leak.
 *
 * Two passes share one renderer:
 *   1. perspective  floor, beacons, rocks
 *   2. orthographic particles, simulated in screen-space pixels
 *
 * The environment receives obstacle rectangles and a pointer sample. It is
 * given no project data, no labels and no DOM nodes.
 */

export type EnvironmentStats = Readonly<{
  tier: QualitySettings["tier"];
  particleCount: number;
  pixelRatio: number;
  averageFrameMs: number;
  disturbedParticles: number;
  reflectionSize: number;
  drawCalls: number;
  activeRipples: number;
}>;

export type EnvironmentOptions = Readonly<{
  canvas: HTMLCanvasElement;
  reducedMotion: boolean;
  /** Called whenever the quality tier changes, for reporting and DOM state. */
  onQualityChange?: (settings: QualitySettings) => void;
  /** Called with the beacon intensity so the DOM can rim-light its own edges. */
  onBeaconIntensity?: (intensity: number) => void;
  /**
   * Called when the camera's progress through the arrival changes: 0 to 1
   * from the hero to the first stone's settle, null once it has arrived. The
   * DOM paces its titles by this, so they move with the camera, not the page.
   */
  onArrival?: (progress: number | null) => void;
  /**
   * Called when the camera comes to rest or sets off again. Measured on the
   * journey's pose, not on the scroll spring: during a hold the pose stands
   * still even while the page scrolls within it. Project details wait for it.
   */
  onCameraSettled?: (settled: boolean) => void;
  /** Called with the project whose logo has risen out of the lake, and with null when it leaves. */
  onWorkMarkSettled?: (station: number | null) => void;
  /** The Work page's logo that has begun to rise, so its demo can gather alongside. */
  onWorkMarkRising?: (station: number | null) => void;
  /** Called if the Selected Work stone or its mountains cannot be loaded. */
  onMonolithFailure?: () => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}>;

export type Environment = Readonly<{
  start: () => void;
  stop: () => void;
  resize: (width: number, height: number) => void;
  setObstacles: (obstacles: readonly ObstacleRect[]) => void;
  /** Named rectangles a particle trail is composed against. */
  setAnchors: (anchors: AnchorRects) => void;
  /**
   * A 2D canvas the page stacks above its content, for the few particles that
   * pass in front of it. Pass null to release it.
   */
  setFrontLayer: (canvas: HTMLCanvasElement | null) => void;
  /**
   * The rectangle the environment should respond to: particles gather around
   * it and the nearest horizon beacon brightens. Pass null to release.
   */
  setFocus: (rect: ObstacleRect | null) => void;
  setPointer: (sample: PointerSample) => void;
  setSection: (sectionId: SectionId | null) => void;
  /**
   * The viewer has just come through the entry doorway: the hero camera
   * arrives from a little behind and below its rest instead of appearing there.
   */
  beginEntryArrival: () => void;
  /** The page's scroll offset; the camera journey follows it. */
  setScroll: (scrollY: number) => void;
  /** Places the camera at `scrollY` at once, with no flight: a cut, made under a dip to dark. */
  cutTo: (scrollY: number) => void;
  /** Where each chapter's scroll range begins and ends, measured from the DOM. */
  setJourneyStops: (stops: JourneyStops) => void;
  /** The featured projects' logos, in project order, for the Work page's lake. */
  setWorkMarks: (marks: readonly (Wordmark | null)[]) => void;
  /**
   * The Work page: the land around the hero lake goes, leaving the water, the
   * sky and the moon, and project `station` rises out of the lake. Null
   * brings the land back and sinks the logos.
   */
  setLake: (station: number | null) => void;
  stats: () => EnvironmentStats;
  destroy: () => void;
}>;

/** How far into the About shot the hero's perch has left every layout's frame. */
const PERCH_OUT_OF_FRAME = 0.72;

export function createEnvironment(options: EnvironmentOptions): Environment | null {
  const capability = detectCapability();

  if (!capability) {
    return null;
  }

  let width = Math.max(1, options.canvas.clientWidth);
  let height = Math.max(1, options.canvas.clientHeight);
  let activeSectionId: SectionId = "hero";
  let activeScene = getSceneSection(activeSectionId);

  const quality = createQualityManager(pickInitialTier(capability, width * height));
  let settings = quality.current();

  let renderer: WebGLRenderer;

  try {
    renderer = new WebGLRenderer({
      canvas: options.canvas,
      antialias: false,
      alpha: true,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: false,
    });
  } catch {
    // A context can still fail to materialise after a successful probe.
    return null;
  }

  // The About valley retains native detail even after the earlier flight
  // has lowered the adaptive quality tier.
  let riverDetail = false;
  const cappedRatio = () =>
    Math.min(
      window.devicePixelRatio || 1,
      riverDetail ? Math.max(1.25, settings.pixelRatioCap) : settings.pixelRatioCap,
    );

  renderer.setPixelRatio(cappedRatio());
  renderer.setSize(width, height, false);
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;

  const weather = createWeather(
    options.reducedMotion,
    undefined,
    {
      onStrike: (state) =>
        emitSoundEvent("weather:lightning", { intensity: state.strength, storm: state.storm }),
      onCancel: () => emitSoundEvent("weather:stop"),
    },
    Boolean(document.querySelector("[data-site-entry]")),
  );
  const unsubscribeExperience = subscribeExperienceEntry((enteredAt) => {
    weather.beginExperience(document.hidden ? 0 : (performance.now() - enteredAt) / 1000);
  });
  const weatherMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const baseFogColor = new Color(activeScene.fog.color);

  // PROTOTYPE underwater footer: the river from below, under the waterline.
  const UNDERWATER_WORDS = "Great Taste";
  const underwater = createUnderwater(new Vector3(...UPRIVER_ORIGIN));
  /*
   * The words are set in PP Editorial New Ultralight. The font is licensed and
   * not in the repo yet: it loads from public/fonts/ once the file is there.
   * Until then Didot stands in. The words start in Didot and change over only
   * if the font arrives: Safari never settles the load of a missing file, so
   * waiting for it to fail left the words unwritten there.
   */
  let underwaterFont = '400 100px Didot, "Bodoni 72", serif';
  new FontFace(
    "PP Editorial New",
    'url("/fonts/PPEditorialNew-Ultralight.woff2") format("woff2"), url("/fonts/PPEditorialNew-Ultralight.otf") format("opentype")',
    { weight: "200" },
  )
    .load()
    .then((face) => {
      document.fonts.add(face);
      underwaterFont = '200 100px "PP Editorial New"';
    })
    .catch(() => {
      // Didot stays.
    });
  if (process.env.NODE_ENV !== "production")
    (window as unknown as { __underwater: unknown }).__underwater = {
      font: () => underwaterFont,
      fonts: () => document.fonts.status,
      state: () => ({ scroll: shownScroll, anchors: stops.upriver, debug: underwater.debug() }),
    };
  let shownSubmerge = -1;
  const underPose = { eye: new Vector3(), target: new Vector3(), fov: 48 };
  const publishSubmerge = (value: number) => {
    const rounded = Math.round(value * 1000) / 1000;
    if (rounded === shownSubmerge) return;
    shownSubmerge = rounded;
    const root = document.documentElement;
    root.style.setProperty("--submerge", String(rounded));
    if (rounded >= 0.93) root.dataset.underwater = "";
    else delete root.dataset.underwater;
  };

  // ---------------------------------------------------------- perspective pass
  const worldScene = new Scene();
  /*
   * Linear fog only sinks far geometry into the same atmosphere the mist
   * sheets draw. Its colour is the DOM background the canvas composites over;
   * the renderer stays alpha so the CSS fallback layer is never covered.
   */
  worldScene.fog = new Fog(baseFogColor, activeScene.lighting.fogNear, activeScene.lighting.fogFar);
  /*
   * `camera` is the layout reference only: the hero composition at the origin
   * of its frame. Horizon sources, atmosphere and mist lay themselves out from
   * it once; the horizon rig then carries them to wherever `view` stands.
   */
  const initialCamera = resolveCamera("hero", sceneViewportForWidth(width));
  const camera = new PerspectiveCamera(
    initialCamera.fov,
    width / height,
    initialCamera.near,
    initialCamera.far,
  );
  const applyCamera = () => {
    const config = resolveCamera("hero", sceneViewportForWidth(width));
    camera.fov = config.fov;
    camera.near = config.near;
    camera.far = config.far;
    camera.position.set(
      config.target[0] + config.offset[0],
      config.target[1] + config.offset[1],
      config.target[2] + config.offset[2],
    );
    camera.lookAt(...config.target);
    camera.updateProjectionMatrix();
  };
  applyCamera();

  const floor: ReflectiveFloor = createReflectiveFloor({
    width: 160,
    depth: 140,
    reflectionSize: settings.reflectionSize,
    maxRipples: settings.maxRipples,
    reducedMotion: options.reducedMotion,
    config: activeScene.water,
    weather: weather.uniforms,
  });
  worldScene.add(floor.mesh);
  /*
   * The water behind the viewer. The floor is one quad running from just
   * behind the camera to the horizon; turning away from the last Selected
   * Work stone toward How I Work swings the view toward where that quad ends.
   * This tile is the same mesh, geometry and material, laid edge to edge
   * behind it, so the surface is one continuous world-space field.
   */
  const floorBeyond = new Mesh(floor.mesh.geometry, floor.mesh.material);
  floorBeyond.rotation.copy(floor.mesh.rotation);
  floorBeyond.position.copy(floor.mesh.position);
  floorBeyond.position.z += 140;
  floorBeyond.renderOrder = floor.mesh.renderOrder;
  worldScene.add(floorBeyond);

  const lights: HorizonLights = createHorizonLights(
    worldScene,
    camera,
    options.reducedMotion,
    activeScene.horizonLights,
  );
  const stormSky = createStormSky(
    worldScene,
    options.reducedMotion,
    settings.tier,
    width,
    weather.uniforms,
    renderer,
  );
  const rocks: Rocks = createRocks(
    worldScene,
    activeScene.lighting,
    (instanceId) => {
      console.error(`Landscape rock failed to load: ${instanceId}`);
      options.canvas.dataset.rockFailed = instanceId;
    },
    () => {
      if (options.reducedMotion) renderOnce(0);
    },
  );
  rocks.resize(width);

  const heroLandscape: HeroLandscape = createHeroLandscape(
    worldScene,
    heroLandscapeConfig,
    chapterFrames.hero,
    {
      onFailure: (part) => {
        console.error(`Hero ${part} failed to load`);
        options.canvas.dataset.heroFailed = part;
      },
      onLoaded: () => {
        if (options.reducedMotion) renderOnce(0);
      },
    },
    weather.uniforms,
  );
  heroLandscape.resize(width);
  const willowRiver = createWillowRiver(worldScene, () => {
    if (options.reducedMotion) renderOnce(0);
  });
  willowRiver.resize(width, height, cappedRatio());
  let riverProgress = 0;

  /*
   * The range beyond the range: real terrain and further peaks behind the
   * hero's mountains, for the climb into Selected Work. Below the haze
   * ceiling it is not drawn at all, so every water-level view is as composed.
   */
  const aerialTerrain = createAerialTerrain(
    worldScene,
    activeScene.fog.color,
    // Thinner air than the hero range's: from above, the forms must carry the depth.
    {
      ...heroLandscapeConfig.mountainFog,
      distance: 140,
      density: 0.0032,
      heightDensity: 0.22,
      maxAmount: 0.72,
    },
    width < 1024 ? 2 : 1,
    weather.uniforms,
  );

  // The patch of water beside the bio that looks down into the winter cabin's world.
  // The split mountain beside the bio: the way into /my-world.
  const rift: Rift = createRift(worldScene, options.reducedMotion);
  rift.setViewport(width, height, cappedRatio());
  // The bio shows the rift the way it was made: drawn, built, then lit.
  const passes = createRenderPasses(worldScene, {
    rift: worldScene.getObjectByName("rift")!,
    water: [floor.mesh, floorBeyond],
  });
  const bioDust = createBioDust(worldScene);
  // Falling light belongs to the world independently of the mountain lifecycle.
  const portalRain = createPortalRain(worldScene, options.reducedMotion, floor.requestLightImpact);
  portalRain.setQuality(settings.tier);
  floor.setImpactBudget(settings.tier === "high" ? 16 : settings.tier === "medium" ? 8 : 4);

  const monolith: Monolith = createMonolith(
    worldScene,
    monolithConfig,
    {
      onFailure: (asset) => {
        console.error(`Selected Work ${asset} failed to load`);
        options.canvas.dataset.monolithFailed = asset;
        options.onMonolithFailure?.();
      },
      onLoaded: () => {
        if (options.reducedMotion) renderOnce(0);
      },
    },
    weather.uniforms,
  );
  monolith.resize(width);

  // One permanent Work pavilion, sharing the existing lake and mirror.
  const workPavilion = createWorkPavilion(
    worldScene,
    options.reducedMotion,
    () => {
      if (options.reducedMotion && !contextLost) renderOnce(0);
    },
    renderer,
  );
  /** 0 with the land, 1 with only the lake, the sky and the moon; eased between. */
  let lake = 0;
  let lakeTarget = 0;
  let lakeStation: number | null = null;
  let entryMarks: readonly (Wordmark | null)[] = [];
  let shownMarkSettled: number | null = null;
  let shownMarkRising: number | null = null;

  /*
   * The rendered camera.
   *
   * `view` is placed by the camera journey and nothing else: the scroll offset
   * picks a pose, including every step of the Selected Work travel from stone
   * to stone, and that pose is applied here once per frame. The world does not move to
   * imitate travel; the viewer does.
   *
   * The horizon glow and atmosphere are sky, not ground: they ride on
   * `horizonRig`, which carries them from the layout camera to the viewer by
   * the same turn and the same distance across the water, so every view keeps
   * its horizon light and none of it is ever walked into. The water surface is
   * shaded in world space, so its mesh simply stays under the viewer.
   */
  const view = new PerspectiveCamera(initialCamera.fov, width / height, 0.1, initialCamera.far);
  const horizonRig = new Group();
  horizonRig.add(lights.group);
  worldScene.add(horizonRig);
  const up = new Vector3(0, 1, 0);
  const rigTurn = new Quaternion();
  const rigOffset = new Vector3();
  const floorHome = floor.mesh.position.clone();
  const worldBeacons = lights.beacons().map((source) => ({ ...source, world: new Vector3() }));
  let viewYaw = 0;

  const pose: CameraPose = { eye: new Vector3(), target: new Vector3(), fov: initialCamera.fov };
  const direction = new Vector3();
  let viewport: SceneViewport = sceneViewportForWidth(width);
  let stops: JourneyStops = { workStart: 0, workEnd: 0, about: 0, contact: 0 };
  let stopsKnown = false;
  let targetScroll = 0;
  let shownScroll = 0;
  let scrollVelocity = 0;
  /*
   * The camera does not follow the page; it is pulled toward it by a
   * critically damped spring. A flick of the trackpad starts it moving and it
   * glides on and settles about 0.7 s later, never overshooting. Where the
   * journey holds still, it holds still whatever the spring is doing.
   */
  const SCROLL_SPRING = 6.5;
  /** World units the resting hero camera drifts by, at most. */
  const IDLE_DRIFT = 0.035;
  let shownArrival: number | null | undefined;
  /*
   * Rest detection on the pose itself. It counts as at rest once it has moved
   * less than a hair (world units per frame) for a short while, so the long
   * settle curve has genuinely finished before the details begin.
   */
  const REST_MOTION = 0.0008;
  const REST_SECONDS = 0.15;
  const lastEye = new Vector3();
  const lastTarget = new Vector3();
  let stillFor = 0;
  let shownSettled: boolean | undefined;
  /** Where the scroll is taking the camera: if that is elsewhere, it is not at rest. */
  const destination: CameraPose = { eye: new Vector3(), target: new Vector3(), fov: 0 };
  /** The hero rest pose fixes the pavilion composition. */
  const heroPose: CameraPose = { eye: new Vector3(), target: new Vector3(), fov: 0 };
  const placeWorkPavilion = () => {
    if (!stopsKnown) return;
    evaluateJourney(
      {
        scroll: 0,
        stops,
        arrival,
        rests,
        waypoints,
        stations,
        stretches: workStretchesFor(viewport),
        departures,
        descent,
        shots,
        river:
          stops.riverStart !== undefined
            ? willowRiver.journey(rests.about, rests.contact)
            : undefined,
      },
      heroPose,
    );
    // A level phone view leaves room below the exhibit for its readable caption.
    if (viewport !== "desktop" || width < height) {
      heroPose.eye.y = 3.2;
      heroPose.target.y = 3.2;
    }
    // Column three of the frame, as tokens.css has it (--frame-margin, --frame-pitch).
    const margin = width * 0.04375;
    const pitch = (width - 2 * margin + width * 0.016667) / 12;
    const gutter = (margin + 2 * pitch) / width;
    // Tablets use the phone exhibit with its caption below.
    workPavilion.place(heroPose, width / height, viewport !== "desktop");
    const mark = lakeStation === null ? null : entryMarks[lakeStation];
    publishEntryDestination(
      mark
        ? {
            mark,
            eye: [heroPose.eye.x, heroPose.eye.y, heroPose.eye.z],
            target: [heroPose.target.x, heroPose.target.y, heroPose.target.z],
            fov: heroPose.fov,
            narrow: viewport !== "desktop",
            gutter,
          }
        : null,
    );
  };
  /*
   * The entry arrival. The page fades up out of the passage's black while
   * the camera rises and glides forward into the hero rest. Offsets are
   * where it starts relative to that rest; -1 means no arrival is running.
   * The rest itself is untouched.
   */
  // PROTOTYPE lantern journey: the camera glides in low over the water.
  const ENTRY_SETTLE_SECONDS = 4.6;
  const ENTRY_EYE_OFFSET = new Vector3(0, -0.75, 12);
  const ENTRY_TARGET_OFFSET = new Vector3(0, 0.25, 0);
  let entryAge = -1;

  const buildRests = (): JourneyRests => ({
    about: chapterRest("about", viewport),
    contact: chapterRest("footer", viewport),
  });
  let rests = buildRests();
  rift.setViewer(rests.about.eye, viewport !== "desktop");
  let stations = workStations(viewport);
  let arrival = arrivalKeyframes(viewport);
  let departures = departureKeyframes(viewport);
  // The bio shot leaves from the water-level pose after the last project; the
  // descent from the elevated project hold brings the camera there first.
  let descent = descentKeyframes(viewport);
  const buildShots = () =>
    bioShots(
      arrival[0] ?? rests.about,
      waterSettle(viewport),
      rests.about,
      rests.contact,
      viewport !== "desktop",
    );
  let shots = buildShots();
  const waypoints = { departure: journeyWaypoints.departure, passage: journeyWaypoints.passage };

  // PROTOTYPE upriver: the About page as one valley (see core/upriver.ts).
  let upriverPlaced = false;
  let upriverCache: {
    anchors: UpriverAnchors;
    hero: UpriverPosePoint;
    aspect: number;
    keys: ReturnType<typeof upriverKeys>;
  } | null = null;
  let upriverScale = 1;
  const syncUpriver = (on: boolean) => {
    const scale = on ? upriverPerchScale(width / height) : 1;
    if (scale !== upriverScale) {
      upriverScale = scale;
      heroLandscape.setNearScale(scale);
    }
    if (on === upriverPlaced) return;
    upriverPlaced = on;
    willowRiver.setPlacement(on ? UPRIVER_RIVER : null);
    rift.setPlacement(on ? UPRIVER_RIFT : null);
    willowRiver.setMirrorExclusions(on ? [rift.root()] : []);
    rocks.setSuppressed(on);
    passes.setPaper(!on);
  };
  const upriverKeysFor = (anchors: UpriverAnchors) => {
    const hero = arrival[0] ?? rests.about;
    const aspect = Math.round((width / height) * 100) / 100;
    if (
      !upriverCache ||
      upriverCache.anchors !== anchors ||
      upriverCache.hero !== hero ||
      upriverCache.aspect !== aspect
    ) {
      upriverCache = { anchors, hero, aspect, keys: upriverKeys(hero, anchors, aspect) };
    }
    return upriverCache.keys;
  };

  // ------------------------------------------------ lighting that travels
  /*
   * Each chapter's rock lighting, placed in the world with its chapter. The
   * journey blends from one to the next, so a rock never changes its light
   * the moment a different section becomes the most visible.
   */
  const chapterLighting = Object.fromEntries(
    SECTION_IDS.map((id) => {
      const lighting = getSceneSection(id).lighting;
      return [
        id,
        {
          ...lighting,
          points: lighting.points.map((point) => ({
            ...point,
            position: toWorld(chapterFrames[id], point.position),
          })),
        },
      ];
    }),
  ) as unknown as Record<SectionId, EnvironmentLightingConfig>;
  const mixA = new Color();
  const mixB = new Color();
  const mixHex = (a: number, b: number, t: number) =>
    mixA.setHex(a).lerp(mixB.setHex(b), t).getHex();
  const blendLighting = (from: SectionId, to: SectionId, t: number): EnvironmentLightingConfig => {
    const a = chapterLighting[from];
    const b = chapterLighting[to];
    if (t <= 0 || from === to) return a;
    if (t >= 1) return b;
    return {
      ...a,
      hemisphereSky: mixHex(a.hemisphereSky, b.hemisphereSky, t),
      hemisphereGround: mixHex(a.hemisphereGround, b.hemisphereGround, t),
      hemisphereIntensity:
        a.hemisphereIntensity + (b.hemisphereIntensity - a.hemisphereIntensity) * t,
      beaconGain: a.beaconGain + (b.beaconGain - a.beaconGain) * t,
      points: a.points.map((point, index) => {
        const other = b.points[index] ?? point;
        const position = point.position.map(
          (value, axis) => value + ((other.position[axis] ?? value) - value) * t,
        ) as unknown as Vector3Tuple;
        return {
          ...point,
          position,
          color: mixHex(point.color, other.color, t),
          intensity: point.intensity + (other.intensity - point.intensity) * t,
          distance: point.distance + (other.distance - point.distance) * t,
        };
      }),
    };
  };

  const yawOf = (from: Vector3, to: Vector3) => {
    direction.copy(to).sub(from);
    return Math.atan2(-direction.x, -direction.z);
  };
  const homeTarget = new Vector3();
  /** The camera stands at the bio, so the rift can be used. */
  let riftAtRest = false;
  /** The page's input to the rift, read once per frame. */
  let riftInput = readRiftInput();

  /** Places `view` for this frame. The only code that moves the camera. */
  const applyJourney = (deltaSeconds: number) => {
    if (options.reducedMotion) {
      // Cut between compositions: no flight, no scroll-linked motion.
      shownScroll = stopsKnown
        ? nearestRest(targetScroll, stops, stations.length, workStretchesFor(viewport))
        : 0;
    } else if (deltaSeconds > 0) {
      // Small fixed steps keep the spring stable through a dropped frame.
      let remaining = deltaSeconds;
      while (remaining > 0) {
        const step = Math.min(remaining, 1 / 120);
        const pull = SCROLL_SPRING * SCROLL_SPRING * (targetScroll - shownScroll);
        scrollVelocity += (pull - 2 * SCROLL_SPRING * scrollVelocity) * step;
        if (
          stops.riverStart !== undefined &&
          stops.riverEnd !== undefined &&
          shownScroll >= stops.riverStart
        ) {
          // A fling still follows the same single smoothed progress, at a
          // bounded travel speed rather than rushing through the bend.
          const travelLimit = (stops.riverEnd - stops.riverStart) * 0.2;
          scrollVelocity = Math.max(-travelLimit, Math.min(travelLimit, scrollVelocity));
        }
        shownScroll += scrollVelocity * step;
        remaining -= step;
      }
      if (Math.abs(targetScroll - shownScroll) < 0.25 && Math.abs(scrollVelocity) < 4) {
        shownScroll = targetScroll;
        scrollVelocity = 0;
      }
    }

    const state = evaluateJourney(
      {
        scroll: stopsKnown ? shownScroll : 0,
        stops,
        arrival,
        rests,
        waypoints,
        stations,
        stretches: workStretchesFor(viewport),
        departures,
        descent,
        shots,
        river:
          stops.riverStart !== undefined
            ? willowRiver.journey(rests.about, rests.contact)
            : undefined,
      },
      pose,
    );
    const upriver = stops.upriver;
    syncUpriver(upriver !== undefined);
    if (upriver) upriverPose(stopsKnown ? shownScroll : 0, upriverKeysFor(upriver), pose);

    if (lakeStation !== null && (viewport !== "desktop" || width < height)) {
      pose.eye.y = 3.2;
      pose.target.y = 3.2;
    }
    const riverRange = (stops.riverEnd ?? 0) - (stops.riverStart ?? 0);
    const riverHeld =
      riverRange > 0 && (options.reducedMotion ? targetScroll : shownScroll) >= stops.riverStart!;
    riverProgress =
      riverRange > 0 ? Math.min(1, riverProgressAt(shownScroll, riverStopsOf(stops)!)) : 0;
    if (options.reducedMotion && riverRange > 0) {
      riverProgress = targetScroll > stops.riverStart! + riverRange * 0.45 ? 1 : 0;
    }

    if (state.arrival !== shownArrival) {
      shownArrival = state.arrival;
      options.onArrival?.(state.arrival);
    }

    // Preserve the camera path and the solid landscape; no opacity fade.
    willowRiver.setPresence(1);
    willowRiver.setLighting(riverScenePresence(riverProgress));

    const moved = pose.eye.distanceTo(lastEye) + pose.target.distanceTo(lastTarget);
    lastEye.copy(pose.eye);
    lastTarget.copy(pose.target);
    // A scroll that will carry the camera elsewhere unsettles it at once, before
    // the spring has built up any visible motion; one within a hold does not.
    evaluateJourney(
      {
        scroll: stopsKnown ? targetScroll : 0,
        stops,
        arrival,
        rests,
        waypoints,
        stations,
        stretches: workStretchesFor(viewport),
        departures,
        descent,
        shots,
        river:
          stops.riverStart !== undefined
            ? willowRiver.journey(rests.about, rests.contact)
            : undefined,
      },
      destination,
    );
    if (upriver) upriverPose(stopsKnown ? targetScroll : 0, upriverKeysFor(upriver), destination);
    if (lakeStation !== null && (viewport !== "desktop" || width < height)) {
      destination.eye.y = 3.2;
      destination.target.y = 3.2;
    }
    const leaving =
      destination.eye.distanceTo(pose.eye) + destination.target.distanceTo(pose.target) > 0.01;
    // Reduced motion cuts between rests: every drawn frame is a rest.
    stillFor =
      options.reducedMotion || (moved < REST_MOTION && !leaving) ? stillFor + deltaSeconds : 0;
    const settled = options.reducedMotion || stillFor >= REST_SECONDS;
    if (settled !== shownSettled) {
      shownSettled = settled;
      options.onCameraSettled?.(settled);
    }

    /*
     * Idle drift at the hero viewpoint: a few centimetres of eye and aim on
     * periods of a minute or so, like a held camera breathing. It is gone by
     * the first 160 px of scroll, so it never touches the journey itself.
     */
    if (!riverHeld && lakeStation === null && !options.reducedMotion && state.arrival !== null) {
      const idle = Math.max(0, 1 - shownScroll / 160) * IDLE_DRIFT;
      pose.eye.x += Math.sin(elapsed * 0.11) * idle;
      pose.eye.y += Math.sin(elapsed * 0.083 + 1.3) * idle * 0.6;
      pose.target.x += Math.sin(elapsed * 0.07 + 2.1) * idle;
      pose.target.y += Math.sin(elapsed * 0.095 + 0.4) * idle * 0.5;
    }
    // The same breath while "In short" is read beside the willows, so the
    // push settles into a held camera rather than a frozen render.
    if (riverHeld && !options.reducedMotion) {
      const idle = riverHoldWeight(riverProgress) * IDLE_DRIFT;
      pose.eye.x += Math.sin(elapsed * 0.11) * idle;
      pose.eye.y += Math.sin(elapsed * 0.083 + 1.3) * idle * 0.6;
      pose.target.x += Math.sin(elapsed * 0.07 + 2.1) * idle;
      pose.target.y += Math.sin(elapsed * 0.095 + 0.4) * idle * 0.5;
    }

    // The bio's story is directed: a small move for each of its beats.
    const story = readPassInput().view.shot;
    if (story !== null && !riverHeld && !upriver && !options.reducedMotion)
      applyBioShot(pose, story);

    if (entryAge >= 0 && !riverHeld) {
      // Ease-out: leaves at speed, as the doorway camera was moving, and stops.
      const remaining = Math.pow(1 - Math.min(1, entryAge / ENTRY_SETTLE_SECONDS), 2.2);
      pose.eye.addScaledVector(ENTRY_EYE_OFFSET, remaining);
      pose.target.addScaledVector(ENTRY_TARGET_OFFSET, remaining);
      entryAge = remaining > 0 ? entryAge + deltaSeconds : -1;
    }

    /*
     * Through the rift. Only a completed hold starts the crossing, and only
     * while the camera rests at the bio; from then on the rift steers the
     * camera, starting from wherever the journey had it.
     */
    riftInput = readRiftInput();
    if (riftInput.cross && riftAtRest && !options.reducedMotion) rift.cross();
    if (!riverHeld) rift.steer(pose);

    // Both worlds share the renderer, water level and camera. Spatial
    // placement reveals the valley; section boundaries never change layers.
    view.layers.enable(1);
    options.canvas.dataset.willowProgress = riverProgress.toFixed(3);
    if (options.canvas.hasAttribute("data-willow-audit")) {
      options.canvas.dataset.willowPose = JSON.stringify({
        eye: pose.eye.toArray(),
        target: pose.target.toArray(),
        fov: pose.fov,
        held: riverHeld,
      });
    }

    view.fov = pose.fov;
    view.aspect = width / height;
    /*
     * Altitude. Above the haze ceiling the view reaches further, the low air
     * thins, the water widens under the camera and the moon eases to the
     * distance of the sky, so the camera can climb among the peaks.
     */
    const altitude = Math.min(1, Math.max(0, (pose.eye.y - 13) / 40));
    view.near = initialCamera.near + altitude * 0.9;
    view.far = Math.max(
      initialCamera.far + altitude * 2600,
      stops.riverEnd !== undefined || upriver ? 650 : 0,
    );
    aerialTerrain.setViewer(pose.eye);
    if (worldScene.fog instanceof Fog) {
      const lift = altitude * altitude * (3 - 2 * altitude);
      worldScene.fog.near = activeScene.lighting.fogNear + lift * 260;
      worldScene.fog.far = activeScene.lighting.fogFar + lift * 900;
      aerialMist.uAerialLift.value = lift;
      heroLandscape.setMoonDistance(pose.eye, lift);
    }
    view.position.copy(pose.eye);
    view.lookAt(pose.target);
    view.updateProjectionMatrix();
    view.updateMatrixWorld();
    monolith.setRevealed(state.revealed);
    monolith.setViewer(view.position);

    // Sky: the same turn and the same distance across the water as the viewer.
    homeTarget.set(...initialCamera.target);
    viewYaw = yawOf(pose.eye, pose.target) - yawOf(camera.position, homeTarget);
    rigTurn.setFromAxisAngle(up, viewYaw);
    rigOffset.copy(camera.position).applyQuaternion(rigTurn);
    horizonRig.quaternion.copy(rigTurn);
    horizonRig.position.set(pose.eye.x - rigOffset.x, 0, pose.eye.z - rigOffset.z);
    horizonRig.updateMatrixWorld(true);

    // Ground: the water tiles stay under the viewer; their shading is world-space.
    floor.mesh.position.set(
      floorHome.x + pose.eye.x - camera.position.x,
      floorHome.y,
      floorHome.z + pose.eye.z - camera.position.z,
    );
    const waterScale = 1 + Math.max(0, pose.eye.y - 10) / 6;
    floor.mesh.scale.set(waterScale, waterScale, 1);
    floorBeyond.scale.copy(floor.mesh.scale);
    floorBeyond.position.copy(floor.mesh.position);
    floorBeyond.position.z += 140 * waterScale;

    rocks.setLighting(blendLighting(state.from, state.to, state.blend));

    /*
     * The range and the moon stand far beyond everything else and stay for
     * the whole journey. The perch and the robot go only once the camera has
     * passed them, so the later chapters facing back across the water never
     * see them. The moonlight dies away over the crossing, so the stones
     * keep their own light.
     */
    const along = state.arrival;
    // Work keeps a quiet far mountain silhouette; the perch and moon leave.
    const land = 1 - smootherstep(lake);
    // On the About shot the perch and the robot stay whole and moonlit until
    // the camera has carried them out of frame (by 0.69 of it on a desktop,
    // 0.55 on a phone); only then do they go, and the moonlight with them.
    const shot = state.approach !== undefined;
    const goneAt = shot ? PERCH_OUT_OF_FRAME : 0.74;
    heroLandscape.setPresence(
      Math.max(land, lake * 0.32),
      (along === null ? 0 : 1 - smootherstep((along - goneAt) / 0.2)) * land,
      along === null
        ? 0
        : shot
          ? 1 - smootherstep((along - PERCH_OUT_OF_FRAME) / 0.24)
          : 1 - smootherstep((along - 0.45) / 0.4),
      land,
    );
    monolith.setRangePresence(land);

    // The rift is there while the camera is at the bio. It comes while the
    // camera is still turning toward it, out of frame, and stays as the
    // camera sets off, until it has slid out of frame by parallax. On the
    // shot from the hero it stands before the turn brings it in (about
    // halfway), and it can be crossed only once the camera has settled.
    rift.setPresence(
      state.approach !== undefined
        ? smootherstep((state.approach - 0.12) / 0.2)
        : state.to === "about" && state.from !== "about"
          ? smootherstep((state.blend - 0.3) / 0.4)
          : state.from === "about"
            ? 1 - smootherstep((state.blend - 0.5) / 0.2)
            : 0,
    );
    riftAtRest =
      (state.approach === undefined &&
        state.to === "about" &&
        state.from !== "about" &&
        state.blend >= 0.999) ||
      (state.from === "about" && state.blend <= 0.001);

    if (upriver) {
      // One valley: the robot and its perch stay, lit, all the way; the hero's
      // range and moon give way to the river's; the rift stands at its head.
      heroLandscape.setPresence(0, 1, 1, 0);
      monolith.setRangePresence(0);
      // The rift is not in the river view: it comes as "In short" gives way to the story.
      rift.setPresence(
        Math.max(
          0,
          Math.min(
            1,
            (shownScroll - upriver.factsEnd) / Math.max(1, upriver.story[0]! - upriver.factsEnd),
          ),
        ),
      );
      willowRiver.setLighting(1);
      riftAtRest = settled && story !== null && story >= UPRIVER_RIFT_FROM;
    }
  };

  // -------------------------------------------------------- orthographic pass
  options.onQualityChange?.(settings);

  const particles: ParticleField = createParticleField({
    count: particleCountFor(settings, width * height),
    width,
    height,
    pixelRatio: cappedRatio(),
    reducedMotion: options.reducedMotion,
    config: activeScene.particles,
  });

  /*
   * The front layer lives in the page, above the content. It is only measured
   * and painted while the field has front particles, and cleared once after.
   */
  let frontLayer: { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D } | null = null;
  let frontDirty = false;

  const drawFrontLayer = () => {
    if (!frontLayer || (!particles.frontVisible() && !frontDirty)) return;
    const { canvas: layer, context } = frontLayer;
    const rect = layer.getBoundingClientRect();
    const ratio = cappedRatio();
    const backingWidth = Math.max(1, Math.round(rect.width * ratio));
    const backingHeight = Math.max(1, Math.round(rect.height * ratio));
    if (layer.width !== backingWidth || layer.height !== backingHeight) {
      layer.width = backingWidth;
      layer.height = backingHeight;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    frontDirty = particles.drawFront(context, rect.left, rect.top, rect.width, rect.height);
  };

  // ------------------------------------------------------------- frame state
  let frame = 0;
  let running = false;
  let lastTime = 0;
  let elapsed = 0;
  let contextLost = false;

  let pointer: PointerSample | null = null;
  let pointerDirX = 0;
  let pointerDirY = 0;

  const applySettings = (next: QualitySettings) => {
    settings = next;
    portalRain.setQuality(next.tier);
    floor.setImpactBudget(next.tier === "high" ? 16 : next.tier === "medium" ? 8 : 4);
    renderer.setPixelRatio(cappedRatio());
    willowRiver.resize(width, height, cappedRatio());
    renderer.setSize(width, height, false);
    rift.setViewport(width, height, cappedRatio());
    particles.setCount(particleCountFor(next, width * height));
    particles.resize(width, height, cappedRatio());
    floor.setReflectionSize(next.reflectionSize);
    stormSky.setQuality(next.tier, width);
    options.onQualityChange?.(next);
  };

  let rainEnabled = true;
  const releaseBioBirths = (data: Float32Array, count: number) => {
    if (!rainEnabled || options.reducedMotion) return;
    const depth = rift.openingDepth(view);
    if (depth === null) return;
    for (let i = 0; i < count; i++) {
      const j = i * 3;
      portalRain.releaseFromBio(data[j]!, data[j + 1]!, data[j + 2]!, view, depth, width, height);
    }
  };
  let frameCpuMs = 0;
  let frameIntervalMs = 0;
  let totalDrawCalls = 0;
  let debugCamera: PerspectiveCamera | undefined;
  let debugPaused = false;
  let debugSceneTime: number | undefined;
  const renderOnce = (deltaSeconds: number) => {
    applyJourney(deltaSeconds);
    if (debugCamera) {
      view.position.copy(debugCamera.position);
      view.quaternion.copy(debugCamera.quaternion);
      view.fov = debugCamera.fov;
      view.updateProjectionMatrix();
      view.updateMatrixWorld();
    }

    /*
     * PROTOTYPE underwater footer. The world above keeps its camera just over
     * the water while the waterline climbs the screen; the river below is
     * seen from the camera's own height.
     */
    const realEyeY = view.position.y;
    const submerge = stops.upriver ? submergeAt(realEyeY) : 0;
    const covered = submerge > 0.93;
    if (submerge > 0) {
      view.position.y = Math.max(realEyeY, 0.35);
      view.updateMatrixWorld();
    }
    publishSubmerge(submerge);

    weather.setReducedMotion(options.reducedMotion || weatherMotionQuery.matches);
    weather.update(debugPaused ? 0 : deltaSeconds, view, entryAge < 0 && rift.departure() < 0.01);
    if (worldScene.fog instanceof Fog) {
      worldScene.fog.color.copy(baseFogColor);
    }
    const sceneTime = debugSceneTime ?? elapsed;
    if (debugSceneTime !== undefined) deltaSeconds = 0;
    if (
      process.env.NODE_ENV !== "production" &&
      options.canvas.dataset.weatherAudit !== undefined
    ) {
      options.canvas.dataset.weatherFlash = String(weather.state.flash);
      options.canvas.dataset.weatherStrikes = String(weather.state.strikes);
    }
    stormSky.update(sceneTime, view);
    lights.update(deltaSeconds, sceneTime);
    const beaconIntensity = lights.intensity();
    options.onBeaconIntensity?.(beaconIntensity);

    // The water reflects the beacons where they are in the world, which is
    // wherever the horizon rig has carried them.
    const beacons = lights.beacons();
    beacons.forEach((source, index) => {
      const target = worldBeacons[index];
      if (!target) return;
      target.world.copy(source.world).applyMatrix4(horizonRig.matrixWorld);
      worldBeacons[index] = { ...source, world: target.world };
    });
    floor.setBeacons(worldBeacons.slice(0, beacons.length));
    heroLandscape.updateMist(sceneTime, options.reducedMotion);
    aerialTerrain.updateMist(sceneTime, options.reducedMotion);
    monolith.updateMist(sceneTime, options.reducedMotion);
    floor.update(deltaSeconds, sceneTime);
    willowRiver.update(sceneTime, options.reducedMotion);

    const normalisedX = pointer && width > 0 ? (pointer.x / width) * 2 - 1 : 0;
    const normalisedY = pointer && height > 0 ? (pointer.y / height) * 2 - 1 : 0;

    rift.update(deltaSeconds, {
      camera: view,
      engaged: riftInput.engaged,
      pointer:
        pointer?.active && pointer.inside && !options.reducedMotion
          ? { x: pointer.x, y: pointer.y }
          : null,
      hold: riftAtRest ? riftInput.hold : 0,
      breath: options.reducedMotion ? 0 : riftInput.breath,
      atRest: riftAtRest,
      onMoment: announceRiftMoment,
    });
    // It can only be crossed while the camera is at rest at the bio.
    const riftSeen = rift.screenRect(view);
    publishRiftRect(riftAtRest ? riftSeen : null);
    publishRiftSeen(riftSeen);
    // Restore the approved mountain → words path. Leaving words then fall to water.
    publishRiftAnchor(rift.screenAnchor(view));
    bioDust.setVisible(rift.departure() < 0.3);
    bioDust.update(view, readBioDust(), rift.openingDepth(view), width, height);
    consumeBioRain(releaseBioBirths);
    portalRain.setPointer(
      riftAtRest && viewport === "desktop" && pointer?.active && pointer.inside
        ? { x: pointer.x, y: pointer.y }
        : null,
      view,
      width,
      height,
    );
    portalRain.update(
      deltaSeconds,
      0,
      false,
      viewport !== "desktop",
      rift.sampleRainEmission,
      view,
      width,
      height,
    );

    heroLandscape.update(deltaSeconds, {
      pointer: pointer?.active && pointer.inside ? { x: normalisedX, y: -normalisedY } : null,
      camera: view,
      reducedMotion: options.reducedMotion,
      greeting: 0,
      guiding: false,
    });

    rocks.update(
      options.reducedMotion ? 0 : normalisedX,
      options.reducedMotion ? 0 : normalisedY,
      beaconIntensity,
      deltaSeconds,
      view.position,
    );

    particles.update(deltaSeconds, sceneTime, {
      x: pointer?.x ?? 0,
      y: pointer?.y ?? 0,
      dirX: pointerDirX,
      dirY: pointerDirY,
      speed: pointer?.speed ?? 0,
      active: Boolean(pointer?.active && pointer.inside) && !options.reducedMotion,
    });

    // Update the exhibit before drawing the lake mirror.
    lake = options.reducedMotion
      ? lakeTarget
      : lake + (lakeTarget - lake) * (1 - Math.exp(-deltaSeconds * 2.4));
    workPavilion.update(deltaSeconds);
    const markSettled = lakeStation;
    if (markSettled !== shownMarkSettled) {
      shownMarkSettled = markSettled;
      options.onWorkMarkSettled?.(markSettled);
    }
    if (lakeStation !== shownMarkRising) {
      shownMarkRising = lakeStation;
      options.onWorkMarkRising?.(lakeStation);
    }

    // The floor must not sample itself, and the reflection is only for the
    // objects standing on the floor.
    // Preserve the supplied composition's own lighting after relocation.
    // Existing chapter lights keep their values outside this render pass.
    const chapterLights: [Light, number][] = [];
    if (riverProgress > 0) {
      const gain = 1 - riverScenePresence(riverProgress);
      worldScene.traverse((object) => {
        if (object instanceof Light && object.layers.isEnabled(0)) {
          chapterLights.push([object, object.intensity]);
          object.intensity *= gain;
        }
      });
    }
    renderer.info.reset();
    renderer.info.autoReset = false;
    if (!covered)
      floor.renderReflection(renderer, worldScene, view, [
        willowRiver.group,
        bioDust.mesh,
        portalRain.mesh,
        floor.mesh,
        floorBeyond,
        lights.group,
        ...rocks.reflectionExclusions(),
        ...heroLandscape.reflectionExclusions(),
        // The range beyond stays out of the mirror: it would double its cost.
        ...aerialTerrain.reflectionExclusions(),
      ]);

    const passInput = readPassInput();
    if (passInput.prepare) passes.prepare();

    renderer.clear();
    if (!covered) {
      renderer.render(worldScene, view);
      if (!isLit(passInput.view)) passes.draw(renderer, view, passInput.view.made);
      renderer.clearDepth();
      // Once the camera is on its way through, the drifting particles stay behind.
      if (rift.departure() < 0.3) renderer.render(particles.scene, particles.camera);
    }
    if (submerge > 0 && stops.upriver) {
      const aspect = width / height;
      const key = upriverSandKey(aspect);
      underPose.eye.set(...key.eye);
      underPose.target.set(...key.target);
      underPose.fov = key.fov;
      if (underwaterFont) {
        // The words sit above the footer's last line: where its text starts, measured
        // up from the bottom of the footer's last screen.
        const stage = document.querySelector("[data-footer-stage]");
        const lines = document.querySelectorAll("[data-footer-baseline] > *");
        let floor = -1;
        if (stage && lines.length) {
          const top = Math.min(...[...lines].map((line) => line.getBoundingClientRect().top));
          const fromBottom = stage.getBoundingClientRect().bottom - top;
          floor = -1 + (2 * fromBottom) / window.innerHeight;
        }
        underwater.layout(underPose, aspect, underwaterFont, UNDERWATER_WORDS, floor);
      }
      const anchors = stops.upriver;
      const wordOn =
        submerge > 0.999 && shownScroll >= anchors.reefMid + (anchors.end - anchors.reefMid) * 0.82;
      renderer.clearDepth();
      underwater.render(
        renderer,
        view,
        Math.min(realEyeY, 0) - 0.9 * (1 - submerge),
        -0.08 + 1.18 * submerge,
        sceneTime,
        deltaSeconds,
        wordOn && Boolean(underwaterFont),
        cappedRatio(),
      );
    }
    view.position.y = realEyeY;
    chapterLights.forEach(([light, intensity]) => {
      light.intensity = intensity;
    });
    drawFrontLayer();
    totalDrawCalls = renderer.info.render.calls;

    if (passInput.prepare) {
      publishPassInfo({ ready: passes.ready() });
    }
  };

  const loop = (time: number) => {
    if (!running || contextLost) {
      return;
    }

    const deltaSeconds = lastTime === 0 ? 1 / 60 : Math.min(0.1, (time - lastTime) / 1000);
    lastTime = time;
    elapsed += deltaSeconds;

    const frameStart = performance.now();
    renderOnce(deltaSeconds);
    frameCpuMs = performance.now() - frameStart;
    frameIntervalMs = deltaSeconds * 1000;
    totalDrawCalls = renderer.info.render.calls;
    const changed = quality.sample(frameCpuMs);

    if (changed) {
      applySettings(changed);
    }

    frame = requestAnimationFrame(loop);
  };

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    contextLost = true;
    weather.suspend();
    frontLayer?.context.clearRect(0, 0, frontLayer.canvas.width, frontLayer.canvas.height);
    options.onContextLost?.();
    running = false;
    if (frame !== 0) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const handleContextRestored = () => {
    contextLost = false;
    // Republish the arrival, so the titles pick up where the camera is.
    shownArrival = undefined;
    shownSettled = undefined;
    applySettings(settings);
    options.onContextRestored?.();
    if (running) {
      return;
    }
    start();
  };

  options.canvas.addEventListener("webglcontextlost", handleContextLost);
  options.canvas.addEventListener("webglcontextrestored", handleContextRestored);

  function start() {
    if (running || contextLost) {
      return;
    }

    running = true;
    lastTime = 0;

    if (options.reducedMotion) {
      // A single static frame. No loop, no pointer response, no drift.
      renderOnce(0);
      running = false;
      return;
    }

    frame = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    weather.suspend();
    if (frame !== 0) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  let weatherDebugControls: HTMLDivElement | null = null;
  const debugHost = window as typeof window & { __portfolioWeatherDebug?: unknown };
  if (
    process.env.NODE_ENV !== "production" &&
    new URLSearchParams(window.location.search).has("weatherDebug")
  ) {
    options.canvas.dataset.weatherAudit = "";
    weatherDebugControls = document.createElement("div");
    weatherDebugControls.dataset.weatherDebugControls = "";
    weatherDebugControls.style.cssText =
      "position:fixed;bottom:12px;right:12px;z-index:9999;display:flex;gap:8px;background:#13151f;padding:8px";
    const freeze = document.createElement("button");
    freeze.textContent = "Preview lightning";
    freeze.onclick = () => {
      debugPaused = true;
      weather.trigger(view);
      weather.sample(weather.peakTime());
      renderOnce(0);
    };
    const resume = document.createElement("button");
    resume.textContent = "Resume weather";
    resume.onclick = () => {
      weather.sample(lightningConfig.duration);
      debugPaused = false;
    };
    weatherDebugControls.append(freeze, resume);
    document.body.append(weatherDebugControls);
    debugHost.__portfolioWeatherDebug = {
      trigger: () => weather.trigger(view),
      holdCamera: () => {
        debugCamera = view.clone();
      },
      holdScene: () => {
        debugSceneTime = elapsed;
      },
      releaseScene: () => {
        debugSceneTime = undefined;
      },
      releaseCamera: () => {
        debugCamera = undefined;
      },
      pause: () => {
        debugPaused = true;
      },
      play: () => {
        debugPaused = false;
      },
      sample: (seconds: number) => {
        debugPaused = true;
        weather.sample(seconds);
        renderOnce(0);
      },
      peakTime: () => weather.peakTime(),
      flickerTimes: () => weather.flickerTimes(),
      // Development-only matched-frame captures; never changes the journey itself.
      capturePose: (matrix: number[], fov: number, sceneTime: number) => {
        debugCamera = view.clone();
        debugCamera.matrixWorld.fromArray(matrix);
        debugCamera.matrixWorld.decompose(
          debugCamera.position,
          debugCamera.quaternion,
          debugCamera.scale,
        );
        debugCamera.fov = fov;
        debugSceneTime = sceneTime;
        debugPaused = true;
        weather.sample(lightningConfig.duration);
      },
      diagnostics: () => ({
        toneMapping: renderer.toneMapping,
        exposure: renderer.toneMappingExposure,
        render: { ...renderer.info.render },
        memory: { ...renderer.info.memory },
      }),
      state: () => ({
        ...weather.state,
        direction: weather.state.direction.toArray(),
        camera: view.matrixWorld.toArray(),
        fov: view.fov,
        sceneTime: debugSceneTime ?? elapsed,
      }),
    };
  }

  const rainDebugHost = window as typeof window & { __portalRainDebug?: unknown };
  if (
    process.env.NODE_ENV !== "production" &&
    new URLSearchParams(location.search).has("rainDebug")
  ) {
    rainDebugHost.__portalRainDebug = {
      stats: () => ({
        ...portalRain.stats(),
        mountainGrains: bioDust.count(),
        tier: settings.tier,
        frameCpuMs,
        frameIntervalMs,
        drawCalls: totalDrawCalls,
        activeImpacts: floor.activeLightImpacts(),
        reflectionSize: settings.reflectionSize,
        width,
        height,
        pixelRatio: renderer.getPixelRatio(),
        scroll: targetScroll,
        stops,
        camera: view.position.toArray(),
        reducedMotion: options.reducedMotion,
      }),
      setRainEnabled: (enabled: boolean) => {
        rainEnabled = enabled;
      },
      setRainTier: (tier: "high" | "medium" | "low") => {
        portalRain.setQuality(tier);
        floor.setImpactBudget(tier === "high" ? 16 : tier === "medium" ? 8 : 4);
      },
      closeWater: () => {
        const point = new Vector3();
        const outward = new Vector3();
        if (!rift.sampleRainEmission(0.3, point, outward)) return;
        debugCamera = view.clone();
        debugCamera.position.copy(point).setY(1.7).addScaledVector(outward, 7);
        point.y = 0.2;
        point.addScaledVector(outward, 2);
        debugCamera.lookAt(point);
        debugCamera.updateMatrixWorld();
      },
      releaseCamera: () => {
        debugCamera = undefined;
      },
    };
  }

  return {
    start,
    stop,

    resize: (nextWidth, nextHeight) => {
      width = Math.max(1, nextWidth);
      height = Math.max(1, nextHeight);

      renderer.setPixelRatio(cappedRatio());
      renderer.setSize(width, height, false);

      camera.aspect = width / height;
      applyCamera();
      viewport = sceneViewportForWidth(width);
      willowRiver.resize(width, height, cappedRatio());
      rests = buildRests();
      rift.setViewer(rests.about.eye, viewport !== "desktop");
      rift.setViewport(width, height, cappedRatio());
      stations = workStations(viewport);
      arrival = arrivalKeyframes(viewport);
      departures = departureKeyframes(viewport);
      descent = descentKeyframes(viewport);
      shots = buildShots();
      lights.resize(camera);
      stormSky.setQuality(settings.tier, width);

      particles.resize(width, height, cappedRatio());
      rocks.resize(width);
      heroLandscape.resize(width);
      monolith.resize(width);
      placeWorkPavilion();
      // Density is per megapixel, so a resize changes the count too.
      particles.setCount(particleCountFor(settings, width * height));

      // setSize cleared the drawing buffer. Paint now, in the same frame, or
      // the backdrop flashes empty until the next tick.
      if ((options.reducedMotion || running) && !contextLost) {
        renderOnce(0);
      }
    },

    setObstacles: (obstacles) => {
      particles.setObstacles(obstacles);
    },

    setAnchors: (anchors) => {
      particles.setAnchors(anchors);
    },

    setFrontLayer: (layer) => {
      if (frontLayer && frontLayer.canvas !== layer) {
        frontLayer.context.clearRect(0, 0, frontLayer.canvas.width, frontLayer.canvas.height);
      }
      const context = layer?.getContext("2d") ?? null;
      frontLayer = layer && context ? { canvas: layer, context } : null;
      frontDirty = true;
    },

    setFocus: (rect) => {
      particles.setFocus(rect);
      lights.setFocus(rect && width > 0 ? (rect.x + rect.width / 2) / width : null);
    },

    setPointer: (sample) => {
      pointer = sample;

      const length = Math.hypot(sample.dx, sample.dy);
      if (length > 0.001) {
        pointerDirX = sample.dx / length;
        pointerDirY = sample.dy / length;
      }

      // Ripples map the lower screen onto the water ahead of a viewer facing
      // down it, as the hero does; turned any other way they would land in
      // the wrong place, so they wait until the viewer faces that way again.
      if (sample.active && sample.inside && !options.reducedMotion && Math.abs(viewYaw) < 0.01) {
        floor.requestRipple(
          Math.min(1, Math.max(0, sample.x / Math.max(1, width))),
          Math.min(1, Math.max(0, sample.y / Math.max(1, height))),
          sample.speed,
        );
      }
    },

    setSection: (sectionId) => {
      if (!sectionId || sectionId === activeSectionId) return;
      activeSectionId = sectionId;
      activeScene = getSceneSection(sectionId);
      baseFogColor.setHex(activeScene.fog.color);
      worldScene.fog = new Fog(
        baseFogColor,
        activeScene.lighting.fogNear,
        activeScene.lighting.fogFar,
      );
      floor.setConfig(activeScene.water);
      lights.setConfig(activeScene.horizonLights, camera);
      particles.setConfig(activeScene.particles);
      lights.resize(camera);
      if (options.reducedMotion) renderOnce(0);
    },

    beginEntryArrival: () => {
      // A directed entry already arrives at this exact camera composition.
      if (options.reducedMotion || readEntryProgress() !== null) return;
      entryAge = 0;
    },

    setScroll: (scrollY) => {
      targetScroll = scrollY;
      // Reduced motion draws single frames, so a new composition needs one.
      if (options.reducedMotion && !contextLost) renderOnce(0);
    },

    setWorkMarks: (marks) => {
      entryMarks = marks;
      placeWorkPavilion();
      workPavilion.show(lakeStation);
      if (options.reducedMotion && !contextLost) renderOnce(0);
    },

    setLake: (station) => {
      lakeTarget = station === null ? 0 : 1;
      lakeStation = station;
      workPavilion.show(station);
      placeWorkPavilion();
      if (options.reducedMotion && !contextLost) renderOnce(0);
    },

    cutTo: (scrollY) => {
      targetScroll = scrollY;
      shownScroll = scrollY;
      scrollVelocity = 0;
      if (options.reducedMotion && !contextLost) renderOnce(0);
    },

    setJourneyStops: (next) => {
      const changedRiver = (next.riverEnd !== undefined) !== (stops.riverEnd !== undefined);
      stops = next;
      if (changedRiver) {
        riverDetail = next.riverEnd !== undefined;
        applySettings(settings);
        rests = buildRests();
        shots = buildShots();
      }
      if (!stopsKnown) shownScroll = targetScroll;
      stopsKnown = true;
      placeWorkPavilion();
      if (options.reducedMotion && !contextLost) renderOnce(0);
    },

    stats: () => ({
      tier: settings.tier,
      particleCount: particleCountFor(settings, width * height),
      pixelRatio: renderer.getPixelRatio(),
      averageFrameMs: quality.averageFrameMs(),
      disturbedParticles: particles.disturbedCount(),
      reflectionSize: settings.reflectionSize,
      drawCalls: totalDrawCalls,
      activeRipples: floor.activeRipples(),
    }),

    destroy: () => {
      publishEntryDestination(null);
      stop();
      unsubscribeExperience();
      weather.destroy();
      weatherDebugControls?.remove();
      delete debugHost.__portfolioWeatherDebug;
      delete rainDebugHost.__portalRainDebug;
      options.canvas.removeEventListener("webglcontextlost", handleContextLost);
      options.canvas.removeEventListener("webglcontextrestored", handleContextRestored);

      frontLayer?.context.clearRect(0, 0, frontLayer.canvas.width, frontLayer.canvas.height);
      frontLayer = null;
      particles.destroy();
      rocks.destroy();
      heroLandscape.destroy();
      willowRiver.destroy();
      aerialTerrain.destroy();
      rift.destroy();
      bioDust.destroy();
      portalRain.destroy();
      publishRiftRect(null);
      publishRiftSeen(null);
      publishRiftAnchor(null);
      monolith.destroy();
      workPavilion.destroy();
      lights.destroy();
      stormSky.destroy();
      disposeAtmosphereTextures();
      floor.destroy();
      passes.dispose();
      underwater.dispose();
      delete document.documentElement.dataset.underwater;
      document.documentElement.style.removeProperty("--submerge");

      horizonRig.clear();
      worldScene.clear();
      particles.scene.clear();

      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export type { ObstacleRect, QualitySettings };
