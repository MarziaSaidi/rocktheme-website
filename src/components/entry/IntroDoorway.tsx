"use client";

import { useEffect, useImperativeHandle, useRef, type Ref, type RefObject } from "react";
import type { Object3D, Vector3 } from "three";

import { markDoorwayStanding } from "@/webgl/entryChannel";
import {
  environmentLightingConfig,
  introAtmosphereConfig,
  introDoorwayConfig as door,
  introLightConfig,
} from "@/webgl/sceneConfig";

import styles from "./SiteEntry.module.css";

export type IntroDoorwayHandle = Readonly<{
  /** Runs the entry: the camera goes through the doorway onto the lantern path. */
  enter: () => void;
}>;

type IntroDoorwayProps = Readonly<{
  ref?: Ref<IntroDoorwayHandle>;
  /** The gate: wheel, touch and arrow keys on it walk the camera around the doorway. */
  surface: RefObject<HTMLElement | null>;
  /** The camera has crossed the threshold; the hero may be revealed. */
  onCrossed: () => void;
}>;

/*
 * The entry: the lantern journey, in seconds. The camera goes through the
 * middle of the doorway and comes to rest just past it. As in the reference
 * shot (the lantern path in Mary and the Witch's Flower), the light comes from
 * behind the viewer, overtakes them past the lens and hops the four lamps
 * while the camera holds; then the camera cranes up to see the whole path,
 * and holds on all four lamps burning before it pushes on down it. The gate
 * dissolves into the landing as the landscape camera glides in.
 *
 * Seconds count from the moment the camera faces the doorway's front: from
 * the click, or from the end of the swing round when the visitor was behind
 * or beside it.
 */
const JOURNEY = {
  /** Through the doorway, at rest just past it. */
  through: 2.0,
  /** The light passes the lens, as the camera settles. */
  light: 1.9,
  /** The camera holds, locked off, as the reference's does. */
  hold: 3.1,
  /** The crane up, to a frame that holds the whole path and all four lamps. */
  show: 5.0,
  /** From the crane's top, the push on down the path, still moving when the gate has gone. */
  end: 8.2,
  /** The gate starts to dissolve into the landing, as the paving goes under. */
  cross: 6.3,
  /** From behind or beside the doorway: the swing round to its front first. */
  swing: 1.6,
} as const;

/** Reduced motion: the cracks wake, a short dark, the landing. No journey. */
const STILL_SEQUENCE = { darkFrom: 0.4, darkFull: 0.6, crossed: 0.62 } as const;

/*
 * Exploring before entry: the camera walks a full circle around the doorway.
 * Scrolling down carries it one way round, scrolling up the other; there is
 * no end in either direction.
 */
const EXPLORE = {
  /** Where the walk starts, in degrees: square to the opening. */
  startAngle: 0,
  /** Wheel pixels for one full circle. */
  pixelsPerTurn: 3200,
  /** Touch travels further per pixel than the wheel: a swipe is short. */
  touchGain: 2.2,
  /** Wheel pixels per arrow-key press. */
  keyStep: 120,
  /** Extra distance side-on: closest square to the opening, from either face. */
  sideRecede: 0.1,
  /** Extra height side-on: lowest, so tallest, square to the opening. */
  sideRise: 0.4,
  /** How far past the doorway the camera aims, so it looks into the opening. */
  aimBeyond: 1.5,
  /** Rates, per second, at which the camera and its aim catch up with the scroll. */
  follow: 5.5,
  aimFollow: 8,
} as const;

/** Height of the supplied model in its own units. */
const MODEL_HEIGHT = 0.98187;
/** Width of the model at its base rocks, in its own units. */
const MODEL_WIDTH = 0.94763;

/**
 * The entry gate's scene: the stone doorway standing in the site's water.
 *
 * The water, beacons and horizon air are the site's own modules, mounted here
 * rather than reimplemented. The doorway never moves. On entry the camera
 * walks through its opening onto the lantern path (lanternPath.ts), along
 * curves composed at the click; the frame loop only samples them.
 */
