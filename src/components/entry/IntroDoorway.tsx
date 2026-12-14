"use client";

import { useEffect, useImperativeHandle, useRef, type Ref, type RefObject } from "react";
import type { Object3D } from "three";

import {
  markDoorwayStanding,
  readEntryDestination,
  setEntryProgress,
  setEntryScale,
} from "@/webgl/entryChannel";
import {
  environmentLightingConfig,
  introAtmosphereConfig,
  introDoorwayConfig as door,
  introLightConfig,
} from "@/webgl/sceneConfig";
import styles from "./SiteEntry.module.css";

export type IntroDoorwayHandle = Readonly<{ enter: () => void }>;
type Props = Readonly<{
  ref?: Ref<IntroDoorwayHandle>;
  surface: RefObject<HTMLElement | null>;
  onCrossed: () => void;
}>;

// Reference order: bridge and lanterns first, gate ahead, light gathers in
// its opening, destination is visible inside, then the camera crosses it.
const JOURNEY = {
  revealAfter: 1.85,
  gather: 1.3,
  approach: 4.4,
  through: 8.4,
  release: 9.2,
  end: 10.2,
} as const;
/*
 * The journey is directed in story seconds (JOURNEY, the lamp hops, the
 * portal). The visitor's clock runs faster than story time: 1.4× while the
 * light hops from lamp to lamp, which matches the reference's 0.6 s per lamp,
 * then 2.4× for the walk through the gate. First readable project in about
 * five seconds instead of eleven.
 */
const PACE = { lamps: 1.4, walk: 2.4, shiftFrom: 4.0, shiftTo: 5.2 } as const;
/* Frames slower than this still advance the journey in real time; a longer
 * gap (a hidden tab, the stall as the click wakes the sound and the scene) is
 * treated as this long, so no lamp is skipped. */
const LONGEST_STEP = 0.1;
const MODEL_HEIGHT = 0.98187;

