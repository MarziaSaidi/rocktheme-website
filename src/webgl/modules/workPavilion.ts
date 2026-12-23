import {
  Box3,
  Color,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CylinderGeometry,
  DataTexture,
  EquirectangularReflectionMapping,
  FloatType,
  LinearFilter,
  PCFSoftShadowMap,
  Quaternion,
  PMREMGenerator,
  RGBAFormat,
  SpotLight,
  WebGLRenderer,
  Group,
  ExtrudeGeometry,
  Path,
  Shape,
  Material,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  VideoTexture,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import type { CameraPose } from "../core/cameraJourney";
import {
  readPavilionExhibit,
  readPavilionFlight,
  readPavilionHover,
  subscribePavilionExhibit,
  type PavilionExhibit,
  type PavilionFlight,
} from "../pavilionChannel";

type Variant = "desktop" | "mobile";
type Placement = { pose: CameraPose; aspect: number; narrow: boolean };

/** The approved Blender pavilion, uniformly fitted to the viewport. The separate
 * hanging screen always keeps the original film's aspect ratio. */
export function createWorkPavilion(
  scene: Scene,
  reducedMotion: boolean,
  invalidate: () => void,
  renderer: WebGLRenderer,
) {
  const root = new Group();
  root.name = "work-pavilion";
  root.visible = false;
  scene.add(root);
  const html = document.documentElement;
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let destroyed = false;
  let station: number | null = null;
  let placement: Placement | null = null;
  let model: Group | null = null;
  let modelVariant: Variant | null = null;
  let requestedVariant: Variant | null = null;
  let modelRequest = 0;
  let modelBounds = new Box3();
  let shownSlug: string | null = null;
  let mediaRequest = 0;
  let age = 1;
  let activeTexture: Texture | null = null;
  let oldTexture: Texture | null = null;
  let activeVideo: HTMLVideoElement | null = null;
  let activeAspect = 16 / 9;
  let screenReady = false;
  let lightScale = 1;

  const empty = new Texture();
  const uniforms = {
    uOld: { value: empty },
    uNext: { value: empty },
    uOldVideo: { value: false },
    uNextVideo: { value: false },
    uOldAspect: { value: 16 / 9 },
    uNextAspect: { value: 16 / 9 },
    uScreenAspect: { value: 16 / 9 },
    uProgress: { value: 1 },
    uPicture: { value: empty },
    uPictureMix: { value: 0 },
    uPictureShare: { value: new Vector2(1, 1) },
  };
  const display = new ShaderMaterial({
    uniforms,
    toneMapped: false,
    vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      uniform sampler2D uOld; uniform sampler2D uNext;
      uniform bool uOldVideo; uniform bool uNextVideo;
      uniform float uOldAspect; uniform float uNextAspect;
      uniform float uScreenAspect; uniform float uProgress;
      uniform sampler2D uPicture; uniform float uPictureMix; uniform vec2 uPictureShare;
      varying vec2 vUv;
      vec4 contained(sampler2D film, float aspect, bool video) {
        vec2 ratio = uScreenAspect > aspect ? vec2(uScreenAspect/aspect,1.) : vec2(1.,aspect/uScreenAspect);
        vec2 uv=(vUv-.5)*ratio+.5;
        if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.)))) return vec4(.012,.009,.018,1.);
        vec4 colour=texture2D(film,uv);
        if(video) colour=sRGBTransferEOTF(colour);
        return colour;
      }
      void main(){
        float edge=uProgress*1.16-.08;
        float reveal=1.-smoothstep(edge-.025,edge+.025,vUv.x);
        vec3 a=contained(uOld,uOldAspect,uOldVideo).rgb;
        vec3 b=contained(uNext,uNextAspect,uNextVideo).rgb;
        float signal=exp(-abs(vUv.x-edge)*190.)*sin(uProgress*3.14159265);
        vec3 colour=mix(a,b,reveal)+vec3(.82,.77,1.)*signal*1.3;
        // The case study's opening frame; past its edge the picture's own ground carries on.
        if(uPictureMix>0.) colour=mix(colour,texture2D(uPicture,(vUv-.5)/uPictureShare+.5).rgb,uPictureMix);
        gl_FragColor=vec4(colour,1.);
        #include <colorspace_fragment>
      }`,
  });
  const screenGeometry = new PlaneGeometry(1, 1);
  const screen = new Mesh(screenGeometry, display);
  const panel = new Group();
  panel.add(screen);
  // Everything that hangs turns about the roof beam. The inner group undoes the
  // pivot's offset, so the panel and chains keep the pavilion's own coordinates.
  const swing = new Group();
  const hung = new Group();
  swing.add(hung);
  root.add(swing);
  hung.add(panel);
  // Reflection lighting is local to the metal: dark lake below, night sky and
  // a broad moon highlight above. Stone keeps its existing albedo and lighting.
  const skyWidth = 128,
    skyHeight = 64;
  const skyPixels = new Float32Array(skyWidth * skyHeight * 4);
  for (let y = 0; y < skyHeight; y++)
    for (let x = 0; x < skyWidth; x++) {
      const latitude = (0.5 - y / skyHeight) * Math.PI;
      const longitude = (x / skyWidth - 0.5) * Math.PI * 2;
      const up = Math.sin(latitude);
      const horizon = Math.exp(-Math.pow(up / 0.16, 2));
      const moon = Math.exp(
        -Math.pow((longitude - 1.0) / 0.16, 2) - Math.pow((latitude - 0.55) / 0.12, 2),
      );
      const sky = Math.max(0, up) * 0.09;
      const index = (y * skyWidth + x) * 4;
      skyPixels.set(
        [
          0.012 + sky * 0.85 + horizon * 0.09 + moon * 4,
          0.01 + sky * 0.8 + horizon * 0.075 + moon * 3.8,
          0.019 + sky + horizon * 0.12 + moon * 4.2,
          1,
        ],
        index,
      );
    }
  const skyTexture = new DataTexture(skyPixels, skyWidth, skyHeight, RGBAFormat, FloatType);
  skyTexture.mapping = EquirectangularReflectionMapping;
  skyTexture.needsUpdate = true;
  const pmrem = new PMREMGenerator(renderer);
  const metalReflection = pmrem.fromEquirectangular(skyTexture);
  pmrem.dispose();
  skyTexture.dispose();
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const frameMaterial = new MeshStandardMaterial({
    color: 0x725126,
    roughness: 0.48,
    metalness: 0.95,
    envMap: metalReflection.texture,
    envMapIntensity: 0.8,
    fog: false,
  });
  const edgeMaterial = new MeshStandardMaterial({
    color: 0xc9a35b,
    roughness: 0.3,
    metalness: 0.98,
    envMap: metalReflection.texture,
    envMapIntensity: 0.8,
    fog: false,
  });
  const frameGeometry = new BoxGeometry(1, 1, 1);
  const frame = new Mesh(frameGeometry, frameMaterial);
  frame.position.z = -0.115;
  panel.add(frame);
  const surround = new Mesh(new BufferGeometry(), edgeMaterial);
  panel.add(surround);
  let framedWidth = 0,
    framedHeight = 0;
  const linkGeometry = new TubeGeometry(
    new CatmullRomCurve3(
      Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * Math.PI * 2;
        return new Vector3(Math.cos(angle) * 0.055, Math.sin(angle) * 0.12, 0);
      }),
      true,
    ),
    32,
    0.013,
    8,
    true,
  );
  const eyeGeometry = new TorusGeometry(0.085, 0.02, 8, 16);
  const hookGeometry = new TubeGeometry(
    new CatmullRomCurve3([
      new Vector3(-0.045, 0.04, 0),
      new Vector3(-0.085, -0.025, 0),
      new Vector3(0, -0.09, 0),
      new Vector3(0.065, -0.025, 0),
      new Vector3(0, 0.09, 0),
      new Vector3(-0.055, 0.19, 0),
      new Vector3(0.015, 0.25, 0),
      new Vector3(0.065, 0.19, 0),
    ]),
    24,
    0.018,
    7,
    false,
  );
  const stemGeometry = new CylinderGeometry(0.022, 0.022, 1, 10);
  const boltGeometry = new CylinderGeometry(0.036, 0.036, 0.025, 6);
  const suspensions = [-1, 1].map(() => {
    const eye = new Mesh(eyeGeometry, edgeMaterial);
    eye.rotation.y = Math.PI / 2;
    panel.add(eye);
    const eyeStem = new Mesh(stemGeometry, edgeMaterial);
    panel.add(eyeStem);
    const hanger = new Group();
    hung.add(hanger);
    const hook = new Mesh(hookGeometry, edgeMaterial);
    hook.position.y = 0.09;
    hanger.add(hook);
    const links = Array.from({ length: 64 }, (_, i) => {
      const link = new Mesh(linkGeometry, edgeMaterial);
      link.rotation.y = i % 2 ? 0 : Math.PI / 2;
      hanger.add(link);
      return link;
    });
    const mount = new Mesh(frameGeometry, frameMaterial);
    hanger.add(mount);
    const anchor = new Mesh(eyeGeometry, edgeMaterial);
    hanger.add(anchor);
    const stud = new Mesh(stemGeometry, edgeMaterial);
    hanger.add(stud);
    const bolts = [-1, 1].map(() => {
      const bolt = new Mesh(boltGeometry, edgeMaterial);
      hanger.add(bolt);
      return bolt;
    });
    return { eye, eyeStem, hanger, links, mount, anchor, stud, bolts };
  });
  const wash = new SpotLight(0xe6e1f2, 0, 32, Math.PI / 3, 0.75, 2);
  wash.target.position.set(0, 4, 0);
  root.add(wash.target);
  wash.castShadow = true;
  wash.shadow.mapSize.set(1024, 1024);
  wash.shadow.bias = -0.00015;
  wash.shadow.autoUpdate = false;
  wash.position.set(-3, 10, 9);
  root.add(wash);
  const fill = new PointLight(0xd8d0ee, 0, 22, 2);
  fill.position.set(4, 6, 7);
  root.add(fill);
  // A confined reflected highlight balances the darker right roof attachment.
  const attachmentLight = new PointLight(0xe6e1f2, 0, 1.5, 2);
  root.add(attachmentLight);
  // The film lights the stone around it, in whatever colour it is showing.
  const glow = new PointLight(0xffffff, 0, 14, 2);
  root.add(glow);
  const glowColour = new Color(0, 0, 0);
  const glowTarget = new Color(0, 0, 0);
  const sampler = document.createElement("canvas");
  sampler.width = 16;
  sampler.height = 9;
  const samplerContext = sampler.getContext("2d", { willReadFrequently: true });
  let sampleWait = 0;
  let warmth = 0;
  /** The film's light: its pixels weighted by brightness, so a dark ground does not grey it. */
  function sampleGlow(source: CanvasImageSource) {
    if (!samplerContext) return;
    samplerContext.drawImage(source, 0, 0, sampler.width, sampler.height);
    const { data } = samplerContext.getImageData(0, 0, sampler.width, sampler.height);
    let r = 0,
      g = 0,
      b = 0;
    for (let i = 0; i < data.length; i += 4) {
      r += (data[i]! / 255) ** 2.2;
      g += (data[i + 1]! / 255) ** 2.2;
      b += (data[i + 2]! / 255) ** 2.2;
    }
    const n = data.length / 4;
    const peak = Math.max(r, g, b) / n;
    // A floor keeps a near-black film from switching the light off; the root evens out a white one.
    const level = peak > 0 ? (0.12 + Math.sqrt(peak)) / peak / n : 0;
    glowTarget.setRGB(r * level, g * level, b * level);
  }
  // Swing (toward the visitor) and turn, as damped springs: offset and speed.
  const sway = { tilt: 0, tiltSpeed: 0, turn: 0, turnSpeed: 0 };

  // The flight into the screen (see src/motion/caseFlight.ts).
  let flying: {
    request: PavilionFlight;
    time: number;
    picture: HTMLCanvasElement | null;
    texture: CanvasTexture | null;
    pictureAt: number;
    ended: boolean;
  } | null = null;
  const flightEnd = new PerspectiveCamera();
  const flightTint = new Color();
  const flightCentre = new Vector3();
  const flightNormal = new Vector3();
  const restPosition = new Vector3();
  const restTurn = new Quaternion();
  const FLIGHT_SECONDS = 1.6;
  const easeFlight = (t: number) => {
    const x = Math.min(1, Math.max(0, t));
    return x * x * x * (x * (x * 6 - 15) + 10);
  };
  function updateFlight(dt: number) {
    const request = readPavilionFlight();
    if (!request) {
      if (flying) {
        flying.texture?.dispose();
        uniforms.uPicture.value = empty;
        uniforms.uPictureMix.value = 0;
        flying = null;
      }
      return;
    }
    if (flying?.request !== request) {
      const started = {
        request,
        time: 0,
        picture: null,
        texture: null,
        pictureAt: 0,
        ended: false,
      } as NonNullable<typeof flying>;
      flying = started;
      flightTint.set(request.tint);
      // As bright as any film's light, whatever shade the study uses.
      flightTint.multiplyScalar(1 / Math.max(flightTint.r, flightTint.g, flightTint.b, 0.01));
      void request.picture.then((picture) => {
        if (flying !== started || destroyed) return;
        const texture = new CanvasTexture(picture);
        texture.colorSpace = SRGBColorSpace;
        texture.generateMipmaps = false;
        texture.minFilter = LinearFilter;
        started.picture = picture;
        started.texture = texture;
        uniforms.uPicture.value = texture;
      });
    }
    const step = Math.min(dt, 1 / 24);
    // Without its picture yet, the camera waits short of the screen.
    const limit = flying.picture ? FLIGHT_SECONDS : FLIGHT_SECONDS * 0.6;
    // Ended only after the last pose has been drawn, so the held picture replaces an identical one.
    if (flying.time >= FLIGHT_SECONDS && !flying.ended && flying.pictureAt >= 1) {
      flying.ended = true;
      flying.request.onEnd(flying.picture);
    }
    flying.time = Math.min(limit, flying.time + step);
    if (flying.texture && flying.time > FLIGHT_SECONDS * 0.42)
      flying.pictureAt = Math.min(1, flying.pictureAt + step / 0.5);
    uniforms.uPictureMix.value = easeFlight(flying.pictureAt);
  }

  const sweep = new PointLight(0xded6ff, 0, 16, 2);
  root.add(sweep);

  function disposeModel(group: Group) {
    const geometries = new Set<BufferGeometry>(),
      materials = new Set<Material>(),
      textures = new Set<Texture>();
    group.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      geometries.add(object.geometry);
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        materials.add(material);
        for (const value of Object.values(material))
          if (value instanceof Texture) textures.add(value);
      }
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  }
  function ready() {
    if (station !== null && model && screenReady) html.dataset.pavilionReady = "";
    else delete html.dataset.pavilionReady;
  }
  const portrait = () => placement !== null && placement.aspect < 1;
  function wantedVariant(): Variant {
    return portrait() ? "mobile" : "desktop";
  }
  function ensureModel() {
    if (!placement || station === null) return;
    const wanted = wantedVariant();
    if (modelVariant === wanted) {
      // A quick portrait→landscape→portrait turn can outlive a download.
      // Retain the correct model and invalidate the now-unwanted response.
      if (requestedVariant && requestedVariant !== wanted) {
        modelRequest++;
        requestedVariant = null;
      }
      return;
    }
    if (requestedVariant === wanted) return;
    requestedVariant = wanted;
    const request = ++modelRequest;
    loader.load(
      `/assets/pavilions/pavilion-${wanted}.glb`,
      (gltf) => {
        if (destroyed || request !== modelRequest) {
          disposeModel(gltf.scene);
          return;
        }
        const previous = model;
        model = gltf.scene;
        modelVariant = wanted;
        requestedVariant = null;
        model.traverse((object) => {
          if (!(object instanceof Mesh)) return;
          object.castShadow = true;
          object.receiveShadow = true;
          for (const material of Array.isArray(object.material)
            ? object.material
            : [object.material]) {
            if (material instanceof MeshStandardMaterial) material.fog = false;
          }
        });
        root.add(model);
        model.updateMatrixWorld(true);
        // Bounds belong to the model's local space, before the pavilion is fitted.
        const oldScale = root.scale.clone(),
          oldPosition = root.position.clone(),
          oldRotation = root.rotation.clone();
        root.scale.setScalar(1);
        root.position.set(0, 0, 0);
        root.rotation.set(0, 0, 0);
        root.updateMatrixWorld(true);
        modelBounds = new Box3().setFromObject(model);
        // A rear-only base extension must not resize or move the pavilion.
        const fitBounds = model.userData.pavilionFitBounds as
          { min: [number, number, number]; max: [number, number, number] } | undefined;
        if (fitBounds)
          modelBounds.set(new Vector3(...fitBounds.min), new Vector3(...fitBounds.max));
        root.scale.copy(oldScale);
        root.position.copy(oldPosition);
        root.rotation.copy(oldRotation);
        if (previous) {
          root.remove(previous);
          disposeModel(previous);
        }
        delete html.dataset.pavilionLoadFailed;
        html.dataset.pavilionVariant = wanted;
        layout();
        ready();
        invalidate();
      },
      undefined,
      () => {
        if (request !== modelRequest || destroyed) return;
        requestedVariant = null;
        html.dataset.pavilionLoadFailed = wanted;
        ready();
        invalidate();
      },
    );
  }
  function layoutPanel() {
    const maxWidth = modelVariant === "mobile" ? 5.4 : 9.8;
    const height = Math.min(maxWidth / activeAspect, 6.8),
      width = height * activeAspect;
    screen.scale.set(width, height, 1);
    frame.scale.set(width + 0.24, height + 0.24, 0.2);
    // A continuous beveled metal surround, with the film inset behind its lip.
    if (width !== framedWidth || height !== framedHeight) {
      const halfW = width / 2,
        halfH = height / 2,
        border = 0.075;
      const outline = new Shape();
      outline.moveTo(-halfW - border, -halfH - border);
      outline.lineTo(halfW + border, -halfH - border);
      outline.lineTo(halfW + border, halfH + border);
      outline.lineTo(-halfW - border, halfH + border);
      outline.closePath();
      const opening = new Path();
      opening.moveTo(-halfW - 0.008, -halfH - 0.008);
      opening.lineTo(-halfW - 0.008, halfH + 0.008);
      opening.lineTo(halfW + 0.008, halfH + 0.008);
      opening.lineTo(halfW + 0.008, -halfH - 0.008);
      opening.closePath();
      outline.holes.push(opening);
      surround.geometry.dispose();
      surround.geometry = new ExtrudeGeometry(outline, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 3,
        steps: 1,
      });
      surround.position.z = -0.065;
      framedWidth = width;
      framedHeight = height;
    }
    uniforms.uScreenAspect.value = activeAspect;
    panel.position.set(0, 4.85, modelVariant === "mobile" ? 2.17 : 2.97);
    // Gravity keeps the frame vertical; native film dimensions are unchanged.
    // Its centre of mass and suspension eyes share the same depth.
    panel.rotation.x = 0;
    swing.position.set(0, 8.735, panel.position.z);
    hung.position.copy(swing.position).negate();
    suspensions.forEach(({ eye, eyeStem, hanger, links, mount, anchor, stud, bolts }, i) => {
      eye.position.set((i === 0 ? -1 : 1) * width * 0.4, height / 2 + 0.14, -0.055);
      eyeStem.position.set(eye.position.x, height / 2 + 0.045, eye.position.z);
      eyeStem.scale.y = 0.07;
      const foot = eye.position.clone().add(panel.position);
      const length = 8.735 - foot.y;
      if (i === 1) attachmentLight.position.set(foot.x + 0.2, 8.58, foot.z + 0.8);
      hanger.position.copy(foot);
      hanger.quaternion.identity();
      // Unchanging link dimensions and pitch. A threaded upper stud takes up
      // the remaining length rather than stretching the chain to the roof.
      const pitch = 0.214,
        chainStart = 0.43;
      const count = Math.max(2, Math.floor((length - 0.36 - chainStart) / pitch) + 1);
      links.forEach((link, j) => {
        link.visible = j < count;
        if (link.visible) link.position.y = chainStart + j * pitch;
      });
      const lastLink = chainStart + (count - 1) * pitch;
      anchor.position.set(0, lastLink + 0.18, 0);
      anchor.rotation.y = count % 2 ? 0 : Math.PI / 2;
      const studBottom = anchor.position.y + 0.065,
        studTop = length - 0.025;
      stud.position.set(0, (studBottom + studTop) / 2, 0);
      stud.scale.y = Math.max(0.04, studTop - studBottom);
      // The plate reaches back beneath the real front lintel, with two bolts
      // inside the stone footprint and the vertical load at its forward end.
      const beamDepth = modelVariant === "mobile" ? 1.53 : 2.33;
      const reach = foot.z - beamDepth;
      mount.position.set(0, length - 0.035, -reach / 2);
      mount.scale.set(0.28, 0.07, Math.abs(reach) + 0.28);
      bolts.forEach((bolt, j) => bolt.position.set((j ? 1 : -1) * 0.085, length - 0.083, -reach));
    });
    root.traverse((object) => {
      if (object instanceof Mesh && object !== screen) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    wash.shadow.needsUpdate = true;
  }

  function layout() {
    if (!placement || !model) return;
    const { pose, aspect, narrow } = placement;
    const isPortrait = portrait(),
      landscape = narrow && !isPortrait && window.innerHeight <= 450;
    const stacked = isPortrait || (narrow && !landscape);
    const phone = Math.min(window.innerWidth, window.innerHeight) < 600;
    const camera = new PerspectiveCamera(pose.fov, aspect, 0.1, 420);
    camera.position.copy(pose.eye);
    camera.lookAt(pose.target);
    camera.updateMatrixWorld();
    const baseY = stacked ? (phone ? 0.66 : 0.64) : landscape ? 0.95 : 0.91;
    const x = landscape ? -0.3 : stacked ? 0 : -0.14;
    const ray = new Vector3(x, 1 - baseY * 2, 0.5).unproject(camera).sub(pose.eye).normalize();
    // A desktop stands a little nearer, so the roof clears the index at the top left.
    const distance = Math.max(stacked ? 8 : 6.8, -pose.eye.y / Math.min(-0.015, ray.y));
    root.position.copy(pose.eye).addScaledVector(ray, distance);
    root.position.y = 0.01;
    // Face the actual eye from the off-centre exhibit position, so one side's
    // rear pier is not hidden behind its front pier by an unintended yaw.
    const toEye = new Vector3().subVectors(pose.eye, root.position);
    root.rotation.y = Math.atan2(toEye.x, toEye.z);
    const depth = new Vector3()
      .subVectors(root.position, pose.eye)
      .dot(camera.getWorldDirection(new Vector3()));
    const fieldHeight = 2 * depth * Math.tan((pose.fov * Math.PI) / 360);
    const size = modelBounds.getSize(new Vector3());
    const maxWidth = landscape
      ? aspect * 0.7
      : isPortrait
        ? aspect * (phone ? 1.2 : 1)
        : aspect * 0.72;
    // On a desktop the roof stays under the index, whose rows end about 160px down.
    const maxHeight = landscape
      ? 1.1
      : stacked
        ? phone
          ? 0.62
          : 0.6
        : Math.min(0.78, baseY - 170 / window.innerHeight);
    let scale = fieldHeight * Math.min(maxWidth / size.x, maxHeight / size.y);
    root.scale.setScalar(scale);
    root.updateMatrixWorld(true);
    // Account for near piers/ivy in perspective, rather than letting the roof
    // or steps exceed the viewport on a short phone or tablet.
    const corners = [];
    for (const bx of [modelBounds.min.x, modelBounds.max.x])
      for (const by of [modelBounds.min.y, modelBounds.max.y])
        for (const bz of [modelBounds.min.z, modelBounds.max.z])
          corners.push(new Vector3(bx, by, bz).applyMatrix4(root.matrixWorld).project(camera));
    const projectedWidth =
      (Math.max(...corners.map((p) => p.x)) - Math.min(...corners.map((p) => p.x))) / 2;
    const projectedHeight =
      (Math.max(...corners.map((p) => p.y)) - Math.min(...corners.map((p) => p.y))) / 2;
    scale *= Math.min(1, maxWidth / aspect / projectedWidth, maxHeight / projectedHeight);
    root.scale.setScalar(scale);
    root.updateMatrixWorld(true);
    lightScale = scale * scale;
    wash.intensity = 130 * lightScale;
    wash.distance = 32 * scale;
    wash.shadow.camera.near = Math.max(0.005, 0.08 * scale);
    wash.shadow.camera.far = 32 * scale;
    wash.shadow.normalBias = 0.018 * scale;
    const shadowSize = phone ? 512 : 1024;
    if (wash.shadow.mapSize.x !== shadowSize) {
      wash.shadow.map?.dispose();
      wash.shadow.map = null;
      wash.shadow.mapSize.set(shadowSize, shadowSize);
    }
    wash.shadow.needsUpdate = true;
    fill.intensity = 28 * lightScale;
    attachmentLight.intensity = 4 * lightScale;
    attachmentLight.distance = 1.5 * scale;
    fill.distance = 22 * scale;
    sweep.distance = 16 * scale;
    glow.distance = 14 * scale;
    layoutPanel();
    // The page's copy of the screen's place is the screen at rest.
    swing.rotation.x = 0;
    panel.rotation.y = 0;
    root.updateMatrixWorld(true);
    const a = new Vector3(-0.5, 0.5, 0).applyMatrix4(screen.matrixWorld).project(camera);
    const b = new Vector3(0.5, -0.5, 0).applyMatrix4(screen.matrixWorld).project(camera);
    const width = (b.x - a.x) / 2,
      height = (a.y - b.y) / 2;
    html.style.setProperty("--pavilion-screen-left", `${(a.x + 1) * 50}vw`);
    html.style.setProperty("--pavilion-screen-top", `${(1 - a.y) * 50}svh`);
    html.style.setProperty("--pavilion-screen-width", `${width * 100}vw`);
    html.style.setProperty("--pavilion-screen-height", `${height * 100}svh`);
    html.dataset.pavilionPreviewAspect = ((width * aspect) / height).toFixed(6);
    html.dataset.pavilionModelScale = root.scale
      .toArray()
      .map((n) => n.toFixed(6))
      .join(",");
  }
  function releaseVideo() {
    activeVideo?.pause();
    if (activeVideo) {
      activeVideo.removeAttribute("src");
      activeVideo.load();
    }
    activeVideo = null;
  }
  function loadExhibit(exhibit: PavilionExhibit) {
    shownSlug = exhibit.slug;
    const request = ++mediaRequest;
    new TextureLoader().load(
      exhibit.poster,
      (texture) => {
        if (destroyed || request !== mediaRequest) {
          texture.dispose();
          return;
        }
        texture.colorSpace = SRGBColorSpace;
        oldTexture?.dispose();
        oldTexture = activeTexture;
        const outgoingAspect = activeAspect;
        if (activeVideo && activeVideo.readyState >= 2) {
          const still = document.createElement("canvas");
          still.width = 640;
          still.height = Math.round(640 / outgoingAspect);
          const draw = still.getContext("2d");
          if (draw) {
            draw.drawImage(activeVideo, 0, 0, still.width, still.height);
            oldTexture = new CanvasTexture(still);
            oldTexture.colorSpace = SRGBColorSpace;
            activeTexture?.dispose();
          }
        }
        releaseVideo();
        activeTexture = texture;
        activeAspect = exhibit.aspect || texture.image.width / texture.image.height || 16 / 9;
        uniforms.uOld.value = oldTexture ?? texture;
        uniforms.uNext.value = texture;
        uniforms.uOldAspect.value = oldTexture ? outgoingAspect : activeAspect;
        uniforms.uNextAspect.value = activeAspect;
        uniforms.uOldVideo.value = oldTexture instanceof VideoTexture;
        uniforms.uNextVideo.value = false;
        age = oldTexture && !reducedMotion ? 0 : 1;
        uniforms.uProgress.value = age;
        screenReady = true;
        sampleGlow(texture.image as HTMLImageElement);
        if (!reducedMotion) sway.tiltSpeed += 0.07;
        screen.visible = true;
        layout();
        ready();
        invalidate();
        if (reducedMotion) return;
        const video = document.createElement("video");
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "auto";
        video.src = exhibit.src;
        activeVideo = video;
        video.addEventListener(
          "loadeddata",
          () => {
            if (destroyed || request !== mediaRequest) return;
            const film = new VideoTexture(video);
            film.colorSpace = SRGBColorSpace;
            activeTexture = film;
            uniforms.uNext.value = film;
            uniforms.uNextVideo.value = true;
            activeAspect = video.videoWidth / video.videoHeight;
            uniforms.uNextAspect.value = activeAspect;
            if (!oldTexture) {
              uniforms.uOld.value = film;
              uniforms.uOldVideo.value = true;
              uniforms.uOldAspect.value = activeAspect;
            }
            texture.dispose();
            layout();
            if (station !== null && !document.hidden) video.play().catch(() => undefined);
          },
          { once: true },
        );
        video.load();
      },
      undefined,
      () => {
        if (request !== mediaRequest || destroyed) return;
        screenReady = false;
        screen.visible = false;
        ready();
        invalidate();
      },
    );
  }
  const onVisibility = () => {
    if (!activeVideo) return;
    if (document.hidden || station === null) activeVideo.pause();
    else activeVideo.play().catch(() => undefined);
  };
  document.addEventListener("visibilitychange", onVisibility);
  // Reduced motion draws no frames of its own, so a change of project has to ask
  // for one; otherwise the screen keeps the last project's poster.
  const unsubscribeExhibit = subscribePavilionExhibit(invalidate);
  return {
    place(pose: CameraPose, aspect: number, narrow: boolean) {
      placement = {
        pose: { eye: pose.eye.clone(), target: pose.target.clone(), fov: pose.fov },
        aspect,
        narrow,
      };
      ensureModel();
      layout();
    },
    show(next: number | null) {
      station = next;
      ensureModel();
      ready();
    },
    update(dt: number, pointer: { x: number; y: number } | null = null) {
      root.visible = station !== null && model !== null;
      if (station === null) {
        activeVideo?.pause();
        return;
      }
      const exhibit = readPavilionExhibit();
      if (exhibit && exhibit.slug !== shownSlug) loadExhibit(exhibit);
      age = Math.min(1, age + dt / 0.85);
      uniforms.uProgress.value = reducedMotion ? 1 : age;
      sweep.position.set((age - 0.5) * screen.scale.x, 4.85, panel.position.z + 1);
      sweep.intensity = reducedMotion ? 0 : Math.sin(age * Math.PI) * 65 * lightScale;
      if (activeVideo && activeVideo.readyState >= 2 && (sampleWait -= dt) <= 0) {
        sampleWait = 0.12;
        sampleGlow(activeVideo);
      }
      const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 5);
      const hovered = readPavilionHover();
      glowColour.lerp(glowTarget, ease);
      warmth += ((hovered ? 1 : 0) - warmth) * ease;
      glow.color.copy(glowColour);
      glow.position.set(0, 3.4, panel.position.z + 1.6);
      updateFlight(dt);
      // The film's light comes up over the stone first; the camera follows it in.
      const flood = flying ? easeFlight(flying.time / 0.5) : 0;
      glow.color.lerp(flightTint, flood * 0.9);
      glow.distance = (14 + flood * 22) * root.scale.x;
      glow.intensity = (260 + warmth * 150 + flood * 520) * lightScale;
      if (!reducedMotion) {
        // Two chains let it swing fore and aft and turn a little, as a real sign does.
        const step = Math.min(dt, 1 / 30);
        const tilt = (pointer ? pointer.y * 0.012 : 0) - (hovered ? 0.014 : 0);
        const turn = pointer ? pointer.x * 0.016 : 0;
        sway.tiltSpeed += ((tilt - sway.tilt) * 9 - sway.tiltSpeed * 1.7) * step;
        sway.turnSpeed += ((turn - sway.turn) * 7 - sway.turnSpeed * 1.9) * step;
        sway.tilt += sway.tiltSpeed * step;
        sway.turn += sway.turnSpeed * step;
        const hang = flying ? 1 - easeFlight(flying.time / 0.9) : 1;
        swing.rotation.x = sway.tilt * hang;
        panel.rotation.y = sway.turn * hang;
      }
      if (!document.hidden && activeVideo?.paused && activeVideo.readyState >= 2)
        activeVideo.play().catch(() => undefined);
    },
    /** Moves the camera along the flight; the returned call puts it back after the frame is drawn. */
    flyCamera(view: PerspectiveCamera): (() => void) | null {
      if (!flying) return null;
      const near = view.near;
      restPosition.copy(view.position);
      restTurn.copy(view.quaternion);
      screen.updateWorldMatrix(true, false);
      flightCentre.setFromMatrixPosition(screen.matrixWorld);
      flightNormal.set(0, 0, 1).transformDirection(screen.matrixWorld);
      const width = screen.scale.x * root.scale.x;
      const height = screen.scale.y * root.scale.y;
      // Where the screen just covers the view, whichever of its sides is the shorter.
      const seen = Math.min(height, width / view.aspect);
      uniforms.uPictureShare.value.set((seen * view.aspect) / width, seen / height);
      const close = seen / 2 / Math.tan((view.fov * Math.PI) / 360);
      flightEnd.position.copy(flightCentre).addScaledVector(flightNormal, close);
      flightEnd.up.set(0, 1, 0);
      flightEnd.lookAt(flightCentre);
      // A shorter tail than the light's: the landing carries on from here.
      const along = Math.min(1, Math.max(0, (flying.time - 0.12) / (FLIGHT_SECONDS - 0.12)));
      const travel = along * along * (3 - 2 * along);
      // Even growth on screen: the distance left shrinks by a steady ratio, not a steady amount.
      const far = restPosition.distanceTo(flightCentre);
      const left = far * Math.pow(close / far, travel);
      view.position.lerpVectors(restPosition, flightEnd.position, (far - left) / (far - close));
      view.quaternion.slerpQuaternions(restTurn, flightEnd.quaternion, travel);
      view.near = Math.min(near, close * 0.2);
      view.updateProjectionMatrix();
      view.updateMatrixWorld();
      return () => {
        view.position.copy(restPosition);
        view.quaternion.copy(restTurn);
        view.near = near;
        view.updateProjectionMatrix();
        view.updateMatrixWorld();
      };
    },
    destroy() {
      destroyed = true;
      flying?.texture?.dispose();
      modelRequest++;
      mediaRequest++;
      document.removeEventListener("visibilitychange", onVisibility);
      unsubscribeExhibit();
      releaseVideo();
      if (model) disposeModel(model);
      activeTexture?.dispose();
      oldTexture?.dispose();
      empty.dispose();
      screenGeometry.dispose();
      frameGeometry.dispose();
      surround.geometry.dispose();
      linkGeometry.dispose();
      eyeGeometry.dispose();
      hookGeometry.dispose();
      stemGeometry.dispose();
      boltGeometry.dispose();
      metalReflection.dispose();
      wash.shadow.dispose();
      edgeMaterial.dispose();
      display.dispose();
      frameMaterial.dispose();
      for (const name of [
        "pavilionReady",
        "pavilionVariant",
        "pavilionLoadFailed",
        "pavilionPreviewAspect",
        "pavilionModelScale",
      ])
        delete html.dataset[name];
      for (const name of ["left", "top", "width", "height"])
        html.style.removeProperty(`--pavilion-screen-${name}`);
      scene.remove(root);
    },
  };
}
