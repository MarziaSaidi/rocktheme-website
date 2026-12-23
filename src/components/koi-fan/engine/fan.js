/* eslint-disable -- plain JS engine, copied from the standalone fan (typed by fan.d.ts) */
import * as THREE from "three";
import { SPAN, R0, R1, PLEATS, KOI, SPINE } from "./constants.js";
import { pondFrag, quadVert, clothVert } from "./pond.glsl.js";
import { seamFrag, needleVert, looseVert, looseFrag } from "./sewing.glsl.js";
import { createShoal } from "./koi.js";

// wrist angle over one gesture, in radians toward the viewer: [time, angle]
const KEYS = [
  [0, 0.04],
  [1.25, 0.48],
  [2.3, 0.0],
  [3.3, 0.05],
]; // one slow breath: lift, sweep, settle
export const BEAT_END = 3.3;
const flick = (t) => {
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const [a, A] = KEYS[i],
    [b, B] = KEYS[i + 1],
    x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return A + (B - A) * (x * x * x * (x * (x * 6 - 15) + 10));
};
const ss = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const slab = (w, h, r) => {
  const s = new THREE.Shape(),
    x = w / 2,
    y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false, curveSegments: 16 });
};
const vec = (arr, n, C) => Array.from({ length: arr.length / n }, () => new C());

/**
 * A silk fan with a living embroidered pond.
 * options: pivot [x,y], tilt (radians from upright), viewWidth/viewHeight in fan units, quality 'high' | 'low',
 *          manual (you call step() yourself), background (css colour or null), fold (0 loose … 1 folded)
 */