export function IntroDoorway({ ref, surface, onCrossed }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const crossed = useRef(onCrossed);
  const enter = useRef<() => void>(() => crossed.current());
  useEffect(() => {
    crossed.current = onCrossed;
  }, [onCrossed]);
  useImperativeHandle(ref, () => ({ enter: () => enter.current() }), []);

  useEffect(() => {
    const element = host.current;
    const shade = veil.current;
    if (!element || !shade) return;
    let cancelled = false;
    let dispose = () => {};
    const download = new AbortController();
    const bytes = fetch(door.source, { signal: download.signal }).then((response) => {
      if (!response.ok) throw new Error(`doorway model: ${response.status}`);
      return response.arrayBuffer();
    });
    bytes.catch(() => markDoorwayStanding());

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
        { createLanternPath },
        { createEntryVortex },
      ] = await Promise.all([
        import("three"),
        import("three/addons/loaders/GLTFLoader.js"),
        import("three/addons/libs/meshopt_decoder.module.js"),
        import("@/webgl/modules/reflectiveFloor"),
        import("@/webgl/modules/horizonLights"),
        import("@/webgl/modules/horizonAtmosphere"),
        import("@/webgl/modules/rocks"),
        import("@/webgl/modules/crackEnergy"),
        import("@/webgl/modules/lanternPath"),
        import("@/webgl/modules/entryVortex"),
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
        markDoorwayStanding();
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.setClearColor(0, 0);
      renderer.autoClear = false;
      element.append(renderer.domElement);
      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(
        0x100b18,
        environmentLightingConfig.fogNear,
        environmentLightingConfig.fogFar,
      );
      const camera = new THREE.PerspectiveCamera(door.fov, 1, 0.05, 420);
      scene.add(new THREE.HemisphereLight(0x3a3a3a, 0x0a0a0c, 1.2));
      const key = new THREE.DirectionalLight(0xd5dad4, 2.2);
      key.position.set(-6, 7, 8);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xa3a3a0, 0.5);
      fill.position.set(7, 3, 6);
      scene.add(fill);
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
      const atmosphere = createHorizonAtmosphere(scene, camera, still, {
        ...introAtmosphereConfig,
        layers: introAtmosphereConfig.layers.map((layer) => ({
          ...layer,
          opacity: layer.opacity * 1.6,
        })),
      });
      const vortex = createEntryVortex(scene, window.innerWidth < 700);
      const energy = createCrackEnergy({ radius: 3.2 });
      const scale = door.height / MODEL_HEIGHT;
      const gateModel = new THREE.Group();
      scene.add(gateModel);
      let model: Object3D | null = null;
      let disposeLandscape = () => {};
      let path: ReturnType<typeof createLanternPath> | null = null;
      const terminal = new THREE.Vector3();
      const tangent = new THREE.Vector3();
      const eye = new THREE.Vector3();
      const aim = new THREE.Vector3();
      const lightFrom = new THREE.Vector3();
      const source = new THREE.Vector3();
      const openingCentre = new THREE.Vector3();
      const windowCentre = new THREE.Vector3();
      // The current illuminates real stone and leaves a reflection on the lake.
      const portalLight = new THREE.PointLight(0xc5c6ff, 0, 13, 1.5);
      scene.add(portalLight);
      const portalBeacon = {
        world: new THREE.Vector3(),
        intensity: 0,
        color: new THREE.Color(0xbab7ef),
      };
      let portalZ = 0;
      let receivingZ = 0;
      const corners = Array.from({ length: 15 }, () => new THREE.Vector3());
      const projectedCorners = corners.map(() => new THREE.Vector3());
      const floorY = door.opening.floor * scale - door.sink;
      const headY = door.opening.head * scale - door.sink;
      const halfWidth = 0.205 * scale;
      const backHalfWidth = halfWidth * 1.35;
      const shoulderY = floorY + (headY - floorY) * 0.66;
      const portalMaterial = new THREE.ShaderMaterial({
        uniforms: { uReveal: { value: 0 } },
        vertexShader:
          "varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
        fragmentShader: `
          uniform float uReveal; varying vec2 vUv;
          void main(){
            float x=vUv.x*2.0-1.0;
            float arch=(vUv.y-0.66)/0.34;
            if(vUv.y>0.66 && x*x+arch*arch>1.0) discard;
            gl_FragColor=vec4(0.0,0.0,0.0,uReveal);
          }
        `,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.ZeroFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        blendSrcAlpha: THREE.ZeroFactor,
        blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      });
      const portalPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(backHalfWidth * 2, headY - floorY),
        portalMaterial,
      );
      portalPlane.name = "opening-behind-the-stone";
      portalPlane.renderOrder = 10;
      portalPlane.visible = false;
      scene.add(portalPlane);
      let entering = false;
      let clock = 0;
      let elapsed = 0;
      let frame = 0;
      let last = 0;
      let released = false;
      const gate = surface.current;
      const inspection =
        process.env.NODE_ENV === "development"
          ? new URLSearchParams(window.location.search).get("entry-at")
          : null;
      const inspectionAt = inspection === null ? NaN : Number(inspection);
      const smooth = (a: number, b: number, value: number) =>
        THREE.MathUtils.smoothstep(value, a, b);
      const release = () => {
        if (!released) {
          released = true;
          crossed.current();
        }
      };
      const portalStart = () => 1.45;
      const pointOnPath = (distance: number, out: InstanceType<typeof THREE.Vector3>) => {
        if (!path) return;
        const length = path.curve.getLength();
        const u = THREE.MathUtils.clamp(distance / length, 0, 1);
        path.curve.getPointAt(u, out);
        if (distance < 0 || distance > length) {
          path.curve.getTangentAt(u, tangent);
          out.addScaledVector(tangent, distance < 0 ? distance : distance - length);
        }
      };
      // Continuous forward travel measured against the reference's
      // approach: the camera is still in front of the columns at 7.5s.
      const travelAt = (time: number, length: number) =>
        Math.min(length + 4, -1 + 2.1 * time + 0.017 * time * time * time);
      // A longer opening lens gives the distant threshold visual weight;
      // it opens gradually as the camera reaches the stonework.
      const lensAt = (time: number, narrow: boolean) =>
        narrow ? door.fov + 14 : THREE.MathUtils.lerp(34, door.fov, smooth(2.6, 6.0, time));
      const compose = (time: number) => {
        if (!path) return;
        const length = path.curve.getLength();
        const distance = travelAt(time, length);
        pointOnPath(distance, eye);
        eye.y = 1.35;
        // Keep the lens level along the bridge. Looking up at the centre of
        // the arch made the foreground path disappear as we approached it.
        aim.set(terminal.x, eye.y - 0.05, eye.z - 18);
        camera.position.copy(eye);
        camera.lookAt(aim);
        const destination = readEntryDestination();
        camera.fov = THREE.MathUtils.lerp(
          lensAt(time, camera.aspect < 0.7),
          destination?.fov ?? door.fov,
          smooth(7.3, JOURNEY.through, time),
        );
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
      };
      /*
       * The opening starts to show the destination at REVEAL_AT. A phone's
       * wider lens sees the whole gate from much further back, so at that
       * moment it would frame the destination in the stone while the camera
       * is still walking up the path. There the reveal waits until the gate
       * stands as tall on screen as it does on desktop at REVEAL_AT, so both
       * see the destination only as they reach the stones.
       */
      const REVEAL_AT = 4.2;
      const probe = new THREE.Vector3();
      let revealKey = "";
      let revealDelay = 0;
      const gateHeightAt = (time: number, narrow: boolean, length: number) => {
        pointOnPath(travelAt(time, length), probe);
        const depth = Math.max(0.01, probe.z - portalZ);
        return 1 / (depth * Math.tan((lensAt(time, narrow) * Math.PI) / 360));
      };
      const delayReveal = () => {
        if (!path) return 0;
        const narrow = camera.aspect < 0.7;
        const key = `${narrow}:${portalZ}`;
        if (key === revealKey) return revealDelay;
        revealKey = key;
        revealDelay = 0;
        if (!narrow) return revealDelay;
        const length = path.curve.getLength();
        const wanted = gateHeightAt(REVEAL_AT, false, length);
        for (let t = REVEAL_AT; t < JOURNEY.through; t += 0.01) {
          pointOnPath(travelAt(t, length), probe);
          // Never later than the moment the camera reaches the stones.
          if (gateHeightAt(t, true, length) >= wanted || probe.z < portalZ + 0.6) {
            revealDelay = t - REVEAL_AT;
            break;
          }
        }
        return revealDelay;
      };
      const updateOpening = (time: number) => {
        if (!path || still || !entering) return;
        // The reveal's own moments, later on a phone (delayReveal).
        const shown = time - delayReveal();
        if (gate?.hasAttribute("data-revealing")) {
          setEntryProgress(1);
          return;
        }
        const age = time - portalStart();
        const revealing = smooth(REVEAL_AT, REVEAL_AT + 1.2, shown);
        const passed = camera.position.z < portalZ - 0.2;
        const width = Math.max(1, element.clientWidth);
        const height = Math.max(1, element.clientHeight);
        setEntryProgress(smooth(3.85, 4.65, shown));
        portalMaterial.uniforms.uReveal!.value = revealing;
        portalPlane.visible = revealing > 0 && !passed;
        const glow = smooth(1.5, 3.1, time) * (1 - smooth(6.5, 8.2, time));
        portalLight.intensity = glow * (5 + Math.exp(-((shown - 4.05) ** 2) / 0.06) * 5);
        portalBeacon.intensity = glow * 0.6;
        vortex.set(
          Math.max(0, age),
          smooth(1.65, 2.8, time) * (1 - smooth(6.4, 7.5, time)),
          smooth(REVEAL_AT, 6.2, shown),
          time,
        );
        scene.visible = !passed;
        if (revealing > 0) {
          gate?.setAttribute("data-portal-active", "");
          gate?.setAttribute("data-approaching", "");
        }
        if (passed) {
          gate?.style.setProperty(
            "--entry-world-mask",
            "linear-gradient(transparent, transparent)",
          );
        } else if (revealing > 0) {
          // This mask affects only the CSS sky. The WebGL hole is a real
          // depth-tested plane behind the arch, so it cannot erase stone.
          for (let i = 0; i < corners.length; i++) {
            const point = projectedCorners[i]!.copy(corners[i]!).project(camera);
            point.set((point.x * 0.5 + 0.5) * width, (-point.y * 0.5 + 0.5) * height, 0);
          }
          const hole =
            projectedCorners
              .map((v, i) => `${i ? "L" : "M"}${v.x.toFixed(1)},${v.y.toFixed(1)}`)
              .join(" ") + " Z";
          const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'><path fill='white' fill-rule='evenodd' d='M0 0H${width}V${height}H0Z ${hole}'/><path fill='white' opacity='${1 - revealing}' d='${hole}'/></svg>`;
          gate?.style.setProperty(
            "--entry-world-mask",
            `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
          );
        }
        // A fixed destination eight metres beyond the back of the gate.
        // Its apparent scale comes from the camera, not the iris animation.
        source.set(terminal.x, openingCentre.y, receivingZ).project(camera);
        const cx = (source.x * 0.5 + 0.5) * width;
        const cy = (-source.y * 0.5 + 0.5) * height;
        source
          .set(
            terminal.x + (readEntryDestination()?.narrow ? 1.7 : 5.25),
            openingCentre.y,
            receivingZ,
          )
          .project(camera);
        const halfPixels = Math.abs((source.x * 0.5 + 0.5) * width - cx);
        const settle = passed ? smooth(8.4, 9.15, time) : 0;
        const physicalScale = THREE.MathUtils.clamp((halfPixels * 2) / width, 0.04, 1);
        const projectScale = THREE.MathUtils.lerp(physicalScale, 1, settle);
        const offsetX = (cx / width - 0.5) * (1 - settle);
        const offsetY = (cy / height - 0.47) * (1 - settle);
        const page = gate?.previousElementSibling;
        if (page instanceof HTMLElement) {
          page.style.setProperty("--entry-stack", String(1 - settle));
          page.style.setProperty("--entry-project-scale", String(projectScale));
          page.style.setProperty("--entry-project-x", `${offsetX * width}px`);
          page.style.setProperty("--entry-project-y", `${offsetY * height}px`);
        }
        setEntryScale(projectScale, offsetX, offsetY, 1 - settle);
        if (process.env.NODE_ENV === "development") {
          element.dataset.portalPhase = passed
            ? "passed"
            : revealing > 0
              ? "destination"
              : time >= 1.45
                ? "gather"
                : "waiting";
          element.dataset.gatePosition = `${terminal.x.toFixed(2)},${terminal.z.toFixed(2)}`;
          element.dataset.portalDepth = portalZ.toFixed(2);
          element.dataset.revealDelay = revealDelay.toFixed(2);
          element.dataset.cameraDepth = camera.position.z.toFixed(2);
        }
      };

      const draw = (delta: number) => {
        if (path) {
          const t = entering && !still ? clock : -1;
          // Real journey seconds: preserve the original hops at 1×,
          // instead of the previous accelerated 1.8× clock.
          path.update(t, elapsed, lightFrom, camera.position, null);
        }
        lights.update(delta, elapsed);
        atmosphere.update(elapsed);
        floor.update(delta, elapsed);
        const age = clock - portalStart();
        energy.uniforms.uEnergy.value = entering ? smooth(0, 0.8, age) * 0.45 : 0;
        energy.uniforms.uSpread.value = 20;
        energy.uniforms.uSpreadOrigin.value.copy(openingCentre);
        updateOpening(clock);
        const currentBeacons = vortex.beacons();
        if (path) {
          floor.setBeacons(
            [...currentBeacons, portalBeacon, ...lights.beacons(), ...path.beacons()].sort(
              (a, b) => b.intensity - a.intensity,
            ),
          );
        }
        const currentMist: [number, number, number][] = currentBeacons
          .filter((beacon) => beacon.intensity > 0.01)
          .map((beacon) => {
            source.copy(beacon.world).project(camera);
            return [source.x * 0.5 + 0.5, 0.12, beacon.intensity * 0.5];
          });
        atmosphere.setIllumination([...currentMist, ...lights.illumination()]);
        floor.renderReflection(renderer, scene, camera, [floor.mesh, lights.group, portalPlane]);
        renderer.clear();
        renderer.render(scene, camera);
      };
      const animate = (now: number) => {
        if (cancelled) return;
        const wall = last === 0 ? 1 / 60 : (now - last) / 1000;
        const delta = Math.min(0.05, wall);
        last = now;
        elapsed += delta;
        if (entering) {
          const step = Math.min(LONGEST_STEP, wall);
          const pace = THREE.MathUtils.lerp(
            PACE.lamps,
            PACE.walk,
            smooth(PACE.shiftFrom, PACE.shiftTo, clock),
          );
          clock += (still ? delta : step) * (still ? 1 : pace);
          if (!still && Number.isFinite(inspectionAt))
            clock = Math.min(JOURNEY.release - 0.01, Math.max(0, inspectionAt));
          if (still) {
            shade.style.opacity = String(smooth(0, 0.2, clock));
            if (clock > 0.3) release();
          } else {
            compose(clock);
            if (process.env.NODE_ENV === "development")
              element.dataset.journeyTime = clock.toFixed(2);
            if (clock >= JOURNEY.release) release();
          }
        }
        draw(delta);
        if (released && clock > (still ? 0.7 : JOURNEY.end)) return;
        if (still && !entering) return;
        frame = window.requestAnimationFrame(animate);
      };
      enter.current = () => {
        if (entering) return;
        if (!path) {
          release();
          return;
        }
        entering = true;
        // Every visit walks the whole way from the first lamp; a returning
        // visitor can skip at once instead (SiteEntry).
        clock = 0;
        const forward = aim.clone().sub(eye).normalize();
        const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
        lightFrom.copy(eye).addScaledVector(forward, 0.4).addScaledVector(right, -0.22);
        path.setApproach(eye.clone().addScaledVector(forward, -0.8).addScaledVector(right, -0.35));
        if (still) frame = window.requestAnimationFrame(animate);
      };
      const preventScroll = (event: Event) => event.preventDefault();
      gate?.addEventListener("wheel", preventScroll, { passive: false });
      gate?.addEventListener("touchmove", preventScroll, { passive: false });
      const resize = () => {
        const width = Math.max(1, element.clientWidth);
        const height = Math.max(1, element.clientHeight);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        compose(entering ? clock : 0);
        lights.resize(camera);
        atmosphere.resize(camera);
        draw(0);
      };
      const observer = new ResizeObserver(resize);
      observer.observe(element);
      resize();
      const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      const landscapeReady = loader
        .loadAsync("/assets/selected-work/mountains.glb")
        .then(({ scene: ridge }) => {
          const bounds = new THREE.Box3().setFromObject(ridge);
          const size = bounds.getSize(new THREE.Vector3());
          const centre = bounds.getCenter(new THREE.Vector3());
          const sx = 180 / size.x,
            sy = 9 / size.y,
            sz = 30 / size.z;
          ridge.scale.set(sx, sy, sz);
          ridge.position.set(-centre.x * sx, -bounds.min.y * sy - 0.8, -85 - centre.z * sz);
          ridge.traverse((item) => {
            if (!(item instanceof THREE.Mesh)) return;
            const originals = Array.isArray(item.material) ? item.material : [item.material];
            originals.forEach((material) => {
              if (material instanceof THREE.MeshStandardMaterial) {
                material.map?.dispose();
                material.normalMap?.dispose();
                material.roughnessMap?.dispose();
              }
              material.dispose();
            });
            item.material = new THREE.MeshStandardMaterial({
              color: 0x0c0a12,
              emissive: 0x08060d,
              emissiveIntensity: 0.55,
              roughness: 1,
              metalness: 0,
              fog: false,
            });
          });
          disposeLandscape = () =>
            ridge.traverse((item) => {
              if (!(item instanceof THREE.Mesh)) return;
              item.geometry.dispose();
              (item.material as InstanceType<typeof THREE.MeshStandardMaterial>).dispose();
            });
          if (cancelled) {
            disposeLandscape();
            return;
          }
          scene.add(ridge);
        })
        .catch(() => undefined);
      void bytes
        .then((data) => loader.parseAsync(data, ""))
        .then(async ({ scene: loaded }) => {
          await landscapeReady;
          if (cancelled) return;
          const bounds = new THREE.Box3().setFromObject(loaded);
          const centre = bounds.getCenter(new THREE.Vector3());
          loaded.scale.setScalar(scale);
          loaded.position.set(-centre.x * scale, -bounds.min.y * scale, -centre.z * scale);
          let stone: InstanceType<typeof THREE.MeshStandardMaterial> | null = null;
          loaded.traverse((item) => {
            if (!(item instanceof THREE.Mesh)) return;
            const materials = Array.isArray(item.material) ? item.material : [item.material];
            materials.forEach((material) => {
              if (!(material instanceof THREE.MeshStandardMaterial)) return;
              material.metalness = 0.02;
              material.roughness = Math.max(0.9, material.roughness);
              applyWaterlineContact(material);
              energy.apply(material);
              if (!stone) stone = material;
            });
          });
          model = loaded;
          gateModel.add(loaded);
          path = createLanternPath({
            doorX: door.opening.x * scale,
            doorZ: door.z,
            stone,
            lightStart: 0.1,
          });
          scene.add(path.group);
          terminal.copy(path.curve.getPointAt(1));
          // Move the supplied gate, rather than adding a second one. Its
          // measured opening now meets the end of the existing stone bridge.
          gateModel.position.set(terminal.x - door.opening.x * scale, -door.sink, terminal.z);
          openingCentre.set(terminal.x, (floorY + headY) * 0.5, terminal.z);
          portalLight.position.copy(openingCentre).add(new THREE.Vector3(0, 0.2, 0.7));
          portalBeacon.world.copy(openingCentre).setY(0.35);
          gateModel.updateWorldMatrix(true, true);
          const placedBounds = new THREE.Box3().setFromObject(gateModel);
          portalZ = placedBounds.min.z - 0.18;
          receivingZ = portalZ - 8;
          windowCentre.copy(openingCentre).setZ(portalZ);
          portalPlane.position.copy(windowCentre);
          vortex.group.position.copy(windowCentre).add(new THREE.Vector3(0, 0, -0.08));
          vortex.setThresholdDepth(terminal.z + 0.65 - vortex.group.position.z);
          // Project the current's spill onto the front of the rough stone;
          // the visible ribbons themselves remain behind the gate.
          vortex.setLightDepth(terminal.z + 1.5 - vortex.group.position.z);
          vortex.group.scale.set((halfWidth * 1.22) / 1.3, (headY - floorY) / (2 * 1.3 * 1.3), 1);
          corners[0]!.set(terminal.x - backHalfWidth, floorY, portalZ);
          corners[1]!.set(terminal.x - backHalfWidth, shoulderY, portalZ);
          for (let i = 0; i <= 11; i++) {
            const angle = Math.PI - (i / 11) * Math.PI;
            corners[i + 2]!.set(
              terminal.x + Math.cos(angle) * backHalfWidth,
              shoulderY + Math.sin(angle) * (headY - shoulderY),
              portalZ,
            );
          }
          corners[14]!.set(terminal.x + backHalfWidth, floorY, portalZ);
          resize();
          const hidden: Object3D[] = [];
          path.group.traverse((item) => {
            if (!item.visible) {
              hidden.push(item);
              item.visible = true;
            }
          });
          if (!vortex.group.visible) {
            hidden.push(vortex.group);
            vortex.group.visible = true;
          }
          void renderer.compileAsync(scene, camera).catch(() => undefined);
          hidden.forEach((item) => {
            item.visible = false;
          });
          element.dataset.doorwayReady = "";
          markDoorwayStanding();
          if (!still) frame = window.requestAnimationFrame(animate);
        })
        .catch(() => markDoorwayStanding());
      dispose = () => {
        setEntryScale(1);
        observer.disconnect();
        window.cancelAnimationFrame(frame);
        gate?.removeEventListener("wheel", preventScroll);
        gate?.removeEventListener("touchmove", preventScroll);
        model?.traverse((item) => {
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
        disposeLandscape();
        path?.dispose();
        vortex.dispose();
        atmosphere.destroy();
        lights.destroy();
        floor.destroy();
        portalMaterial.dispose();
        portalPlane.geometry.dispose();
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
  }, [surface]);
  return (
    <>
      <div className={styles.doorway} ref={host} aria-hidden="true" />
      <div className={styles.veil} ref={veil} aria-hidden="true" />
    </>
  );
}
