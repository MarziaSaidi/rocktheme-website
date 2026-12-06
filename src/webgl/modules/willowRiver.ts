import {
  AdditiveBlending,
  BackSide,
  Box3,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Points,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  type Material,
  type Texture,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { createLunarMoon } from "./lunarMoon";
import type { AboutRiverJourney } from "../core/aboutRiverJourney";
import type { PosePoint } from "../core/chapterFrame";

const noiseGLSL = `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.0),f.x),f.y);
  }
  float fbm(vec2 p) { return noise(p)*0.55 + noise(p*2.1)*0.27 + noise(p*4.3)*0.12 + noise(p*8.2)*0.06; }
`;

export type RiverPlacement = Readonly<{
  origin: readonly [number, number, number];
  yaw: number;
  moon?: readonly [number, number, number];
  moonScale?: number;
  /** The moon on a portrait screen, if it should stand somewhere else there. */
  moonNarrow?: readonly [number, number, number];
  /** A pool cut into the bank down to the water, where something stands in it. */
  clearing?: Readonly<{ x: number; z: number; radius: number }>;
  /** Per valley mountain (by its index), an [x, z] nudge in the river's frame. */
  mountainShift?: Readonly<Record<number, readonly [number, number]>>;
  /** Where the two willows stand instead, in the river's frame. */
  trees?: Readonly<{ right: TreePlacement; left: TreePlacement }>;
  /** The willows on a portrait screen, if they should stand somewhere else there. */
  treesNarrow?: Readonly<{ right: TreePlacement; left: TreePlacement }>;
}>;

type TreePlacement = Readonly<{
  position: readonly [number, number, number];
  scale: readonly [number, number, number];
  yaw: number;
}>;

/** The About valley is placed ahead of the previous section in the shared world. */
export function createWillowRiver(scene: Scene, onLoaded: () => void) {
  const root = new Group();
  root.name = "about-willow-river";
  // Relocate the approved composition as one rigid group beyond the cracked
  // mountain on its right. Objects stay here for the entire journey.
  const HOME = { origin: [100, 0, 160] as const, yaw: -Math.PI * 0.75 };
  root.position.set(...HOME.origin);
  root.rotation.y = HOME.yaw;
  // PROTOTYPE upriver: the valley can be moved as one piece, its moon with it.
  let placement: RiverPlacement | null = null;
  const mirrorHidden: Object3D[] = [];
  root.visible = true;
  scene.add(root);
  const loader = new GLTFLoader();
  const time = { value: 0 };
  const presence = { value: 1 };
  let disposed = false;
  let narrow = false;
  let aspect = 2;
  let loaded = 0;
  const resources = new Set<Material>();
  const textures = new Set<Texture>();
  const geometries = new Set<BufferGeometry>();
  const ownMaterial = <T extends Material>(m: T): T => {
    resources.add(m);
    m.userData.riverDepthWrite = m.depthWrite;
    m.transparent = true;
    m.opacity = presence.value;
    // Fully faded surfaces must not leave invisible depth behind. Keep their
    // depth policy stable while visible so mist never pops through the banks.
    m.alphaTest = Math.max(m.alphaTest, 0.001);
    if (m instanceof ShaderMaterial) {
      m.uniforms.uScenePresence = presence;
      m.fragmentShader =
        "uniform float uScenePresence;\n" +
        m.fragmentShader.replace(
          /}\s*$/,
          "gl_FragColor.a*=uScenePresence; if(gl_FragColor.a<0.001) discard; }",
        );
    }
    return m;
  };
  const ownGeometry = <T extends BufferGeometry>(g: T): T => {
    geometries.add(g);
    return g;
  };
  let seed = 1843;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };

  const sky = new Mesh(
    ownGeometry(new SphereGeometry(440, 48, 24)),
    ownMaterial(
      new ShaderMaterial({
        side: BackSide,
        depthWrite: false,
        fog: false,
        vertexShader: `varying vec3 skyDir;void main(){skyDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
        fragmentShader: `${noiseGLSL} varying vec3 skyDir;
      void main(){vec3 d=normalize(skyDir);
        float haze=pow(max(dot(d,normalize(vec3(-0.12,0.24,-1.0))),0.0),9.0);
        float cloud=fbm(d.xz*5.0+d.y*2.0);
        vec3 c=mix(vec3(0.019,0.012,0.030),vec3(0.024,0.013,0.038),exp(-abs(d.y)*3.0));
        c+=vec3(0.013,0.006,0.021)*haze+vec3(0.004,0.002,0.007)*cloud;
        gl_FragColor=vec4(c*0.27,1.0);
        #include <colorspace_fragment>
      }`,
      }),
    ),
  );
  sky.renderOrder = -1;
  root.add(sky);

  const ambient = new HemisphereLight(0xa896ce, 0x15101c, 0.65);
  const moonlight = new DirectionalLight(0xd7c1ff, 2.3);
  moonlight.position.set(-24, 50, -35);
  moonlight.target.position.set(8, 0, -20);
  const fill = new DirectionalLight(0x8470af, 0.75);
  fill.position.set(20, 14, 28);
  fill.target.position.set(10, 9, -22);
  root.add(ambient, moonlight, moonlight.target, fill, fill.target);

  const moon = createLunarMoon({ size: 116, color: 0xf6f0ff, haloColor: 0xb89ce6, intensity: 1 });
  moon.group.position.set(-13, 35, -100);
  moon.setHaloStrength(0.58);
  root.add(moon.group);
  const moonWorld = new Vector3();
  moon.group.getWorldPosition(moonWorld);
  const placeMoon = () => {
    const placed = narrow ? (placement?.moonNarrow ?? placement?.moon) : placement?.moon;
    const [x, y, z] = placed ?? [narrow ? -9 : -15, narrow ? 28 : 38, -100];
    moon.group.position.set(x, y, z);
    moon.group.scale.setScalar(placement?.moonScale ?? (narrow ? 104 : 133));
    root.updateMatrixWorld(true);
    moon.group.getWorldPosition(moonWorld);
  };

  // The planar mirror contains the trees and banks. Its shader breaks the
  // moonlight path into the same world-space waves that distort that mirror.
  const riverGeometry = ownGeometry(new PlaneGeometry(140, 340));
  const water = new Reflector(riverGeometry, {
    textureWidth: 1024,
    textureHeight: 512,
    clipBias: 0.004,
    shader: {
      uniforms: {
        tDiffuse: { value: null },
        textureMatrix: { value: new Matrix4() },
        color: { value: new Color(0x20152e) },
        uTime: time,
        uMoon: { value: moonWorld },
        uResolution: { value: new Vector2(1440, 900) },
        uScenePresence: presence,
      },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 mirrorUv; varying vec3 waterWorld; varying float riverZ; varying vec2 riverLocal;
        void main(){ riverZ=-position.y-85.0; riverLocal=vec2(position.x,riverZ); waterWorld=(modelMatrix*vec4(position,1.0)).xyz;
          mirrorUv=textureMatrix*vec4(position,1.0);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }
      `,
      fragmentShader: `${noiseGLSL}
        uniform sampler2D tDiffuse;
        uniform float uScenePresence;
        uniform float uTime;
        uniform vec3 uMoon;
        uniform mat4 projectionMatrix;
        uniform vec2 uResolution;
        varying vec4 mirrorUv; varying vec3 waterWorld; varying float riverZ; varying vec2 riverLocal;
        void main(){
          vec2 p=vec2(-12.0-riverLocal.x,226.5-riverLocal.y);
          float turbulence=fbm(p*vec2(0.7,1.3)+uTime*0.035)*8.0;
          float waves=sin(p.y*6.8+sin(p.x*0.8+uTime*0.32)*2.0+turbulence-uTime*0.8)
                    +sin(p.y*14.7+p.x*1.2+turbulence*0.8+uTime*0.7)*0.38;
          float fine=sin(p.y*33.0+p.x*2.7-uTime*0.6)*0.22;
          vec4 uv=mirrorUv; uv.xy+=vec2(waves*0.0025,(waves+fine)*0.0045)*uv.w;
          vec3 mirror=texture2DProj(tDiffuse,uv).rgb;
          float distanceToEye=length(cameraPosition-waterWorld);
          float near=1.0-exp(-distanceToEye*0.035);
          vec3 body=mix(vec3(0.002,0.001,0.004),vec3(0.006,0.003,0.010),near);
          vec4 moonClip=projectionMatrix*viewMatrix*vec4(uMoon,1.0);
          float moonX=moonClip.x/moonClip.w*0.5+0.5;
          float screenX=gl_FragCoord.x/uResolution.x;
          float width=mix(0.055,0.009,near);
          float offset=screenX-moonX+sin(p.y*3.2+uTime*0.5)*0.004;
          float path=exp(-pow(offset/width,2.0))*step(0.0,moonClip.w);
          float broken=pow(max(0.0,0.5+waves*0.35+fine),3.0);
          float flicker=0.55+noise(p*vec2(2.0,8.0)+uTime*0.2)*0.55;
          vec3 c=mix(body,mirror,0.16)+vec3(0.48,0.28,0.69)*path*broken*flicker*0.72;
          c+=vec3(0.017,0.008,0.028)*path;
          c+=vec3(0.003,0.0015,0.005)*max(waves,0.0);
          float shoreBlend=(1.0-smoothstep(60.0,70.0,abs(riverLocal.x)))*(1.0-smoothstep(65.0,85.0,riverZ))*smoothstep(-255.0,-235.0,riverZ);
          gl_FragColor=vec4(c,uScenePresence*shoreBlend);
          if(gl_FragColor.a<0.001) discard;
          #include <colorspace_fragment>
        }
      `,
    },
  });
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0.012, -85);
  (water.material as ShaderMaterial).fog = false;
  (water.material as ShaderMaterial).transparent = true;
  (water.material as ShaderMaterial).depthWrite = true;
  (water.material as ShaderMaterial).uniforms.uTime = time;
  (water.material as ShaderMaterial).uniforms.uMoon = { value: moonWorld };
  water.renderOrder = 2;
  (water.material as ShaderMaterial).uniforms.uScenePresence = presence;
  water.camera.layers.enable(1);
  const mirrorRender = water.onBeforeRender.bind(water);
  water.onBeforeRender = (...args) => {
    if (presence.value < 0.001) return;
    const visible = moon.group.visible;
    moon.group.visible = false;
    try {
      mirrorRender(...args);
    } finally {
      moon.group.visible = visible;
    }
  };
  root.add(water);

  const rightTree = new Group();
  const leftTree = new Group();
  root.add(rightTree, leftTree);
  const ready = () => {
    root.traverse((object) => object.layers.set(1));
    loaded++;
    if (!disposed) onLoaded();
  };
  // Remove the unused auto-rig, retaining the exact supplied mesh and maps.
  loader.load(
    "/assets/willow/purple-willow.glb",
    (gltf) => {
      if (disposed) return;
      const model = new Group();
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        const geometry = ownGeometry(object.geometry.clone());
        geometry.applyMatrix4(object.matrixWorld);
        const materials = (
          Array.isArray(object.material) ? object.material : [object.material]
        ).map((source) => {
          const material = ownMaterial((source as MeshStandardMaterial).clone());
          material.fog = false;
          material.roughness = 0.86;
          material.metalness = 0.0;
          material.color.setHex(0xa89abd);
          material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <opaque_fragment>",
              `
              float lunarRim=pow(1.0-max(dot(normal,normalize(vViewPosition)),0.0),3.5);
              outgoingLight+=vec3(0.28,0.16,0.42)*lunarRim*0.075;
              #include <opaque_fragment>
            `,
            );
          };
          for (const map of [
            material.map,
            material.normalMap,
            material.roughnessMap,
            material.metalnessMap,
          ])
            if (map) textures.add(map);
          return material;
        });
        model.add(new Mesh(geometry, Array.isArray(object.material) ? materials : materials[0]));
      });
      const box = new Box3().setFromObject(model),
        size = box.getSize(new Vector3()),
        centre = box.getCenter(new Vector3());
      model.position.set(-centre.x / size.y, -box.min.y / size.y, -centre.z / size.y);
      model.scale.setScalar(1 / size.y);
      rightTree.add(model);
      leftTree.add(model.clone(true));
      const leafGeometry = ownGeometry(new SphereGeometry(1, 4, 3));
      const leafMaterial = ownMaterial(
        new MeshStandardMaterial({
          color: 0x655078,
          roughness: 1,
          metalness: 0,
          emissive: 0x21132f,
          emissiveIntensity: 0.12,
          fog: false,
        }),
      );
      const leaves = new InstancedMesh(leafGeometry, leafMaterial, 5400);
      const leaf = new Object3D();
      const candidates: Vector3[] = [];
      model.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        const vertices = object.geometry.attributes.position!;
        for (let i = 0; i < vertices.count; i += 7) {
          const p = new Vector3().fromBufferAttribute(vertices, i);
          p.set((p.x - centre.x) / size.y, (p.y - box.min.y) / size.y, (p.z - centre.z) / size.y);
          if (p.y > 0.4 && p.y < 0.95 && Math.abs(p.x) > 0.09) candidates.push(p);
        }
      });
      for (let strand = 0; strand < 900; strand++) {
        const p = candidates[Math.floor(random() * candidates.length)] ?? new Vector3(0, 0.8, 0);
        const length = 0.035 + random() * 0.11;
        for (let j = 0; j < 6; j++) {
          leaf.position.set(
            p.x + Math.sin(j * 0.6 + strand) * 0.006,
            p.y - (j * length) / 6,
            p.z + Math.cos(strand) * 0.009,
          );
          leaf.rotation.set(random() * 0.5, random() * 6.28, 0.2);
          leaf.scale.set(0.003 + random() * 0.003, 0.008 + random() * 0.007, 0.002);
          leaf.updateMatrix();
          leaves.setMatrixAt(strand * 6 + j, leaf.matrix);
        }
      }
      rightTree.add(leaves);
      leftTree.add(leaves.clone());
      placeTrees();
      ready();
    },
    undefined,
    (e) => console.error("Willow tree could not load", e),
  );

  function placeTrees() {
    const trees = (narrow ? placement?.treesNarrow : undefined) ?? placement?.trees;
    if (trees) {
      for (const [tree, at] of [
        [rightTree, trees.right],
        [leftTree, trees.left],
      ] as const) {
        tree.position.set(...at.position);
        tree.scale.set(...at.scale);
        tree.rotation.y = at.yaw;
      }
      return;
    }
    rightTree.position.set(narrow ? 7 : 24.5, narrow ? 1.0 : 3.0, narrow ? -27 : -35);
    rightTree.scale.set(narrow ? 13 : 24, narrow ? 24 : 28, narrow ? 8 : 17);
    rightTree.rotation.y = -0.22;
    leftTree.position.set(narrow ? -16 : -46, narrow ? 0.5 : 3.8, narrow ? -52 : -60);
    leftTree.scale.set(narrow ? 6.5 : 10, narrow ? 8.5 : 13, narrow ? 6.5 : 9);
    leftTree.rotation.y = 0.35;
  }
  placeTrees();

  // Broad, irregular shelves beneath the scanned boulders keep the banks
  // continuous. Their inner edge converges into a narrow central valley.
  function bankWidth(z: number) {
    return 2.7 + Math.max(0, z + 105) * 0.045;
  }
  const riverCentre = (z: number) => -15 * Math.min(1, Math.max(0, (25 - z) / 125));
  const bankEdge = (z: number) => bankWidth(z) + Math.sin(z * 0.28) * 1.7 + Math.sin(z * 0.67) * 0.65;
  /** The shelf's surface at a point on either bank (the mesh below samples it). */
  function bankHeight(x: number, z: number) {
    const across = Math.max(0, Math.abs(x - riverCentre(z)) - bankEdge(z)) / 65;
    const y =
      -0.1 +
      Math.min(1, across * 12) * (0.9 + Math.sin(x * 0.5 + z * 0.3) * 0.25) +
      Math.sin(x * 1.3 + z * 0.83) * Math.cos(z * 1.8) * 0.15;
    const mound =
      3.2 * Math.exp(-((x - 25) ** 2 / 190 + (z + 35) ** 2 / 430)) +
      3.1 * Math.exp(-((x + 46) ** 2 / 130 + (z + 60) ** 2 / 190));
    const ground = y + mound;
    const clearing = placement?.clearing;
    if (!clearing) return ground;
    // Falls smoothly to just under the water inside the pool.
    const d = Math.hypot(x - clearing.x, z - clearing.z) / clearing.radius;
    const t = Math.max(0, Math.min(1, (d - 0.55) / 0.45));
    const k = t * t * (3 - 2 * t);
    return -0.45 + (ground + 0.45) * k;
  }
  const bankMaterial = ownMaterial(
    new MeshStandardMaterial({
      color: 0x100d15,
      roughness: 0.93,
      metalness: 0.06,
      fog: false,
      side: DoubleSide,
    }),
  );
  bankMaterial.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vBankPoint;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvBankPoint=position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vBankPoint;\n" + noiseGLSL)
      .replace(
        "#include <dithering_fragment>",
        "#include <dithering_fragment>\ngl_FragColor.rgb *= 0.18 + fbm(vBankPoint.xz*2.4)*0.58;",
      );
  };
  const banks = new Group();
  root.add(banks);
  const bankGeometries: PlaneGeometry[] = [];
  for (const side of [-1, 1]) {
    const geometry = ownGeometry(new PlaneGeometry(1, 1, 48, 100));
    const positions = geometry.attributes.position!;
    const bankUv = geometry.attributes.uv!;
    for (let i = 0; i < positions.count; i++) {
      const along = positions.getY(i) + 0.5,
        across = positions.getX(i) + 0.5;
      const z = 30 - along * 160;
      const x = riverCentre(z) + side * (bankEdge(z) + across * 65);
      positions.setXYZ(i, x, 0, z);
      bankUv.setXY(i, x * 0.09, z * 0.09);
    }
    bankGeometries.push(geometry);
    banks.add(new Mesh(geometry, bankMaterial));
  }
  /** Lays both shelves on the surface (again when a placement cuts a pool). */
  function shapeBanks() {
    for (const geometry of bankGeometries) {
      const positions = geometry.attributes.position!;
      for (let i = 0; i < positions.count; i++) {
        positions.setY(i, bankHeight(positions.getX(i), positions.getZ(i)));
      }
      positions.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
    }
  }
  shapeBanks();

  loader.load(
    "/assets/willow/river-rock.glb",
    (gltf) => {
      if (disposed) return;
      let source: Mesh | undefined;
      gltf.scene.traverse((o) => {
        if (o instanceof Mesh) source = o;
      });
      if (!source) return;
      const geometry = ownGeometry(source.geometry.clone());
      geometry.computeBoundingBox();
      const box = geometry.boundingBox!,
        centre = box.getCenter(new Vector3()),
        size = box.getSize(new Vector3());
      geometry.translate(-centre.x, -box.min.y, -centre.z);
      geometry.scale(1 / size.x, 1 / size.y, 1 / size.z);
      const original = (
        Array.isArray(source.material) ? source.material[0] : source.material
      ) as MeshStandardMaterial;
      const rock = ownMaterial(original.clone());
      rock.fog = false;
      rock.color.setHex(0x81758f);
      rock.roughness = 1;
      rock.roughnessMap = null;
      rock.metalness = 0;
      for (const map of [rock.map, rock.normalMap, rock.roughnessMap]) if (map) textures.add(map);
      if (rock.map) {
        bankMaterial.map = rock.map.clone();
        bankMaterial.map.wrapS = bankMaterial.map.wrapT = RepeatWrapping;
        textures.add(bankMaterial.map);
        if (rock.normalMap) {
          bankMaterial.normalMap = rock.normalMap.clone();
          bankMaterial.normalMap.wrapS = bankMaterial.normalMap.wrapT = RepeatWrapping;
          textures.add(bankMaterial.normalMap);
        }
        bankMaterial.needsUpdate = true;
      }
      const count = 156,
        instances = new InstancedMesh(geometry, rock, count);
      const dummy = new Object3D();
      for (let i = 0; i < count; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const z =
          i < 76 ? 26 - Math.floor(i / 2) * 3.9 + (random() - 0.5) * 3 : 25 - random() * 135;
        const width = i < 76 ? 2.4 + random() * 5.0 : 1.0 + random() * 4.0;
        const x = riverCentre(z) + side * (bankWidth(z) + random() * (i < 76 ? 7 : 27));
        const mound =
          3.2 * Math.exp(-((x - 25) ** 2 / 190 + (z + 35) ** 2 / 430)) +
          3.1 * Math.exp(-((x + 46) ** 2 / 130 + (z + 60) ** 2 / 190));
        dummy.position.set(x, i < 76 ? -0.35 : 0.35 + mound, z);
        dummy.rotation.set((random() - 0.5) * 0.3, random() * 6.28, (random() - 0.5) * 0.2);
        dummy.scale.set(
          width,
          i < 76 ? 0.7 + random() * 2.2 : width * (0.16 + random() * 0.18),
          width * (0.5 + random() * 0.5),
        );
        dummy.updateMatrix();
        instances.setMatrixAt(i, dummy.matrix);
      }
      root.add(instances);
      ready();
    },
    undefined,
    (e) => console.error("River rocks could not load", e),
  );

  const mountainGroup = new Group();
  mountainGroup.position.x = -15;
  root.add(mountainGroup);
  const mountains: Group[] = [];
  /** Nudges single valley mountains by a placement's offsets; home everywhere else. */
  function placeMountains() {
    mountains.forEach((group, i) => {
      const home = group.userData.home as Vector3;
      const shift = placement?.mountainShift?.[i];
      group.position.set(home.x + (shift?.[0] ?? 0), home.y, home.z + (shift?.[1] ?? 0));
    });
  }
  loader.load(
    "/assets/hero/mountains.glb",
    (gltf) => {
      if (disposed) return;
      const template = gltf.scene;
      const box = new Box3().setFromObject(template),
        size = box.getSize(new Vector3()),
        centre = box.getCenter(new Vector3());
      template.position.set(-centre.x / size.x, -box.min.y / size.y, -centre.z / size.z);
      template.scale.set(1 / size.x, 1 / size.y, 1 / size.z);
      const placements = [
        [-185, -3, -126, 220, 85, 62, 0.15],
        [86, -3, -130, 155, 84, 70, -0.22],
        [-110, -1, -94, 125, 65, 38, 0.45],
        [74, -1, -100, 100, 51, 44, -0.2],
        [-43, -0.5, -79, 70, 27, 30, 0.25],
        [47, -0.5, -88, 66, 29, 32, -0.4],
        [-17, -0.5, -155, 33, 13, 20, 0],
        [20, -0.5, -165, 32, 15, 24, 0.2],
      ] as const;
      placements.forEach(([x, y, z, w, h, d, yaw], i) => {
        const group = new Group();
        group.add(template.clone(true));
        group.position.set(x, y, z);
        group.scale.set(w, h, d);
        group.rotation.y = yaw;
        group.traverse((object) => {
          if (!(object instanceof Mesh)) return;
          geometries.add(object.geometry);
          const source = (
            Array.isArray(object.material) ? object.material[0] : object.material
          ) as MeshStandardMaterial;
          const material = ownMaterial(source.clone());
          material.fog = false;
          material.color.setHex(i < 2 ? 0x26202f : i < 4 ? 0x211b29 : 0x19151f);
          material.roughness = 1;
          material.metalness = 0;
          material.roughnessMap = null;
          material.normalScale.setScalar(0.35);
          material.emissive.setHex(i < 2 ? 0x0d0812 : 0x050308);
          material.emissiveIntensity = 0.5;
          for (const map of [material.map, material.normalMap]) if (map) textures.add(map);
          object.material = material;
        });
        group.userData.home = group.position.clone();
        mountains[i] = group;
        mountainGroup.add(group);
      });
      placeMountains();
      ready();
    },
    undefined,
    (e) => console.error("River mountains could not load", e),
  );

  // Small five-petalled flowers, instanced across the rocky shelves.
  const petalGeometry = ownGeometry(new SphereGeometry(1, 6, 4));
  const flowerMaterial = ownMaterial(
    new MeshStandardMaterial({
      color: 0xa784c4,
      emissive: 0x8e5dbd,
      emissiveIntensity: 0.18,
      roughness: 0.7,
      fog: false,
    }),
  );
  const flowers = new InstancedMesh(petalGeometry, flowerMaterial, 1400);
  const flowerDummy = new Object3D();
  const flowerSpots: { x: number; z: number; radius: number }[] = [];
  for (let f = 0; f < 280; f++) {
    const side = f % 2 === 0 ? -1 : 1,
      z = 25 - random() * 115,
      // On the shelf, past its wet lip, never over open water.
      x = riverCentre(z) + side * (bankEdge(z) + 1.2 + random() * 14);
    flowerSpots.push({ x, z, radius: 0.1 + random() * 0.15 });
  }
  /** Sets every flower on the ground; none inside a cut pool. */
  function placeFlowers() {
    const clearing = placement?.clearing;
    flowerSpots.forEach(({ x, z, radius }, f) => {
      const wet = clearing ? Math.hypot(x - clearing.x, z - clearing.z) < clearing.radius : false;
      const ground = bankHeight(x, z);
      for (let petal = 0; petal < 5; petal++) {
        const angle = (petal * Math.PI * 2) / 5;
        flowerDummy.position.set(
          x + Math.cos(angle) * radius * 0.8,
          ground + 0.03 + radius * 0.25,
          z + Math.sin(angle) * radius * 0.8,
        );
        flowerDummy.rotation.set(0, -angle, 0.35);
        const size = wet ? 0 : radius;
        flowerDummy.scale.set(size * 1.3, size * 0.23, size * 0.58);
        flowerDummy.updateMatrix();
        flowers.setMatrixAt(f * 5 + petal, flowerDummy.matrix);
      }
    });
    flowers.instanceMatrix.needsUpdate = true;
  }
  placeFlowers();
  root.add(flowers);

  const fireflyGeometry = ownGeometry(new BufferGeometry());
  const motes: number[] = [],
    phases: number[] = [];
  for (let i = 0; i < 230; i++) {
    const z = 25 - random() * 135,
      side = random() < 0.5 ? -1 : 1;
    motes.push(riverCentre(z) + side * (bankWidth(z) + random() * 13), 0.8 + random() * 5.5, z);
    phases.push(random() * 6.28);
  }
  fireflyGeometry.setAttribute("position", new Float32BufferAttribute(motes, 3));
  fireflyGeometry.setAttribute("phase", new Float32BufferAttribute(phases, 1));
  const moteMaterial = ownMaterial(
    new ShaderMaterial({
      uniforms: { uTime: time },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: `uniform float uTime; attribute float phase; varying float glow;
      void main(){vec3 p=position;p.x+=sin(uTime*0.17+phase)*0.3;p.y+=sin(uTime*0.3+phase)*0.25;
        vec4 v=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(105.0/-v.z,1.4,6.0);glow=0.45+0.55*pow(sin(uTime*0.5+phase)*0.5+0.5,2.0);}`,
      fragmentShader: `varying float glow;void main(){float d=length(gl_PointCoord-0.5)*2.0;float a=exp(-d*d*5.0)*glow;gl_FragColor=vec4(0.65,0.38,0.95,a);}`,
    }),
  );
  root.add(new Points(fireflyGeometry, moteMaterial));

  const starsGeometry = ownGeometry(new BufferGeometry());
  const stars: number[] = [];
  for (let i = 0; i < 65; i++) {
    stars.push((random() - 0.5) * 430, 50 + random() * 180, -235 - random() * 80);
  }
  starsGeometry.setAttribute("position", new Float32BufferAttribute(stars, 3));
  root.add(
    new Points(
      starsGeometry,
      ownMaterial(
        new ShaderMaterial({
          transparent: true,
          depthWrite: false,
          vertexShader: `void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_PointSize=1.5;}`,
          fragmentShader: `void main(){float a=1.0-smoothstep(0.1,0.5,length(gl_PointCoord-0.5));gl_FragColor=vec4(0.74,0.65,0.86,a*0.65);}`,
        }),
      ),
    ),
  );

  const mistMaterial = ownMaterial(
    new ShaderMaterial({
      uniforms: { uTime: time },
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `${noiseGLSL} uniform float uTime; varying vec2 vUv;
      void main(){float n=fbm(vUv*vec2(19.0,4.0)+vec2(uTime*0.025,0.0));
        float a=smoothstep(0.28,0.7,n)*pow(sin(vUv.y*3.14159),2.0)*0.40;
        a*=smoothstep(0.0,0.08,vUv.x)*smoothstep(1.0,0.92,vUv.x);
        gl_FragColor=vec4(0.17,0.10,0.24,a);
        #include <colorspace_fragment>
      }`,
    }),
  );
  for (const [z, y, h] of [
    [-48, 2, 7],
    [-83, 3, 11],
    [-118, 4, 14],
  ] as const) {
    const mist = new Mesh(ownGeometry(new PlaneGeometry(210, h)), mistMaterial);
    mist.position.set(0, y, z);
    mist.renderOrder = 3;
    root.add(mist);
  }

  {
    const render = water.onBeforeRender.bind(water);
    water.onBeforeRender = (...args: Parameters<typeof render>) => {
      const shown = mirrorHidden.map((object) => object.visible);
      mirrorHidden.forEach((object) => (object.visible = false));
      try {
        render(...args);
      } finally {
        mirrorHidden.forEach((object, i) => (object.visible = shown[i]!));
      }
    };
  }
  const flightFrame = {
    origin: root.position.toArray() as [number, number, number],
    yaw: root.rotation.y,
  };
  root.traverse((object) => object.layers.set(1));
  return {
    group: root,
    moonPosition: moonWorld,
    resize(width: number, height: number, pixelRatio: number) {
      narrow = width / height < 1.2;
      aspect = width / height;
      placeTrees();
      // Portrait: low enough over the willows to leave a row of "In short" room above it.
      placeMoon();
      (water.material as ShaderMaterial).uniforms.uResolution!.value.set(
        width * pixelRatio,
        height * pixelRatio,
      );
    },
    setPlacement(next: RiverPlacement | null) {
      placement = next;
      root.position.set(...(next?.origin ?? HOME.origin));
      root.rotation.y = next?.yaw ?? HOME.yaw;
      placeTrees();
      placeMountains();
      shapeBanks();
      placeFlowers();
      root.updateMatrixWorld(true);
      placeMoon();
    },
    /** Objects the river's own mirror leaves out (its reflection of them is wrong). */
    setMirrorExclusions(objects: readonly Object3D[]) {
      mirrorHidden.length = 0;
      mirrorHidden.push(...objects);
    },
    journey(start: PosePoint, footer: PosePoint): AboutRiverJourney {
      return { frame: flightFrame, start, footer, portrait: narrow, aspect };
    },
    setPresence(value: number) {
      presence.value = value;
      moon.setPresence(value);
      ambient.intensity = 0.65 * value;
      moonlight.intensity = 2.3 * value;
      fill.intensity = 0.75 * value;
      resources.forEach((material) => {
        material.opacity = value;
        material.depthWrite = Boolean(material.userData.riverDepthWrite);
      });
      (water.material as ShaderMaterial).depthWrite = true;
    },
    setLighting(value: number) {
      ambient.intensity = 0.65 * value;
      moonlight.intensity = 2.3 * value;
      fill.intensity = 0.75 * value;
    },
    update(elapsed: number, reducedMotion: boolean) {
      time.value = reducedMotion ? 0 : elapsed;
      root.userData.ready = loaded === 3;
      root.userData.aspect = aspect;
    },
    destroy() {
      disposed = true;
      root.removeFromParent();
      moon.destroy();
      root.traverse((object) => {
        if (object instanceof InstancedMesh) object.dispose();
      });
      water.dispose();
      resources.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      geometries.forEach((g) => g.dispose());
      root.clear();
    },
  };
}