export function createLivingFan(canvas, opt = {}) {
  const o = {
    pivot: [0, -2.35],
    tilt: 0,
    view: [11.2, 8.4],
    quality: "high",
    manual: false,
    fold: 0,
    dpr: 1.75,
    preserve: false,
    panel: null,
    onFold: null,
    ...opt,
  };
  const hi = o.quality !== "low";
  const gl = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: o.preserve,
  });
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(),
    DIST = 24,
    FACE = 0.32,
    cam = new THREE.PerspectiveCamera(20, 1, 1, 60);
  cam.position.set(0, 0, DIST + FACE); // true size at the face of the panel
  const root = new THREE.Group();
  root.position.set(o.pivot[0], o.pivot[1], 0);
  scene.add(root);
  const fan = new THREE.Group();
  fan.rotation.z = -o.tilt;
  root.add(fan);
  const hinge = new THREE.Group();
  fan.add(hinge); // the wrist: tips the open fan toward the viewer and back

  // ---- light: a tall window upper left, a soft room everywhere else
  const env = new THREE.Scene();
  env.background = new THREE.Color(0.42, 0.47, 0.48);
  const card = (w, h, x, y, z, c, k) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: 2 }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  card(5, 9, -9, 6, 7, "#fff4e2", 7);
  card(12, 3, 3, 10, 5, "#eef6ff", 2.6);
  card(4, 10, 10, -1, 6, "#dfeeff", 1.5);
  card(20, 6, 0, -10, 4, "#5e7472", 0.5);
  const pm = new THREE.PMREMGenerator(gl);
  scene.environment = pm.fromScene(env, 0.03).texture;
  scene.environmentIntensity = 0.72;
  const key = new THREE.DirectionalLight("#fff1dc", 2.35);
  key.position.set(-5.2, 7.2, 15);
  key.castShadow = true;
  scene.add(key, key.target);
  key.shadow.mapSize.set(hi ? 2048 : 1024, hi ? 2048 : 1024);
  key.shadow.radius = 9;
  key.shadow.intensity = 0.62;
  key.shadow.normalBias = 0.03;
  key.shadow.bias = -0.0006;

  // ---- pond, stitched into a texture every frame
  const shoal = createShoal(),
    P = {
      uTime: { value: 0 },
      uBloom: { value: 0 },
      uDrift: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) },
      uSpine: { value: vec(shoal.spine, 2, THREE.Vector2) },
      uRipple: { value: vec(shoal.rip, 4, THREE.Vector4) },
      uFood: { value: vec(shoal.fd, 3, THREE.Vector3) },
      uKoi: { value: shoal.koi.map((k) => new THREE.Vector4(k.len, k.wid, k.coat, k.seed)) },
    };
  const RW = o.pondWidth || (hi ? 2304 : 1536),
    RH = Math.round(RW * 0.345);
  const rt = new THREE.WebGLRenderTarget(RW, RH, {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    depthBuffer: false,
  });
  rt.texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  const pondScene = new THREE.Scene(),
    pondCam = new THREE.Camera();
  const pondMat = new THREE.ShaderMaterial({
    uniforms: P,
    vertexShader: quadVert,
    fragmentShader: pondFrag,
    depthTest: false,
    toneMapped: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pondMat);
  quad.frustumCulled = false;
  pondScene.add(quad);

  // ---- silk
  const U = {
    uTime: P.uTime,
    uFold: { value: o.fold },
    uSwing: { value: 0 },
    uLag: { value: 0 },
    uWind: { value: 1 },
    uBend: { value: 0 },
    uGlint: { value: -9 },
    uPoke: { value: new THREE.Vector3() },
    uPond: { value: rt.texture },
    uTexel: { value: new THREE.Vector2(1 / RW, 1 / RH) },
  };
  const nu = PLEATS * (hi ? 20 : 14),
    nv = hi ? 80 : 56,
    geo = new THREE.PlaneGeometry(1, 1, nu, nv);
  const deform = (s, normals) => {
    s.vertexShader = clothVert + "\n" + s.vertexShader;
    if (normals)
      s.vertexShader = s.vertexShader
        .replace(
          "#include <beginnormal_vertex>",
          `
      vec3 sP=silk(uv), sU=silk(uv+vec2(.0009,0.)), sD=silk(uv-vec2(.0009,0.)), sV=silk(uv+vec2(0.,.004)); vec3 objectNormal=normalize(cross(sU-sD,sV-sP)); vW=foldAt(uv.x); vCloth=uv; vPleat=0.;`,
        )
        .replace("#include <begin_vertex>", "vec3 transformed=sP;");
    else
      s.vertexShader = s.vertexShader.replace(
        "#include <begin_vertex>",
        "vec3 transformed=silk(uv); vW=0.; vCloth=uv; vPleat=0.;",
      );
  };
  const silkMat = new THREE.MeshPhysicalMaterial({
    side: THREE.DoubleSide,
    roughness: 0.5,
    sheen: 0.55,
    sheenRoughness: 0.32,
    sheenColor: new THREE.Color("#cfe3da"),
    specularIntensity: 0.7,
  });
  silkMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    deform(s, true);
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
      varying float vW; varying vec2 vCloth; uniform sampler2D uPond; uniform vec2 uTexel; float gH, gGold; vec3 gGlow;
${seamFrag}
      vec3 hx(int h){ return pow(vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.,vec3(2.2)); }
      vec4 slop(vec2 q){ float h=q.y+.115*sin(q.x*9.5+.6)+.06*sin(q.x*19.+q.y*4.+1.9)+.03*sin(q.x*33.-q.y*7.);
        vec3 c=hx(0x5b1fe0); float w=.0025; c=mix(c,hx(0x8f45ff),smoothstep(.10-w,.10+w,h)); c=mix(c,hx(0x2f62ff),smoothstep(.27-w,.27+w,h)); c=mix(c,hx(0xb65cff),smoothstep(.47-w,.47+w,h));
        c=mix(c,hx(0x43a0ff),smoothstep(.63-w,.63+w,h)); c=mix(c,hx(0x6a2bf0),smoothstep(.82-w,.82+w,h)); c=mix(c,hx(0xe07aff),smoothstep(.97-w,.97+w,h));
        float x=fract(h*120.)*2.-1.; return vec4(c*(.84+.2*sqrt(max(0.,1.-x*x))),.25*sqrt(max(0.,1.-x*x))); }`,
      )
      .replace(
        "#include <map_fragment>",
        `vec4 pd=texture2D(uPond,vCloth), sl=slop(vCloth); vec4 sk; sew(vCloth,sl,pd,sk,gGold,gGlow); diffuseColor.rgb=sk.rgb; gH=sk.a;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `float roughnessFactor=mix(mix(.36,.50,vW),.26,gGold);`,
      )
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=gGlow;")
      .replace(
        "#include <normal_fragment_maps>",
        `
        vec2 dHd=vec2(dFdx(gH),dFdy(gH))*.016; vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); vec3 r1=cross(sy,normal), r2=cross(normal,sx); float dt_=dot(sx,r1)*faceDirection;
        normal=normalize(abs(dt_)*normal-sign(dt_)*(dHd.x*r1+dHd.y*r2));`,
      );
  };
  const silk = new THREE.Mesh(geo, silkMat);
  silk.frustumCulled = false;
  silk.castShadow = silk.receiveShadow = true;
  hinge.add(silk);
  silk.customDepthMaterial = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  silk.customDepthMaterial.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    deform(s, false);
  };

  // ---- the needle that sews the change, and the old threads it lifts out
  const steel = new THREE.MeshStandardMaterial({
    color: "#fffaf0",
    metalness: 0.25,
    roughness: 0.18,
    emissive: "#fff1d0",
    emissiveIntensity: 0.28,
  });
  steel.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader =
      needleVert +
      "\n" +
      s.vertexShader
        .replace(
          "#include <beginnormal_vertex>",
          "needleFrame(); vW=0.; vCloth=vec2(0.); vPleat=0.; vec3 objectNormal=normalize(nB*normal.x+nT*normal.y+nN*normal.z);",
        )
        .replace(
          "#include <begin_vertex>",
          "vec3 transformed=nC+(nB*position.x+nT*position.y+nN*position.z)*nS;",
        );
  };
  const needle = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        [0, -0.23],
        [0.016, -0.215],
        [0.021, -0.17],
        [0.019, -0.02],
        [0.012, 0.14],
        [0, 0.27],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      14,
    ),
    steel,
  );
  needle.frustumCulled = false;
  hinge.add(needle);
  const LN = hi ? 34 : 18,
    LK = 18,
    lg = new THREE.BufferGeometry();
  {
    const n = LN * LK * 2,
      pos = new Float32Array(n * 3),
      uvs = new Float32Array(n * 2),
      at = new Float32Array(n * 4),
      idx = [];
    const rn = (i) => {
      const x = Math.sin(i * 127.1) * 43758.5453;
      return x - Math.floor(x);
    };
    for (let i = 0; i < LN; i++)
      for (let j = 0; j < LK; j++)
        for (let e = 0; e < 2; e++) {
          const k = (i * LK + j) * 2 + e;
          uvs[k * 2] = j / (LK - 1);
          at.set(
            [0.03 + (0.8 * (i + rn(i))) / LN, 0.15 + 0.75 * rn(i + 50), rn(i + 90), e * 2 - 1],
            k * 4,
          );
          if (!e && j < LK - 1) idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
        }
    lg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    lg.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    lg.setAttribute("aThread", new THREE.BufferAttribute(at, 4));
    lg.setIndex(idx);
  }
  const loose = new THREE.Mesh(
    lg,
    new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: looseVert,
      fragmentShader: looseFrag,
      transparent: true,
      depthWrite: false,
      side: 2,
    }),
  );
  loose.frustumCulled = false;
  loose.renderOrder = 3;
  hinge.add(loose);

  // ---- ribs, guards, rivet
  const grain = (() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 1024;
    const g = c.getContext("2d");
    let n = 5;
    const R = () => (n = (n * 16807) % 2147483647) / 2147483647;
    g.fillStyle = "#ecd9b8";
    g.fillRect(0, 0, 256, 1024);
    for (let i = 0; i < 260; i++) {
      const x = R() * 256,
        w = 0.5 + R() * 2.6,
        a = R() * 6,
        k = 2 + R() * 6;
      g.strokeStyle =
        R() > 0.45
          ? `rgba(156,116,72,${0.05 + R() * 0.2})`
          : `rgba(255,240,212,${0.08 + R() * 0.22})`;
      g.lineWidth = w;
      g.beginPath();
      for (let y = 0; y <= 1024; y += 32) g.lineTo(x + k * Math.sin(a + (y / 1024) * 6.2832), y);
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3.2, 0.55);
    t.offset.set(0.5, 0.2);
    t.anisotropy = 8;
    return t;
  })();
  const wood = new THREE.MeshPhysicalMaterial({
      map: grain,
      color: "#fff6e8",
      roughness: 0.4,
      clearcoat: 0.6,
      clearcoatRoughness: 0.25,
    }),
    gold = new THREE.MeshStandardMaterial({ color: "#ffd68a", metalness: 1, roughness: 0.3 });
  const stick = (w0, wm, w1, y0, y1) => {
    const s = new THREE.Shape(),
      m = y0 + (y1 - y0) * 0.55;
    s.moveTo(-w0, y0 + 0.06);
    s.quadraticCurveTo(-w0, y0, 0, y0 - 0.03);
    s.quadraticCurveTo(w0, y0, w0, y0 + 0.06);
    s.bezierCurveTo(w0 * 0.8, y0 + 0.6, wm, m - 0.4, wm, m);
    s.lineTo(w1, y1);
    s.quadraticCurveTo(0, y1 + w1, -w1, y1);
    s.lineTo(-wm, m);
    s.bezierCurveTo(-wm, m - 0.4, -w0 * 0.8, y0 + 0.6, -w0, y0 + 0.06);
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.028,
      bevelEnabled: true,
      bevelSize: 0.01,
      bevelThickness: 0.01,
      bevelSegments: 2,
      curveSegments: 8,
    });
  };
  const ribs = new THREE.InstancedMesh(stick(0.055, 0.04, 0.03, -0.34, R0 + 0.5), wood, PLEATS + 1);
  ribs.castShadow = ribs.receiveShadow = true;
  ribs.frustumCulled = false;
  hinge.add(ribs);
  for (let i = 0; i <= PLEATS; i++)
    ribs.setColorAt(i, new THREE.Color().setScalar(0.86 + 0.14 * Math.abs(Math.sin(i * 7.3))));
  const guardG = stick(0.085, 0.078, 0.062, -0.4, R1 * 0.992),
    guards = [0, 1].map(() => {
      const m = new THREE.Mesh(guardG, wood);
      m.castShadow = m.receiveShadow = true;
      hinge.add(m);
      return m;
    });
  const rivet = new THREE.Group();
  {
    const petals = new THREE.InstancedMesh(new THREE.SphereGeometry(0.052, 20, 12), gold, 6),
      M = new THREE.Matrix4();
    for (let i = 0; i < 6; i++)
      petals.setMatrixAt(
        i,
        M.makeTranslation(
          0.078 * Math.cos((i * Math.PI) / 3),
          0.078 * Math.sin((i * Math.PI) / 3),
          0,
        ),
      );
    petals.castShadow = true;
    const c = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 24, 16),
      new THREE.MeshPhysicalMaterial({ color: "#f07f6a", roughness: 0.18, clearcoat: 1 }),
    );
    c.position.z = 0.04;
    rivet.add(petals, c);
    rivet.position.z = 0.96;
    root.add(rivet);
  }

  // ---- tassel: a cord on a verlet chain, a jade bead, and a skirt of silk strands
  const tassel = new THREE.Group();
  root.add(tassel);
  const cordMat = new THREE.MeshStandardMaterial({
      color: "#e2b45c",
      roughness: 0.5,
      metalness: 0.35,
    }),
    CN = 9,
    SEG = 0.105,
    chain = Array.from({ length: CN }, (_, i) => ({
      x: 0,
      y: -0.1 - i * SEG,
      px: 0,
      py: -0.1 - i * SEG,
    }));
  const ribbon = (n, k, mat) => {
    const g = new THREE.BufferGeometry(),
      idx = [];
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * k * 6), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * k * 6), 3));
    for (let s = 0; s < n; s++)
      for (let j = 0; j < k - 1; j++) {
        const a = (s * k + j) * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    g.setIndex(idx);
    const m = new THREE.Mesh(g, mat);
    m.frustumCulled = false;
    m.castShadow = true;
    tassel.add(m);
    return m;
  };
  const cord = ribbon(1, CN, cordMat),
    SN = hi ? 150 : 80,
    SK = 12,
    skirt = ribbon(
      SN,
      SK,
      new THREE.MeshPhysicalMaterial({
        color: "#ee6a55",
        roughness: 0.42,
        sheen: 1,
        sheenColor: new THREE.Color("#ffc2ae"),
        sheenRoughness: 0.3,
        side: 2,
      }),
    );
  const bead = new THREE.Mesh(
    new THREE.SphereGeometry(0.098, 32, 24),
    new THREE.MeshPhysicalMaterial({
      color: "#7fc4a2",
      roughness: 0.16,
      clearcoat: 1,
      sheen: 0.5,
      sheenColor: new THREE.Color("#e9ffef"),
    }),
  );
  const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.085, 8, 24), gold);
  bead.castShadow = cap.castShadow = true;
  tassel.add(bead, cap);
  const strand = Array.from({ length: SN }, (_, i) => {
    const a = i * 2.39996,
      q = Math.sqrt((i + 0.5) / SN);
    return { a, q, l: 0.92 + 0.13 * Math.sin(i * 12.9), p: i * 1.7 };
  });
  let tip = 0,
    tipV = 0;

  // ---- dragonfly: rests on a lotus, lifts off when something moves
  const fly = new THREE.Group(),
    wings = [];
  fan.add(fly);
  {
    const bm = new THREE.MeshPhysicalMaterial({
        color: "#1f6f73",
        roughness: 0.25,
        metalness: 0.35,
        clearcoat: 1,
      }),
      add = (g, m, x, y, z = 0, sx = 1, sy = 1) => {
        const q = new THREE.Mesh(g, m);
        q.position.set(x, y, z);
        q.scale.set(sx, sy, 1);
        q.castShadow = true;
        fly.add(q);
        return q;
      };
    const sph = new THREE.SphereGeometry(1, 20, 14);
    const ball = (x, y, a, b, m) => {
      const q = add(sph, m, x, y);
      q.scale.set(a, b, a * 0.9);
      return q;
    };
    const eye = new THREE.MeshPhysicalMaterial({ color: "#f0654f", roughness: 0.12, clearcoat: 1 });
    ball(0, 0.155, 0.034, 0.03, bm);
    ball(-0.027, 0.172, 0.025, 0.027, eye);
    ball(0.027, 0.172, 0.025, 0.027, eye);
    ball(0, 0.075, 0.042, 0.07, bm);
    for (let i = 0; i < 8; i++)
      ball(0, -0.015 - i * 0.052, 0.021 - i * 0.0009, 0.03, i === 7 ? eye : bm);
    const wm = new THREE.ShaderMaterial({
      transparent: true,
      side: 2,
      depthWrite: false,
      vertexShader:
        "varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader:
        `varying vec2 q; void main(){ float x=q.x/.40, y=q.y/.062; float v=min(abs(fract(q.x*34.+y*.8)-.5),abs(fract(y*2.2+x*.6)-.5)*.8); float vein=smoothstep(.10,.03,v);
        float lead=smoothstep(.55,.9,y), st=smoothstep(.05,.03,length(vec2((x-.86)*1.,(y-.42)*.14))); vec3 c=mix(vec3(.80,.95,.90),vec3(1.,.99,.94),x); c=mix(c,vec3(.10,.36,.37),max(vein*.55,lead*.6)); c=mix(c,vec3(.88,.32,.24),st);
        gl_FragColor=vec4(c,.40+.32*vein+.4*lead+st*.5); #include <colorspace_fragment>
        }`.replace(" #include", "\n#include"),
    });
    for (const [sx, y, a, k] of [
      [1, 0.095, 0.2, 1],
      [-1, 0.095, 0.2, 1],
      [1, 0.055, -0.24, 0.94],
      [-1, 0.055, -0.24, 0.94],
    ]) {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0);
      sh.bezierCurveTo(0.1, 0.05, 0.3, 0.075, 0.385, 0.035);
      sh.bezierCurveTo(0.42, 0.01, 0.38, -0.045, 0.28, -0.055);
      sh.bezierCurveTo(0.16, -0.065, 0.06, -0.03, 0, 0);
      const h = new THREE.Group(),
        w = new THREE.Mesh(new THREE.ShapeGeometry(sh, 16), wm);
      w.rotation.z = a;
      w.castShadow = false;
      h.position.set(0.02 * sx, y, 0.03);
      h.scale.set(sx * k, k, 1);
      h.add(w);
      fly.add(h);
      wings.push(h);
    }
  }
  const perch = [
      [-2.8, 2.26, 0.5],
      [3.06, 2.62, -0.55],
      [0.24, 4.02, 2.6],
    ],
    df = { x: -5.5, y: 6.5, vx: 0, vy: 0, z: 1.7, a: -2.2, at: -1, next: 0, t: 0, air: 1 };

  // ---- wall catches the shadow, page colour shows through
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(o.panel ? 60 : 12.6, o.panel ? 60 : 9.4),
    new THREE.ShadowMaterial({ color: "#16322f", opacity: 0.26 }),
  );
  wall.receiveShadow = true;
  if (!o.panel) wall.position.set(o.pivot[0], o.pivot[1] + 1.3, 0);
  scene.add(wall);
  if (o.panel) {
    const [x, y, w, h] = o.panel,
      m = new THREE.Mesh(
        slab(w, h, 0.2),
        new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9 }),
      );
    m.position.set(x, y, 0.08);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  }

  // ---- state
  let half = [1, 1],
    glint = -1,
    tier = 0,
    skip = false,
    odd = false,
    T = 0,
    target = o.fold,
    foldT = null,
    bloom = o.fold >= 1 ? 1 : 0,
    sw = 0,
    swV = 0,
    flap = 0,
    flapV = 0,
    edge = 0,
    edgeV = 0,
    beat = -1,
    from = 0,
    lag = 0,
    lagV = 0,
    extSwing = null,
    acc = 0,
    W = 0,
    H = 0,
    dead = false;
  const ptr = { x: 0, y: 0, on: false, wx: 0, wy: 0, vx: 0, still: 0 },
    M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    S3 = new THREE.Vector3(),
    V3 = new THREE.Vector3(),
    Z = new THREE.Vector3(0, 0, 1);
  // the tassel in the visitor's hand: x, y is where the cord's end is held
  const REST = -0.1 - (CN - 1) * SEG,
    pull = { on: false, x: 0, y: REST, gx: 0, gy: 0, down: 0, slack: 0 };
  const foldAt = (u) => ss(0, 1, (U.uFold.value * 1.42 - u) / 0.42);

  function sim(dt) {
    T += dt;
    P.uTime.value = T;
    if (foldT) {
      foldT.t += dt;
      const x = Math.min(1, foldT.t / foldT.d),
        e = x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
      U.uFold.value = foldT.a + (foldT.b - foldT.a) * (0.3 * x + 0.7 * e);
      if (x >= 1) {
        if (foldT.b >= 1) glint = 0;
        foldT = null;
        o.onFold && o.onFold(target);
      }
    }
    const F = U.uFold.value;
    bloom = Math.min(1, Math.max(0, bloom + dt * (F > 0.82 ? 0.42 : -1.2)));
    P.uBloom.value = bloom;
    if (glint >= 0) {
      glint += dt;
      U.uGlint.value = 1.25 - 1.55 * ss(0, 1.9, glint);
      if (glint > 1.9) {
        glint = -1;
        U.uGlint.value = -9;
      }
    }
    needle.visible = loose.visible = F > 0.001 && F < 0.999;
    // the fan is a spring; the silk edge is a softer spring chasing it
    let goal = 0.014 * Math.sin(T * 1.5);
    goal += Math.max(-0.05, Math.min(0.05, -ptr.vx * 0.006));
    // one unhurried sweep
    let aim = 0.035 + 0.03 * Math.sin(T * 1.15);
    if (beat >= 0) {
      beat += dt;
      aim = flick(beat) + from * (1 - ss(0, 1.1, beat));
      if (beat > BEAT_END) beat = -1;
    }
    if (pull.on) {
      // the fan answers the hand: down tips it forward, sideways leans it away
      pull.down = Math.max(0, Math.min(1, (REST - pull.y) / 1.5));
      aim = 0.035 + 0.62 * (1 - (1 - pull.down) ** 2);
      goal -= 0.15 * Math.max(-1, Math.min(1, pull.x / 1.6));
    }
    if (beat >= 0) {
      const n = flap + (aim - flap) * (1 - Math.exp(-dt * 40));
      flapV = (n - flap) / dt;
      flap = n;
    } else {
      flapV += ((aim - flap) * 70 - flapV * 12) * dt;
      flap += flapV * dt;
    }
    edgeV += ((flap - edge) * 260 - edgeV * 17) * dt;
    edge += edgeV * dt;
    U.uBend.value = Math.max(-0.55, Math.min(0.55, (edge - flap) * 1.15));
    goal += beat >= 0 ? 0.05 * (flap - 0.3) : 0;
    if (extSwing) {
      sw = extSwing[0];
      lag = extSwing[1];
    } else {
      swV += ((goal - sw) * 62 - swV * 10.5) * dt;
      sw += swV * dt;
      lagV += ((sw - lag) * 95 - lagV * 11) * dt;
      lag += lagV * dt;
    }
    U.uSwing.value = sw;
    U.uLag.value = lag;
    ptr.vx *= Math.exp(-dt * 6);
    const k = 1 - Math.exp(-dt * 7);
    U.uPoke.value.x += (ptr.x - U.uPoke.value.x) * k;
    U.uPoke.value.y += (ptr.y - U.uPoke.value.y) * k;
    U.uPoke.value.z += ((ptr.on ? 1 : 0) - U.uPoke.value.z) * k;
    shoal.step(dt, { x: ptr.x, y: ptr.y, on: ptr.on && F > 0.9 });
    // dragonfly
    df.t -= dt;
    const home = F > 0.97 && bloom > 0.55,
      busy =
        Math.abs(flapV) > 0.9 ||
        (ptr.on && df.at >= 0 && Math.hypot(ptr.x - df.x, ptr.y - df.y) < 0.55);
    if (df.at >= 0 && (busy || df.t < 0 || !home)) {
      df.next = (df.at + 1 + (Math.sin(T * 7) > 0 ? 1 : 0)) % 3;
      df.at = -1;
      df.t = 1.1;
    }
    {
      const p = perch[df.next];
      let tx = p[0],
        ty = p[1];
      if (!home) {
        tx = -6.5;
        ty = 6.5;
      } else if (df.at < 0 && df.t > 0) {
        tx = p[0] * 0.55 + 1.1 * Math.sin(T * 1.7);
        ty = p[1] * 0.6 + 1.9 + 0.3 * Math.sin(T * 2.9);
      }
      const dx = tx - df.x,
        dy = ty - df.y,
        d = Math.hypot(dx, dy);
      if (df.at >= 0) {
        df.x = tx;
        df.y = ty;
        df.vx = df.vy = 0;
      } else {
        const c = Math.min(1, 3.2 / (d + 0.001));
        df.vx += (dx * c * 7 - df.vx * 4.2 + Math.sin(T * 9) * 0.9) * dt;
        df.vy += (dy * c * 7 - df.vy * 4.2 + Math.cos(T * 7.3) * 0.9) * dt;
        df.x += df.vx * dt;
        df.y += df.vy * dt;
        if (home && df.t <= 0 && d < 0.06) {
          df.at = df.next;
          df.t = 4.5 + 2 * Math.sin(T);
        }
      }
      const sp = Math.hypot(df.vx, df.vy),
        want = df.at >= 0 || d < 0.5 ? p[2] : Math.atan2(-df.vx, df.vy),
        e = Math.atan2(Math.sin(want - df.a), Math.cos(want - df.a));
      df.a += e * (1 - Math.exp(-dt * (sp > 0.4 ? 5 : 3)));
      df.air += ((df.at >= 0 ? 0 : 1) - df.air) * (1 - Math.exp(-dt * 6));
    }
    // tassel
    const wind =
      0.55 * Math.sin(T * 1.1) + 0.35 * Math.sin(T * 2.3 + 1) + flapV * -0.35 - ptr.vx * 0.25;
    for (let i = 1; i < CN; i++) {
      const c = chain[i],
        vx = (c.x - c.px) * 0.975,
        vy = (c.y - c.py) * 0.985;
      c.px = c.x;
      c.py = c.y;
      c.x += vx + wind * dt * dt * 1.6;
      c.y += vy - 11 * dt * dt;
    }
    // drawn silk eases back to its own length, so letting go swings and never snaps
    pull.slack *= Math.exp(-dt * 8);
    const seg = SEG + pull.slack / (CN - 1);
    chain[0].x = Math.sin(-sw) * 0.1;
    chain[0].y = -0.1;
    for (let n = 0; n < 10; n++)
      for (let i = 1; i < CN; i++) {
        const a = chain[i - 1],
          b = chain[i],
          dx = b.x - a.x,
          dy = b.y - a.y,
          d = Math.hypot(dx, dy) || 1e-4,
          e = (d - seg) / d,
          wa = i === 1 ? 0 : 0.5;
        a.x += dx * e * wa;
        a.y += dy * e * wa;
        b.x -= dx * e * (1 - wa);
        b.y -= dy * e * (1 - wa);
        if (pull.on && i === CN - 1) {
          // held: the silk cord gives a little, less the further it is drawn
          const L = (CN - 1) * SEG,
            hx = pull.x,
            hy = pull.y + 0.1,
            far = Math.hypot(hx, hy) || 1e-4,
            k = far > L ? (L + 0.5 * (1 - Math.exp((L - far) / 0.7))) / far : 1;
          b.x = b.px = hx * k;
          b.y = b.py = hy * k - 0.1;
          pull.slack = Math.max(0, far * k - L);
        }
      }
    const c = chain[CN - 1],
      p = chain[CN - 2],
      ang = Math.atan2(c.x - p.x, -(c.y - p.y));
    tipV += ((ang - tip) * 30 - tipV * 3.4 + wind * 0.5) * dt;
    tip += tipV * dt;
  }
  const setV = (m, i, x, y, z, nx, w) => {
    const a = m.geometry.attributes.position.array,
      n = m.geometry.attributes.normal.array,
      k = i * 6;
    a[k] = x - w;
    a[k + 1] = y;
    a[k + 2] = z;
    a[k + 3] = x + w;
    a[k + 4] = y;
    a[k + 5] = z;
    n[k] = nx - 0.55;
    n[k + 1] = 0.1;
    n[k + 2] = 0.8;
    n[k + 3] = nx + 0.55;
    n[k + 4] = 0.1;
    n[k + 5] = 0.8;
  };
  function place() {
    for (let i = 0; i <= PLEATS; i++) {
      const u = i / PLEATS,
        g = ss(0.4, 0.95, foldAt(u)),
        a = (u - 0.5) * SPAN + sw;
      Q.setFromAxisAngle(Z, -a);
      const g1 = Math.max(g, 0.0001);
      M.compose(V3.set(0, 0, 0.3 + i * 0.0035), Q, S3.set(g1, g1, g1));
      ribs.setMatrixAt(i, M);
    }
    ribs.instanceMatrix.needsUpdate = true;
    guards.forEach((m, i) => {
      const g = Math.max(0.0001, ss(0.55, 1, foldAt(i)));
      m.rotation.z = -((i - 0.5) * SPAN + sw);
      m.position.z = i ? 0.86 : 0.28;
      m.scale.set(g, g, g);
    });
    const g = Math.max(0.0001, ss(0.04, 0.3, U.uFold.value));
    rivet.scale.setScalar(g);
    rivet.rotation.z = -sw - o.tilt;
    hinge.rotation.x = flap;
    tassel.scale.setScalar(g);
    tassel.position.z = 0.55;
    for (let i = 0; i < CN; i++) setV(cord, i, chain[i].x, chain[i].y, 0.02, 0, 0.013);
    const c = chain[CN - 1],
      pr = chain[CN - 2],
      a = Math.atan2(c.x - pr.x, -(c.y - pr.y)),
      dx = Math.sin(a),
      dy = -Math.cos(a);
    bead.position.set(c.x + dx * 0.06, c.y + dy * 0.06, 0.05);
    cap.position.set(c.x + dx * 0.25, c.y + dy * 0.25, 0.05);
    cap.rotation.z = a;
    const ox = c.x + dx * 0.33,
      oy = c.y + dy * 0.33;
    for (let s = 0; s < SN; s++) {
      const q = strand[s],
        sx = Math.cos(q.a) * q.q,
        sz = Math.sin(q.a) * q.q;
      let x = ox + sx * 0.05,
        y = oy,
        th = a + sx * 0.1;
      const L = (1.05 * q.l) / (SK - 1);
      for (let j = 0; j < SK; j++) {
        const f = j / (SK - 1);
        setV(
          skirt,
          s * SK + j,
          x,
          y,
          0.05 + sz * (0.05 + 0.07 * f),
          sx * 0.8,
          0.0085 * (1 - 0.45 * f),
        );
        th =
          a +
          (tip - a) * f * 1.5 +
          sx * (0.16 - 0.13 * f) +
          0.06 * f * Math.sin(T * 2.4 + q.p + f * 3);
        x += Math.sin(th) * L;
        y -= Math.cos(th) * L;
      }
    }
    P.uDrift.value.forEach((v, i) => {
      const k = i + 1,
        f = T * 0.05 + k * 0.173,
        a = ((f % 1) - 0.5) * SPAN * 1.04,
        r = 2.5 + 1.5 * ((k * 0.618) % 1) + 0.12 * Math.sin(T * 0.4 + k * 2),
        w = T * 0.22 * (k % 2 ? 1 : -1) + k * 2;
      v.set(r * Math.sin(a), r * Math.cos(a), Math.cos(w), Math.sin(w));
    });
    for (const m of [cord, skirt]) {
      m.geometry.attributes.position.needsUpdate = true;
      m.geometry.attributes.normal.needsUpdate = true;
    }
    for (let i = 0; i < KOI * SPINE; i++) P.uSpine.value[i].fromArray(shoal.spine, i * 2);
    P.uRipple.value.forEach((v, i) => v.fromArray(shoal.rip, i * 4));
    P.uFood.value.forEach((v, i) => v.fromArray(shoal.fd, i * 3));
  }
  const placeFly = () => {
    fly.visible = df.y < 6.3;
    {
      const a = flap * (1 - df.air),
        z = 1.12 + 0.55 * df.air;
      fly.position.set(
        df.x,
        df.y * Math.cos(a) - z * Math.sin(a),
        df.y * Math.sin(a) + z * Math.cos(a),
      );
      fly.rotation.set(a, 0, df.a);
    }
    const s = 1.12 + 0.16 * df.air;
    fly.scale.set(s, s, s);
    wings.forEach((w, i) => {
      const lazy = 0.16 + 0.22 * Math.max(0, Math.sin(T * 1.6)) ** 8,
        beat = 0.25 + 0.85 * Math.sin(T * 88 + (i > 1 ? 2.2 : 0));
      w.rotation.y = -(lazy + (beat - lazy) * df.air) * Math.sign(w.scale.x);
    });
  };
  function render() {
    place();
    placeFly();
    odd = !odd;
    if (U.uFold.value > 0.001 && !(skip && odd)) {
      gl.setRenderTarget(rt);
      gl.render(pondScene, pondCam);
      gl.setRenderTarget(null);
    }
    gl.render(scene, cam);
  }
  function step(dt) {
    acc += Math.min(dt, 0.1);
    const h = 1 / 120;
    while (acc >= h - 1e-6) {
      sim(h);
      acc -= h;
    }
  }
  function resize() {
    const w = o.width || canvas.clientWidth || 1,
      h = o.height || canvas.clientHeight || 1;
    if (w === W && h === H) return;
    W = w;
    H = h;
    gl.setPixelRatio(o.width ? o.dpr : Math.min(window.devicePixelRatio || 1, o.dpr));
    gl.setSize(w, h, false);
    const s = Math.max(o.view[0] / w, o.view[1] / h) / 2;
    half = [w * s, h * s];
    cam.aspect = w / h;
    cam.fov = (2 * Math.atan((h * s) / DIST) * 180) / Math.PI;
    cam.updateProjectionMatrix();
    const c = key.shadow.camera,
      e = Math.min(6.9, Math.max(o.view[0], o.view[1]) * 0.56);
    c.left = -e;
    c.right = e;
    c.top = e;
    c.bottom = -e;
    c.near = 1;
    c.far = 40;
    c.updateProjectionMatrix();
  }
  const toRoot = (e) => {
    const b = canvas.getBoundingClientRect(),
      p = (DIST - 0.4) / DIST;
    return [
      (((e.clientX - b.left) / b.width) * 2 - 1) * half[0] * p - o.pivot[0],
      (1 - ((e.clientY - b.top) / b.height) * 2) * half[1] * p - o.pivot[1],
    ];
  };
  const onTassel = (e) => {
    const [x, y] = toRoot(e),
      c = chain[CN - 1],
      wide = e.pointerType === "mouse" ? 0.3 : 0.55;
    return y < -0.25 && y > c.y - 1.55 && Math.abs(x - c.x * Math.min(1, y / c.y)) < wide;
  };
  const toFan = (e) => {
    const [x, y] = toRoot(e),
      a = -(-o.tilt - sw),
      c = Math.cos(a),
      s = Math.sin(a);
    return [x * c - y * s, x * s + y * c];
  };

  const api = {
    get folded() {
      return target === 1;
    },
    get time() {
      return T;
    },
    get tier() {
      return tier;
    },
    shoal,
    fold(to = target ? 0 : 1, d = 3.6) {
      target = to;
      foldT = { t: 0, d, a: U.uFold.value, b: to };
    },
    swing() {
      if (beat < 0) {
        beat = 0;
        from = flap - KEYS[0][1];
        shoal.startle();
      }
    },
    get flap() {
      return flap;
    },
    feed(x, y) {
      if (x === undefined) {
        const a = (Math.random() - 0.5) * 1.5,
          r = 2.7 + Math.random() * 1.1;
        x = r * Math.sin(a);
        y = r * Math.cos(a);
      }
      shoal.feed(x, y);
    },
    set({ fold, swing, bloom: b }) {
      if (fold !== undefined) {
        U.uFold.value = fold;
        target = fold > 0.5 ? 1 : 0;
        foldT = null;
      }
      if (swing) extSwing = swing;
      if (b !== undefined) bloom = b;
    },
    step,
    render,
    resize,
    gl,
    scene,
    key,
    /** What is under a pointer: the "water", the "tassel", or nothing. */
    at(e) {
      if (pull.on || (onTassel(e) && !still())) return "tassel";
      const [x, y] = toFan(e);
      return target && shoal.inPond(x, y) ? "water" : null;
    },
    /** Where the fan hangs and how much is in view, in fan units. */
    frame(view, pivot) {
      o.view = view;
      o.pivot = pivot;
      root.position.set(pivot[0], pivot[1], 0);
      wall.position.set(pivot[0], pivot[1] + 1.3, 0);
      W = 0;
    },
    pause(on) {
      paused = on;
      wake();
    },
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      io && io.disconnect();
      ro && ro.disconnect();
      mq && mq.removeEventListener("change", onMq);
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", drop);
      canvas.removeEventListener("touchstart", hold);
      scene.traverse((m) => {
        m.geometry && m.geometry.dispose();
        m.material && m.material.dispose();
      });
      rt.dispose();
      pm.dispose();
      gl.dispose();
    },
  };
  let raf = 0,
    io,
    ro,
    mq,
    last = 0,
    seen = true,
    paused = false,
    dn = null;
  const move = (e) => {
    if (pull.on) {
      const [hx, hy] = toRoot(e);
      pull.x = hx - pull.gx;
      pull.y = hy - pull.gy;
      return;
    }
    const [x, y] = toFan(e);
    ptr.vx += (e.movementX || 0) * 0.09;
    ptr.x = x;
    ptr.y = y;
    ptr.on = e.pointerType !== "touch" || !!dn;
    if (still()) return;
    canvas.style.cursor = onTassel(e) ? "grab" : target && shoal.inPond(x, y) ? "pointer" : "";
  };
  const leave = () => {
      ptr.on = false;
    },
    down = (e) => {
      dn = [e.clientX, e.clientY];
      if (still() || paused || !onTassel(e)) return;
      const [x, y] = toRoot(e),
        c = chain[CN - 1];
      pull.gx = x - c.x;
      pull.gy = y - c.y;
      pull.x = c.x;
      pull.y = c.y;
      pull.on = true;
      beat = -1;
      ptr.on = false;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    },
    drop = () => {
      if (!pull.on) return false;
      pull.on = false;
      canvas.style.cursor = "";
      if (pull.down > 0.3) {
        flapV -= 1.6 * pull.down;
        shoal.startle();
      }
      return true;
    },
    // a finger on the tassel pulls it; anywhere else it scrolls the page
    hold = (e) => {
      const t = e.touches[0];
      if (!still() && !paused && t && onTassel({ clientX: t.clientX, clientY: t.clientY }))
        e.preventDefault();
    };
  const up = (e) => {
    const tap = dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 8;
    if (drop()) {
      if (tap) api.swing();
      dn = null;
      return;
    }
    if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 8) {
      const [x, y] = toFan(e);
      if (target && U.uFold.value > 0.95 && shoal.inPond(x, y, 0.2)) {
        shoal.feed(x, y);
        if (still()) settle();
      }
    }
    dn = null;
    if (e.pointerType === "touch") ptr.on = false;
  };
  const still = () => mq && mq.matches;
  // reduced motion: no loop at all; each action jumps to a finished, settled picture
  const settle = () => {
    U.uFold.value = target;
    foldT = null;
    bloom = target;
    for (let i = 0; i < 180; i++) sim(1 / 60);
    resize();
    render();
    o.onFold && o.onFold(target);
  };
  // slow machine: first soften pixels, then the pond; never flips back, so it can't pump
  let slow = 0,
    warm = 0;
  const govern = (dt) => {
    if (++warm < 40 || dt > 0.2) return;
    slow = slow * 0.95 + (dt > 1 / 45 ? 0.05 : 0);
    if (slow > 0.6 && tier < 3) {
      tier++;
      slow = 0;
      warm = 0;
      if (tier === 2) skip = true;
      else {
        o.dpr = tier === 1 ? 1.5 : 1.15;
        W = 0;
      }
    }
  };
  const loop = (now) => {
    raf = 0;
    if (dead || still()) return;
    const dt = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    govern(dt);
    resize();
    step(dt);
    render();
    if (seen && !paused && !document.hidden) raf = requestAnimationFrame(loop);
  };
  const wake = () => {
    last = 0;
    if (!dead && !raf && seen && !paused && !document.hidden) {
      if (still()) settle();
      else raf = requestAnimationFrame(loop);
    }
  };
  const onMq = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    wake();
  };
  resize();
  if (!o.manual) {
    mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", onMq);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", drop);
    canvas.addEventListener("touchstart", hold, { passive: false });
    io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake();
    });
    io.observe(canvas);
    ro = new ResizeObserver(() => {
      if (still()) settle();
    });
    ro.observe(canvas);
    document.addEventListener("visibilitychange", wake);
    const f = api.fold;
    api.fold = (...a) => {
      f(...a);
      if (still()) settle();
    };
    const g = api.feed;
    api.feed = (...a) => {
      g(...a);
      if (still()) settle();
    };
  }
  return api;
}