export function IntroDoorway({ ref, surface, onCrossed }: IntroDoorwayProps) {
  const host = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const crossed = useRef(onCrossed);
  // Until the scene exists, entering simply crosses.
  const enter = useRef<() => void>(() => crossed.current());

  useEffect(() => {
    crossed.current = onCrossed;
  }, [onCrossed]);

  useImperativeHandle(ref, () => ({ enter: () => enter.current() }), []);

  useEffect(() => {
    const element = host.current;
    const dark = veil.current;
    if (!element || !dark) return;
    const shade: HTMLDivElement = dark;

    let cancelled = false;
    let dispose = () => {};

    // The doorway is the first thing seen: its bytes start downloading now,
    // alongside the code that will draw it, not after it.
    // A reload after entering mounts the gate for a single render before it
    // goes; leaving takes the half-finished download with it.
    const download = new AbortController();
    const modelBytes = fetch(door.source, { signal: download.signal }).then((response) => {
      if (!response.ok) throw new Error(`doorway model: ${response.status}`);
      return response.arrayBuffer();
    });
    modelBytes.catch(() => markDoorwayStanding());

    void (async () => {
      const [
        THREE,
        { GLTFLoader },
        { MeshoptDecoder },
        { createReflectiveFloor },
        { createHorizonLights },
        { createHorizonAtmosphere },
        { applyWaterlineContact },
        { createCrackEnergy },
        { createDoorwayShatter },
        { createLanternPath },
      ] = await Promise.all([
        import("three"),
        import("three/addons/loaders/GLTFLoader.js"),
        import("three/addons/libs/meshopt_decoder.module.js"),
        import("@/webgl/modules/reflectiveFloor"),
        import("@/webgl/modules/horizonLights"),
        import("@/webgl/modules/horizonAtmosphere"),
        import("@/webgl/modules/rocks"),
        import("@/webgl/modules/crackEnergy"),
        import("@/webgl/modules/doorwayShatter"),
        import("@/webgl/modules/lanternPath"),
      ]);
      if (cancelled) return;

      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
      } catch {
        // No WebGL: the gate is the sky and the two choices, and entering crosses.
        markDoorwayStanding();
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      renderer.setClearColor(0x000000, 0);
      renderer.autoClear = false;
      element.append(renderer.domElement);

      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(
        0x100b18,
        environmentLightingConfig.fogNear,
        environmentLightingConfig.fogFar,
      );

      const camera = new THREE.PerspectiveCamera(door.fov, 1, 0.05, 420);

      /*
       * Charcoal stone. Neutral light only: the violet belongs to the cracks,
       * and a coloured key would tint the whole doorway.
       */
      const sky = new THREE.HemisphereLight(0x3a3a3a, 0x0a0a0c, 1.2);
      scene.add(sky);
      const key = new THREE.DirectionalLight(0xd5dad4, 2.2);
      key.position.set(-6, 7, 8);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xa3a3a0, 0.5);
      fill.position.set(7, 3, 6);
      scene.add(fill);
      // The walk goes all the way round: a weak neutral key on the back faces.
      const back = new THREE.DirectionalLight(0xc4c8c2, 1.3);
      back.position.set(5, 7, -22);
      scene.add(back);
      const rim = new THREE.DirectionalLight(0x9b82bd, 0.3);
      rim.position.set(7, 1.2, -24);
      scene.add(rim);

      const floor = createReflectiveFloor({
        width: 160,
        depth: 140,
        reflectionSize: 512,
        maxRipples: 2,
        reducedMotion: still,
      });
      scene.add(floor.mesh);

      const lights = createHorizonLights(scene, camera, still, introLightConfig);
      /** The horizon's lights and the lamps, for the water to mirror. */
      const beaconList: { world: Vector3; intensity: number; color: InstanceType<typeof THREE.Color> }[] = [];
      const atmosphere = createHorizonAtmosphere(scene, camera, still, introAtmosphereConfig);

      // ------------------------------------------------------------ doorway
      const scale = door.height / MODEL_HEIGHT;
      const doorway = new THREE.Group();
      // Square to the camera, its base rocks under the surface.
      doorway.position.set(0, -door.sink, door.z);
      scene.add(doorway);

      const energy = createCrackEnergy({ radius: 0.7 });
      const { uniforms } = energy;
      // The stones lean a little toward the pointer (the hover; the doorway never breaks).
      // In the model's own units: the keystone, and the middle of the opening.
      const shatter = createDoorwayShatter({
        crown: new THREE.Vector3(door.opening.x, door.opening.head + 0.1, 0),
        opening: new THREE.Vector2(door.opening.x, (door.opening.floor + door.opening.head) / 2),
      });

      let stoneMesh: InstanceType<typeof THREE.Mesh> | null = null;
      /*
       * How far the stone close to the lens goes dark as the camera passes
       * through. A scan holds up at the gate's distance, not at half a metre:
       * in the passage the jambs become dark framing, not texture to read.
       */
      const passDim = { value: 0 };

      const doorCentre = new THREE.Vector3(0, door.height * 0.45 - door.sink, door.z);
      uniforms.uPoint.value.copy(doorCentre).setY(-100);
      let loaded: Object3D | null = null;
      // The lantern path, built once the doorway's stone is loaded.
      let path: ReturnType<typeof createLanternPath> | null = null;
      /** Where the light passes the lens. */
      const lightFrom = new THREE.Vector3();
      const curve4 = () =>
        new THREE.CatmullRomCurve3(
          Array.from({ length: 4 }, () => new THREE.Vector3()),
          false,
          "centripetal",
        );
      // Round to the front (only from behind or beside), through the doorway, then up the path.
      const swingEyes = curve4();
      const swingAims = curve4();
      const throughEyes = curve4();
      const throughAims = curve4();
      const craneEyes = curve4();
      const craneAims = curve4();
      const pushEyes = curve4();
      const pushAims = curve4();
      /** Seconds of swing before the journey's own clock starts. */
      let lead = 0;
      /*
       * A tall phone frame is too narrow for lamps 2.3 m apart: there the
       * journey widens the lens as it goes through the doorway, and the
       * camera leans toward the first lamp and climbs higher to hold them all.
       * 0 on a landscape screen, 1 on a phone held upright. Set on entry.
       */
      let narrow = 0;
      let journeyFov: number = door.fov;
      const lensAt = (fov: number) => {
        if (Math.abs(camera.fov - fov) < 0.01) return;
        camera.fov = fov;
        camera.updateProjectionMatrix();
      };

      // --------------------------------------------------------- the camera
      const openingX = door.opening.x * scale;
      const openingFloor = door.opening.floor * scale - door.sink;
      // The passage height: well clear of the step, well under the arch.
      const passHeight = Math.max(openingFloor + 0.62, 1.12);
      const eye = new THREE.Vector3();
      const aim = new THREE.Vector3();

      /*
       * The circle's radius for this viewport: far enough back to hold the
       * base rocks in frame on a narrow screen.
       */
      let distance: number = door.distance;
      const layout = (width: number, height: number) => {
        const halfTan = Math.tan(THREE.MathUtils.degToRad(door.fov / 2));
        const fit = (MODEL_WIDTH * scale) / door.narrowFill / (2 * halfTan * (width / height));
        distance = Math.max(door.distance, fit);
      };

      /*
       * One point on the circle around the opening; angle 0 is square to its
       * front, π square to its back. The radius and height grow side-on, so
       * facing either side of the opening is a slight push in.
       */
      const orbit = (angle: number, outEye: Vector3, outAim: Vector3) => {
        const sin = Math.sin(angle);
        const cos = Math.cos(angle);
        const side = sin * sin;
        const radius = distance * (1 + EXPLORE.sideRecede * side);
        outEye.set(
          openingX + sin * radius,
          door.eyeHeight + EXPLORE.sideRise * side,
          door.z + cos * radius,
        );
        // Through the opening from wherever the camera stands.
        outAim.set(
          openingX - sin * EXPLORE.aimBeyond,
          door.aimHeight,
          door.z - cos * EXPLORE.aimBeyond,
        );
      };

      // ---------------------------------------------------------- exploring
      /*
       * `targetAngle` is where the input has asked the camera to be; the
       * camera eases after it. Neither is ever wrapped or clamped, so the
       * walk goes on round in either direction. Reduced motion holds the
       * front view.
       */
      let targetAngle = still ? 0 : THREE.MathUtils.degToRad(EXPLORE.startAngle);
      let currentAngle = targetAngle;
      const wantedAim = new THREE.Vector3();
      const radiansPerPixel = (Math.PI * 2) / EXPLORE.pixelsPerTurn;
      const turn = (pixels: number) => {
        if (still || entering) return;
        targetAngle += pixels * radiansPerPixel;
      };

      const gate = surface.current;
      const onWheel = (event: WheelEvent) => {
        event.preventDefault();
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
        turn((event.deltaY + event.deltaX) * unit);
      };
      let touchY: number | null = null;
      const onTouchStart = (event: TouchEvent) => {
        touchY = event.touches[0]?.clientY ?? null;
      };
      const onTouchMove = (event: TouchEvent) => {
        const y = event.touches[0]?.clientY;
        if (y === undefined || touchY === null) return;
        event.preventDefault();
        turn((touchY - y) * EXPLORE.touchGain);
        touchY = y;
      };
      const keySteps: Readonly<Record<string, number>> = {
        ArrowDown: 1,
        ArrowRight: 1,
        PageDown: 4,
        ArrowUp: -1,
        ArrowLeft: -1,
        PageUp: -4,
      };
      const onKey = (event: KeyboardEvent) => {
        const steps = keySteps[event.key];
        if (!steps) return;
        event.preventDefault();
        turn(steps * EXPLORE.keyStep);
      };
      gate?.addEventListener("wheel", onWheel, { passive: false });
      gate?.addEventListener("touchstart", onTouchStart, { passive: true });
      gate?.addEventListener("touchmove", onTouchMove, { passive: false });
      gate?.addEventListener("keydown", onKey);

      /** Carries the camera toward the asked-for point on the circle, with a little inertia. */
      const explore = (deltaSeconds: number) => {
        const snap = deltaSeconds === 0;
        currentAngle = snap
          ? targetAngle
          : THREE.MathUtils.lerp(
              currentAngle,
              targetAngle,
              1 - Math.exp(-deltaSeconds * EXPLORE.follow),
            );
        orbit(currentAngle, eye, wantedAim);
        if (snap) aim.copy(wantedAim);
        else aim.lerp(wantedAim, 1 - Math.exp(-deltaSeconds * EXPLORE.aimFollow));
        camera.position.copy(eye);
        camera.lookAt(aim);
      };

      // ------------------------------------------------------- the pointer
      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      /*
       * The pointer is carried onto a plane through the doorway's axis,
       * turned to face the camera, so it lands on the stone from any side.
       */
      const doorPlane = new THREE.Plane();
      const doorAxis = new THREE.Vector3(openingX, 0, door.z);
      const viewAxis = uniforms.uViewAxis.value;
      const hit = new THREE.Vector3();
      let pointerInside = false;
      let presence = 0;
      let pointerSeen = false;
      const stoneContact = new THREE.Vector3();
      const pathPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.05);
      const pathHit = new THREE.Vector3();

      const onPointer = (event: PointerEvent) => {
        const rect = element.getBoundingClientRect();
        ndc.set(
          ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
          -((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1,
        );
        pointerInside = true;
        pointerSeen = true;
      };
      const onLeave = () => {
        pointerInside = false;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onPointer, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);

      // ---------------------------------------------------------- sequence
      let entering = false;
      let clock = 0;
      let hasCrossed = false;

      const cross = () => {
        if (hasCrossed) return;
        hasCrossed = true;
        crossed.current();
      };

      // ---------------------------------------------------------- the loop
      let frame = 0;
      let last = 0;
      let elapsed = 0;

      /** The journey's own clock: negative before entry and through the swing. */
      const journeyTime = () => (entering && !still ? clock - lead : -1);

      function draw(deltaSeconds: number) {
        // Where the mouse falls on the path's surface, while walking it.
        let onPath: Vector3 | null = null;
        if (entering && pointerInside && pointerSeen) {
          raycaster.setFromCamera(ndc, camera);
          if (raycaster.ray.intersectPlane(pathPlane, pathHit)) onPath = pathHit;
        }
        path?.update(journeyTime(), elapsed, lightFrom, camera.position, onPath);
        lights.update(deltaSeconds, elapsed);
        atmosphere.update(elapsed);
        atmosphere.setIllumination(lights.illumination());
        beaconList.length = 0;
        beaconList.push(...lights.beacons());
        if (path) beaconList.push(...path.beacons());
        floor.setBeacons(beaconList);
        floor.update(deltaSeconds, elapsed);
        // The water mirrors the doorway through the landscape's planar pass.
        floor.renderReflection(renderer, scene, camera, [floor.mesh, lights.group]);
        renderer.clear();
        renderer.render(scene, camera);
      }

      const smooth = (edge0: number, edge1: number, value: number) =>
        THREE.MathUtils.smoothstep(value, edge0, edge1);
      /*
       * Smootherstep, kept to 0..1. Unclamped, an input a hair under 1 comes
       * out a hair over it (1 + 1e-15), and a curve sampled past its end
       * throws inside three.js, which stops the frame loop for good.
       */
      const settle = (u: number) => {
        const c = Math.min(1, Math.max(0, u));
        return Math.min(1, Math.max(0, c * c * c * (c * (c * 6 - 15) + 10)));
      };

      function step(deltaSeconds: number) {
        const follow = 1 - Math.exp(-deltaSeconds * 9);

        // The pointer, carried onto the doorway's plane and followed smoothly.
        if (pointerSeen && !entering) {
          viewAxis.set(camera.position.x - doorAxis.x, 0, camera.position.z - doorAxis.z);
          if (viewAxis.lengthSq() > 1e-6) viewAxis.normalize();
          doorPlane.setFromNormalAndCoplanarPoint(viewAxis, doorAxis);
          raycaster.setFromCamera(ndc, camera);
          if (raycaster.ray.intersectPlane(doorPlane, hit)) {
            if (uniforms.uPoint.value.y < -50) uniforms.uPoint.value.copy(hit);
            uniforms.uPoint.value.lerp(hit, follow);
          }
        }
        let touchingStone = false;
        if (pointerInside && pointerSeen && stoneMesh && !entering && !still) {
          stoneMesh.updateWorldMatrix(true, false);
          raycaster.setFromCamera(ndc, camera);
          const contact = raycaster.intersectObject(stoneMesh, false)[0];
          if (contact) {
            stoneContact.copy(contact.point);
            stoneMesh.worldToLocal(stoneContact);
            const firstContact = shatter.uniforms.uStonePointer.value.y < -50;
            if (firstContact) shatter.uniforms.uStonePointer.value.copy(stoneContact);
            shatter.uniforms.uStonePointer.value.lerp(stoneContact, follow);
            touchingStone = true;
          }
        }
        shatter.uniforms.uStoneHover.value +=
          ((touchingStone ? 1 : 0) - shatter.uniforms.uStoneHover.value) * follow;
        const wanted = entering ? 1 : pointerInside && !still ? 1 : 0;
        presence += (wanted - presence) * (1 - Math.exp(-deltaSeconds * 4));
        uniforms.uPresence.value = presence;

        if (!entering) {
          explore(deltaSeconds);
          return;
        }
        clock += deltaSeconds;

        if (still) {
          // The cracks wake from where the visitor was, a short dark, the landing.
          uniforms.uEnergy.value = smooth(0, 0.22, clock) * (1 - smooth(0.4, 0.6, clock));
          uniforms.uSpread.value = 14 * (1 - Math.pow(1 - Math.min(1, clock / 0.9), 2.4));
          shade.style.opacity = smooth(
            STILL_SEQUENCE.darkFrom,
            STILL_SEQUENCE.darkFull,
            clock,
          ).toFixed(3);
          if (clock >= STILL_SEQUENCE.crossed) cross();
          return;
        }

        const t = clock - lead;
        /*
         * The click is answered at once: the cracks wake from where the
         * visitor was, through the whole arch, while the camera sets off.
         */
        // A flash while the arch is still whole in frame, gone before the camera is in it.
        uniforms.uEnergy.value = smooth(0, 0.16, clock) * (1 - smooth(0.5, 1.1, clock)) * 0.85;
        uniforms.uSpread.value = 14 * (1 - Math.pow(1 - Math.min(1, clock / 1.1), 2.4));
        passDim.value = t < 0 ? 0 : 0.85 * smooth(0.2, 0.8, t) * (1 - smooth(1.9, 2.4, t));
        if (t < 0) {
          // Round to the doorway's front, eased in and out, looking at it all the way.
          const along = settle(clock / lead);
          swingEyes.getPoint(swingEyes.getUtoTmapping(along, 0), eye);
          swingAims.getPoint(along, aim);
        } else if (t < JOURNEY.through) {
          /*
           * It comes to rest just past the doorway, eased out. It sets off
           * already moving, though, not eased in: from a standing start the
           * first half second after the click looked like nothing happened.
           */
          const u = t / JOURNEY.through;
          const along = Math.min(1, 0.72 * settle(u) + 0.28 * (1 - Math.pow(1 - u, 3)));
          lensAt(THREE.MathUtils.lerp(door.fov, journeyFov, settle(u)));
          const at = throughEyes.getUtoTmapping(along, 0);
          throughEyes.getPoint(at, eye);
          throughAims.getPoint(at, aim);
        } else if (t < JOURNEY.hold) {
          lensAt(journeyFov);
          throughEyes.getPoint(1, eye);
          throughAims.getPoint(1, aim);
        } else if (t < JOURNEY.show) {
          // Up, and back a touch, until the whole path is in frame.
          const along = settle((t - JOURNEY.hold) / (JOURNEY.show - JOURNEY.hold));
          const at = craneEyes.getUtoTmapping(along, 0);
          craneEyes.getPoint(at, eye);
          craneAims.getPoint(at, aim);
        } else {
          /*
           * Held on the lit path, then on down it. Eased in slowly enough that
           * the first moment is a hold on all four lamps; never eased out: it
           * is still moving as the gate dissolves.
           */
          const u = Math.min(1, (t - JOURNEY.show) / (JOURNEY.end - JOURNEY.show));
          const along = Math.min(1, u * u);
          const at = pushEyes.getUtoTmapping(along, 0);
          pushEyes.getPoint(at, eye);
          pushAims.getPoint(at, aim);
        }
        camera.position.copy(eye);
        camera.lookAt(aim);
        if (t >= JOURNEY.cross) cross();
      }

      const animate = (time: number) => {
        if (cancelled) return;
        const deltaSeconds = last === 0 ? 1 / 60 : Math.min(0.05, (time - last) / 1000);
        last = time;
        elapsed += deltaSeconds;
        step(deltaSeconds);
        draw(deltaSeconds);
        if (still && !entering) return;
        // Held until the landing has shown through.
        if (hasCrossed && clock > (still ? STILL_SEQUENCE.crossed + 0.3 : lead + JOURNEY.end))
          return;
        frame = window.requestAnimationFrame(animate);
      };

      enter.current = () => {
        if (entering) return;
        // Without the stone there is nothing to walk through: a short dark.
        if (!path) {
          shade.style.opacity = "1";
          window.setTimeout(cross, 220);
          return;
        }
        entering = true;
        clock = 0;
        // The cracks wake from where the visitor touched the stone, or its middle.
        const origin = uniforms.uSpreadOrigin.value;
        if (presence > 0.2 && uniforms.uPoint.value.y > -50) origin.copy(uniforms.uPoint.value);
        else origin.copy(doorCentre);
        if (still) {
          frame = window.requestAnimationFrame(animate);
          return;
        }

        narrow = 1 - THREE.MathUtils.smoothstep(camera.aspect, 0.55, 1);
        journeyFov = door.fov + 28 * narrow;
        if (narrow > 0) {
          // The horizon's air is sized to the lens: sized now for the wider one.
          const restFov = camera.fov;
          camera.fov = journeyFov;
          camera.updateProjectionMatrix();
          atmosphere.resize(camera);
          camera.fov = restFov;
          camera.updateProjectionMatrix();
        }

        const x = openingX;
        const z = door.z;
        const curve = path.curve;
        /** Toward the first lamp, sideways: the lean a narrow frame needs. */
        const lean = (path.lamps[0]!.x - x) * narrow;
        const length = curve.getLength();
        const on = (s: number) => curve.getPointAt(Math.min(1, s / length));

        /*
         * From behind or beside the doorway, the camera first swings round to
         * its front on the side it is already on, so it never cuts through
         * the stone; from the front it goes straight in.
         */
        const start = camera.position.clone();
        const startAim = aim.clone();
        lead = start.z - z < distance * 0.35 ? JOURNEY.swing : 0;
        if (lead > 0) {
          const side = Math.sign(start.x - x) || 1;
          const [w0, w1, w2, w3] = swingEyes.points as Vector3[];
          w0!.copy(start);
          w1!.set(
            x + side * distance * 1.05,
            door.eyeHeight + 0.2,
            z + Math.max(0, start.z - z) * 0.5,
          );
          w2!.set(x + side * distance * 0.7, door.eyeHeight + 0.1, z + distance * 0.7);
          w3!.set(x, door.eyeHeight, z + distance * 0.6);
          const facing = new THREE.Vector3(x, door.aimHeight, z - EXPLORE.aimBeyond);
          const [v0, v1, v2, v3] = swingAims.points as Vector3[];
          v0!.copy(startAim);
          v1!.copy(facing);
          v2!.copy(facing);
          v3!.copy(facing);
          swingEyes.updateArcLengths();
          start.copy(w3!);
          startAim.copy(facing);
        }

        // Through the middle of the doorway, to rest just past it.
        const [e0, e1, e2, e3] = throughEyes.points as Vector3[];
        e0!.copy(start);
        e1!.set(x, passHeight + 0.15, z + 3.2);
        e2!.set(x, passHeight - 0.02, z - 0.2);
        e3!.copy(on(0.9)).setY(1.02);
        const [a0, a1, a2, a3] = throughAims.points as Vector3[];
        a0!.copy(startAim);
        a1!.copy(on(4)).setY(1.4);
        a2!.copy(on(7)).setY(0.9);
        a3!.copy(on(8.5)).setY(0.55);
        // Held on the first lamp, where the light lands: the second, still dark, may sit on the edge.
        a3!.x += lean * 0.85;
        /*
         * Then up, to see the whole lit path at once: the four lamps
         * receding left and right, the horizon on the upper third, the
         * frame mostly path and water, where the story is.
         */
        const [c0, c1, c2, c3] = craneEyes.points as Vector3[];
        c0!.copy(e3!);
        c1!.copy(on(0.82)).setY(1.22);
        c2!.copy(on(0.7)).setY(1.48);
        c3!.copy(on(0.6 - 0.4 * narrow)).setY(1.6 + 0.7 * narrow);
        const [b0, b1, b2, b3] = craneAims.points as Vector3[];
        b0!.copy(a3!);
        b1!.copy(on(9)).setY(0.42);
        b2!.copy(on(9.3)).setY(0.26);
        // Centred between the first lamp and the second, the two widest apart.
        b3!.copy(on(9.5)).setY(0.2 - 0.2 * narrow);
        b3!.x += lean * 0.55;
        // Then on down the lit path, looking out to the lake's horizon.
        const [p0, p1, p2, p3] = pushEyes.points as Vector3[];
        p0!.copy(c3!);
        p1!.copy(on(2.6)).setY(1.48);
        p2!.copy(on(4.8)).setY(1.3);
        p3!.copy(on(7)).setY(1.15);
        const [q0, q1, q2, q3] = pushAims.points as Vector3[];
        q0!.copy(b3!);
        q1!.copy(on(13)).setY(0.3);
        q2!.copy(on(21)).setY(0.6);
        q3!.set(x, 0.9, z - 56);
        for (const item of [throughEyes, throughAims, craneEyes, craneAims, pushEyes, pushAims])
          item.updateArcLengths();

        /*
         * The light comes from behind where the camera comes to rest: it
         * overtakes the viewer from the lower left, right by the lens, and
         * goes on over the path.
         */
        const restEye = e3!.clone();
        const forward = a3!.clone().sub(restEye).normalize();
        const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
        const up = new THREE.Vector3().crossVectors(right, forward);
        lightFrom
          .copy(restEye)
          .addScaledVector(forward, 0.4)
          .addScaledVector(right, -0.24)
          .addScaledVector(up, -0.06);
        path.setApproach(
          restEye
            .addScaledVector(forward, -0.9)
            .addScaledVector(right, -0.55)
            .addScaledVector(up, -0.85),
        );
      };

      const resize = () => {
        const width = Math.max(element.clientWidth, 1);
        const height = Math.max(element.clientHeight, 1);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        layout(width, height);
        lights.resize(camera);
        atmosphere.resize(camera);
        if (!entering) explore(0);
        draw(0);
      };

      const observer = new ResizeObserver(resize);
      observer.observe(element);
      resize();

      const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      const onModel = ({ scene: model }: { scene: Object3D }) => {
        if (cancelled) return;
        const bounds = new THREE.Box3().setFromObject(model);
        const centre = bounds.getCenter(new THREE.Vector3());
        // Scaled uniformly and stood on its base; the group puts it in the water.
        model.scale.setScalar(scale);
        model.position.set(-centre.x * scale, -bounds.min.y * scale, -centre.z * scale);

        model.traverse((item) => {
          if (!(item instanceof THREE.Mesh)) return;
          const materials = Array.isArray(item.material) ? item.material : [item.material];
          materials.forEach((material) => {
            if (!(material instanceof THREE.MeshStandardMaterial)) return;
            material.metalness = 0.02;
            material.roughness = Math.max(0.9, material.roughness);
            // Wet and dark at the waterline, cut at the surface, as every rock is.
            applyWaterlineContact(material);
            energy.apply(material);
            shatter.apply(material);
            const chained = material.onBeforeCompile;
            material.onBeforeCompile = (shader, renderer) => {
              chained.call(material, shader, renderer);
              shader.uniforms.uPassDim = passDim;
              shader.fragmentShader = shader.fragmentShader
                .replace("#include <common>", "#include <common>\nuniform float uPassDim;")
                .replace(
                  "#include <dithering_fragment>",
                  `#include <dithering_fragment>
                   gl_FragColor.rgb *= mix(1.0 - uPassDim, 1.0, smoothstep(1.2, 5.5, length(vViewPosition)));`,
                );
            };
          });
          // Leaning stones leave the mesh's bounds; it is never culled.
          item.frustumCulled = false;
          stoneMesh = item;
        });

        doorway.add(model);
        loaded = model;
        let stone: InstanceType<typeof THREE.MeshStandardMaterial> | null = null;
        model.traverse((item) => {
          if (stone || !(item instanceof THREE.Mesh)) return;
          const material = Array.isArray(item.material) ? item.material[0] : item.material;
          if (material instanceof THREE.MeshStandardMaterial) stone = material;
        });
        path = createLanternPath({
          doorX: openingX,
          doorZ: door.z,
          stone,
          lightStart: JOURNEY.light,
        });
        scene.add(path.group);
        /*
         * Everything on the path stays hidden until entry, so its shaders would
         * compile on the click and stall the first seconds of the walk. They
         * are compiled now instead, in the background, with all of it shown
         * just for the call; the frame loop hides it again.
         */
        const hidden: Object3D[] = [];
        path.group.traverse((item) => {
          if (item.visible) return;
          hidden.push(item);
          item.visible = true;
        });
        void renderer.compileAsync(scene, camera).catch(() => undefined);
        hidden.forEach((item) => {
          item.visible = false;
        });
        element.dataset.doorwayReady = "";
        markDoorwayStanding();
        draw(0);
        if (!still) frame = window.requestAnimationFrame(animate);
      };
      void modelBytes
        .then((bytes) => loader.parseAsync(bytes, ""))
        .then(onModel)
        .catch(() => markDoorwayStanding());

      dispose = () => {
        observer.disconnect();
        window.cancelAnimationFrame(frame);
        gate?.removeEventListener("wheel", onWheel);
        gate?.removeEventListener("touchstart", onTouchStart);
        gate?.removeEventListener("touchmove", onTouchMove);
        gate?.removeEventListener("keydown", onKey);
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("pointerdown", onPointer);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        loaded?.traverse((item) => {
          if (!(item instanceof THREE.Mesh)) return;
          item.geometry.dispose();
          const materials = Array.isArray(item.material) ? item.material : [item.material];
          materials.forEach((material) => {
            if (material instanceof THREE.MeshStandardMaterial) {
              material.map?.dispose();
              material.normalMap?.dispose();
              material.roughnessMap?.dispose();
            }
            material.dispose();
          });
        });
        path?.dispose();
        atmosphere.destroy();
        lights.destroy();
        floor.destroy();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
    })();

    return () => {
      cancelled = true;
      download.abort();
      enter.current = () => crossed.current();
      dispose();
    };
    // The surface is a ref object: stable for the life of the gate.
  }, [surface]);

  return (
    <>
      <div className={styles.doorway} ref={host} aria-hidden="true" />
      <div className={styles.veil} ref={veil} aria-hidden="true" />
    </>
  );
}
