import {
  BufferAttribute,
  BufferGeometry,
  CustomBlending,
  Color,
  DoubleSide,
  Group,
  Mesh,
  OneFactor,
  PlaneGeometry,
  Points,
  PointLight,
  ShaderMaterial,
  Vector3,
  type Scene,
} from "three";

export type EntryVortex = Readonly<{
  group: Group;
  beacons: () => readonly { world: Vector3; intensity: number; color: Color }[];
  setLightDepth: (depth: number) => void;
  setThresholdDepth: (depth: number) => void;
  set: (time: number, presence: number, reveal: number, journey: number) => void;
  dispose: () => void;
}>;

/* Unequal overlapping veils flow around a drifting dark eye.
 * Their broad bodies and fine inner wisps evolve independently of rotation. */
const FLOW = /* glsl */ `
  uniform float uTime,uJourney,uPresence,uReveal,uGather,uRadius,uStretch,uPixelRatio,uThreshold;
  float phase(float arm){
    if(arm<0.5)return -0.41;
    if(arm<1.5)return 3.55;
    if(arm<2.5)return 4.9;
    if(arm<3.5)return 1.05;
    return 2.25;
  }
  float span(float arm){
    if(arm<0.5)return 3.1;
    if(arm<1.5)return 2.85;
    if(arm<2.5)return 3.45;
    if(arm<3.5)return 3.8;
    return 2.65;
  }
  vec3 strand(float u,float arm,float spread){
    float inhale=sin(3.14159*smoothstep(3.55,4.2,uJourney))*0.06;
    float inner=mix(0.26+sin(arm*3.7)*0.055-inhale,0.87,uReveal);
    float r=mix(inner,0.98,pow(u,0.72));
    r+=sin(u*11.0-uTime*1.5+arm)*0.025*sin(u*3.14159);
    float bend=span(arm)+sin(uTime*0.7+arm)*0.36;
    bend+=sin(uTime*1.1+arm*2.7)*0.18;
    float angle=phase(arm)-uTime*0.64-(1.0-u)*mix(bend,0.9,uReveal);
    angle+=(sin(u*8.0-uTime*1.2+arm*2.0)*0.09+sin(u*18.0-uTime*2.2+arm*4.0)*0.025)*(1.0-uReveal)+spread;
    vec2 eye=vec2(0.07+sin(uTime*0.83)*0.035,-0.025+cos(uTime*0.61)*0.025);
    vec2 p=vec2(cos(angle)*r,sin(angle)*r);
    p+=eye*(1.0-u)*(1.0-uReveal);
    return vec3(p.x*uRadius,p.y*uRadius*uStretch,
      -0.12-3.2*pow(1.0-u,1.35)-0.12*sin(u*6.28318+arm)*(1.0-u));
  }
  vec3 entrance(float side){
    return vec3(side*0.34*uRadius,-0.50*uRadius*uStretch,uThreshold);
  }
  vec3 feed(float travel,float side,float lane){
    float arm=side<0.0 ? 1.0:0.0;
    if(travel<=1.0){
      // First cross the viewer-facing opening, safely inside both jambs.
      float u=clamp(travel,0.0,1.0),v=1.0-u;
      vec3 a=vec3(side*(8.0+lane*0.3),0.30+lane*0.12,21.0);
      vec3 b=vec3(side*4.8,-3.1+lane*0.15,15.0);
      vec3 c=vec3(side*1.05,-1.1+lane*0.04,uThreshold+4.0);
      vec3 d=entrance(side);
      vec3 p=a*v*v*v+3.0*b*v*v*u+3.0*c*v*u*u+d*u*u*u;
      float wave=pow(sin(u*3.14159),2.0);
      p.y+=sin(u*7.85+lane*0.7)*0.85*wave;
      p.x+=sin(u*8.0-uJourney*1.1+lane*1.7)*0.35*wave;
      p.y+=sin(u*11.0-uJourney*1.4+lane*2.0)*0.13*wave;
      return p;
    }
    if(travel<1.45){
      // Only after entering does the current curl through the throat and
      // join the winding flow on the far side of the opening.
      float u=(travel-1.0)/0.45,v=1.0-u;
      vec3 a=entrance(side);
      vec3 d=strand(0.65,arm,0.0);
      vec3 tangent=normalize(d-strand(0.645,arm,0.0));
      vec3 approachControl=vec3(side*1.05,-1.1+lane*0.04,uThreshold+4.0);
      vec3 b=a+(a-approachControl)*0.45;
      vec3 c=d+tangent*0.6;c.z=d.z+0.6;
      vec3 p=a*v*v*v+3.0*b*v*v*u+3.0*c*v*u*u+d*u*u*u;
      p.y+=pow(sin(u*3.14159),2.0)*lane*0.035;
      return p;
    }
    float turn=travel-1.45;
    return strand(0.65*exp(-turn*0.9),arm,lane*0.018*smoothstep(0.0,0.2,turn));
  }

`;
const LIGHT = {
  transparent: true,
  depthTest: true,
  depthWrite: false,
  toneMapped: false,
  blending: CustomBlending,
  blendSrc: OneFactor,
  blendDst: OneFactor,
  blendSrcAlpha: OneFactor,
  blendDstAlpha: OneFactor,
} as const;
const MIST = /* glsl */ `
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
  }
  float mist(vec2 p){return noise(p)*0.57+noise(p*2.07+4.7)*0.28+noise(p*4.13-3.1)*0.15;}
`;
const FRAGMENT = /* glsl */ `
  uniform float uTime,uPresence,uGather;
  varying float vAcross,vAlong,vArm;
  ${MIST}
  void main(){
    float front=smoothstep(1.0-uGather-0.2,1.0-uGather,vAlong);
    float n=mist(vec2(vAlong*10.0-uTime*1.2,vAcross*2.8+vArm*9.0));
    float drift=mist(vec2(vAlong*23.0-uTime*1.8,vAcross*5.0+vArm*7.0));
    float across=vAcross+(n-0.5)*0.5;
    float packet=0.5+0.5*sin(vAlong*8.0+uTime*2.0+vArm*1.9);
    float division=smoothstep(0.25,0.65,packet)*sin(vAlong*3.14159)*0.36;
    float feather=exp(-pow(across+division,2.0)*4.0);
    feather+=exp(-pow((across-division*1.4)/0.42,2.0))*division*0.8;
    float fibres=pow(0.5+0.5*sin(across*42.0+n*9.0+vAlong*7.0-uTime*2.1),9.0);
    float lip=exp(-pow((across+0.28+sin(vAlong*13.0-uTime)*0.035)/0.065,2.0));
    float ends=smoothstep(0.0,0.16,vAlong)*(1.0-smoothstep(0.94,1.0,vAlong));
    float edge=1.0-smoothstep(0.65,1.0,abs(vAcross));
    float body=(feather*(0.045+n*0.20+fibres*0.085)+lip*0.07)
      *(0.22+drift*0.9)*(0.35+0.65*smoothstep(0.05,0.8,packet))*1.45
      *edge*ends*front*uPresence;
    body*=0.85+0.15*sin(vArm*2.7+1.0);
    vec3 tint=mix(vec3(0.96,0.59,0.19),vec3(0.12,0.70,0.93),step(0.5,mod(vArm,2.0)));
    tint=mix(tint,vec3(0.93,0.90,0.98),lip*0.18);
    vec3 c=tint*body;
    gl_FragColor=vec4(c,0.0);
    #include <colorspace_fragment>
    gl_FragColor.a=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));
  }
`;

export function createEntryVortex(scene: Scene, compact: boolean): EntryVortex {
  const group = new Group();
  group.name = "fed-vortex-behind-arch";
  scene.add(group);
  const uniforms = {
    uTime: { value: 0 },
    uJourney: { value: 0 },
    uPresence: { value: 0 },
    uReveal: { value: 0 },
    uGather: { value: 0 },
    uRadius: { value: 1.3 },
    uStretch: { value: 1.6 },
    uPixelRatio: { value: 1 },
    uThreshold: { value: 3.2 },
  };
  let lightDepth = 0.33;
  // Always present, so animated currents never change the scene's light count.
  const currentLights = [0xffdaa1, 0x8edcff].map((colour, arm) => {
    const light = new PointLight(colour, 0, 12, 2);
    group.add(light);
    return { arm, light, beacon: { world: new Vector3(), intensity: 0, color: light.color } };
  });
  const materials: ShaderMaterial[] = [];
  const geometries: BufferGeometry[] = [];
  const ribbonGeometry = (arms: number, segments: number) => {
    const vertices: number[] = [],
      indices: number[] = [];
    for (let arm = 0; arm < arms; arm++) {
      const base = vertices.length / 3;
      for (let k = 0; k <= segments; k++) {
        vertices.push(k / segments, -1, arm, k / segments, 1, arm);
        if (k < segments) {
          const i = base + k * 2;
          indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
        }
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(vertices), 3));
    geometry.setIndex(indices);
    geometries.push(geometry);
    return geometry;
  };
  const material = (vertexShader: string, fragmentShader: string) => {
    const result = new ShaderMaterial({
      uniforms,
      ...LIGHT,
      side: DoubleSide,
      vertexShader,
      fragmentShader,
    });
    materials.push(result);
    return result;
  };
  const ribbons = new Mesh(
    ribbonGeometry(5, 220),
    material(
      /* glsl */ `
    ${FLOW}
    varying float vAcross,vAlong,vArm;
    void main(){
      float u=position.x,arm=position.z;
      vec3 p=strand(u,arm,0.0),next=strand(min(0.9999,u+0.001),arm,0.0);
      vec2 tangent=normalize(next.xy-p.xy+vec2(0.000001));
      float width=uRadius*(0.012+0.31*pow(u,0.8))*(0.75+0.25*sin(arm*3.1+0.8));
      width*=0.75+0.25*sin(u*14.0-uTime*1.8+arm);
      width*=0.7+0.3*sin(u*6.0+uTime*1.3+arm*2.2);
      p.xy+=vec2(-tangent.y,tangent.x)*position.y*width;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
      vAcross=position.y;vAlong=u;vArm=arm;
    }
  `,
      FRAGMENT,
    ),
  );
  ribbons.frustumCulled = false;
  ribbons.renderOrder = 12;
  group.add(ribbons);

  // Diffuse atmosphere supports the curved 3D ribbons without drawing a second swirl.
  const hazeGeometry = new PlaneGeometry(2.6, 4.16);
  geometries.push(hazeGeometry);
  const haze = new Mesh(
    hazeGeometry,
    material(
      /* glsl */ `
    varying vec2 vUv;
    void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
  `,
      /* glsl */ `
    ${FLOW}
    varying vec2 vUv;
    ${MIST}
    void main(){
      vec2 p=(vUv-0.5)*2.0;
      float r=length(p),theta=atan(p.y,p.x);
      float inner=mix(0.30,0.86,uReveal);
      float edge=smoothstep(inner,inner+0.15,r)*(1.0-smoothstep(0.80,1.0,r));
      float n=mist(vec2(r*8.0-uTime*0.8,sin(theta)*2.0+cos(theta)*3.0));
      vec3 colour=vec3(0.38,0.39,0.62)*edge*(0.008+n*0.016)*uPresence*(1.0-uReveal*0.6);
      gl_FragColor=vec4(colour,0.0);
      #include <colorspace_fragment>
      gl_FragColor.a=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));
    }
  `,
    ),
  );
  haze.frustumCulled = false;
  haze.position.z = -0.42;
  haze.renderOrder = 11;
  group.add(haze);

  let randomState = 1783;
  const random = () => {
    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
    return randomState / 4294967296;
  };
  const pointGeometry = (count: number, feeder: boolean) => {
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      seeds[i * 4] = feeder ? (i % 2 === 0 ? -1 : 1) : Math.floor(random() * 5);
      seeds[i * 4 + 1] = (random() + random() + random() - 1.5) * 0.13;
      seeds[i * 4 + 2] = random();
      seeds[i * 4 + 3] = random();
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute("aSeed", new BufferAttribute(seeds, 4));
    geometries.push(geometry);
    return geometry;
  };
  const pointFragment = /* glsl */ `
    varying float vAlpha,vHeat;
    void main(){
      float r=length(gl_PointCoord-0.5);if(r>0.5)discard;
      float glow=pow(1.0-smoothstep(0.04,0.5,r),1.5);
      vec3 c=mix(vec3(0.61,0.43,0.96),vec3(0.97,0.94,1.0),vHeat)*glow*vAlpha;
      gl_FragColor=vec4(c,0.0);
      #include <colorspace_fragment>
      gl_FragColor.a=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));
    }
  `;
  const dust = new Points(
    pointGeometry(compact ? 2200 : 4500, false),
    material(
      /* glsl */ `
    ${FLOW}
    attribute vec4 aSeed;varying float vAlpha,vHeat;
    void main(){
      float u=fract(aSeed.z-uTime*0.28);
      vec3 p=strand(u,aSeed.x,aSeed.y);
      p.xy+=vec2(sin(aSeed.z*231.0+uTime),cos(aSeed.z*181.0-uTime))*0.018;
      vec4 view=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*view;
      gl_PointSize=(0.7+pow(aSeed.w,3.0)*2.2)*uPixelRatio*clamp(12.0/max(0.2,-view.z),0.55,2.2);
      vAlpha=(0.003+aSeed.w*0.012)*(1.0-smoothstep(0.9,1.0,u))*uPresence
        *smoothstep(1.0-uGather-0.2,1.0-uGather,u);
      vHeat=aSeed.w;
    }
  `,
      pointFragment,
    ),
  );
  dust.frustumCulled = false;
  dust.renderOrder = 13;
  group.add(dust);

  // Loose sparks retain the released current around the gate after the
  // incoming ribbons have wound into its opening.
  const motes = new Points(
    pointGeometry(compact ? 120 : 260, false),
    material(
      /* glsl */ `
    ${FLOW}
    attribute vec4 aSeed;varying float vAlpha,vHeat;
    void main(){
      float angle=aSeed.z*6.283185;
      float radius=1.45+aSeed.w*2.6;
      vec3 p=vec3(cos(angle)*radius,sin(angle)*radius*1.1,-1.0+aSeed.y*16.0);
      p.x+=sin(uJourney*0.5+aSeed.w*31.0)*0.18;
      p.y+=sin(uJourney*0.65+aSeed.z*21.0)*0.2;
      vec4 view=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*view;
      gl_PointSize=(1.0+aSeed.w*aSeed.w*3.5)*uPixelRatio*clamp(15.0/max(0.5,-view.z),0.5,2.0);
      float twinkle=0.4+0.6*pow(0.5+0.5*sin(uJourney*2.0+aSeed.z*39.0),3.0);
      vAlpha=uPresence*twinkle*(0.12+aSeed.w*0.3);
      vHeat=aSeed.w;
    }
  `,
      pointFragment,
    ),
  );
  motes.frustumCulled = false;
  motes.renderOrder = 13;
  group.add(motes);

  // Two approaching currents run through the bridge in 3D, then continue
  // around the same oval behind the stone instead of disappearing on contact.
  const incoming = new Points(
    pointGeometry(compact ? 700 : 1400, true),
    material(
      /* glsl */ `
    ${FLOW}
    attribute vec4 aSeed;varying float vAlpha,vHeat;
    void main(){
      float depart=0.12+aSeed.z*0.95+(aSeed.x>0.0 ? 0.12:0.0);
      float travel=(uJourney-depart)/(1.25+aSeed.w*0.22);
      vec3 p=feed(travel,aSeed.x,aSeed.y);
      float scatter=(0.025+0.5*pow(aSeed.w,5.0))*mix(1.0,0.35,smoothstep(0.7,1.1,travel));
      p.xy+=vec2(sin(aSeed.z*243.0),cos(aSeed.z*177.0))*scatter;
      vec4 view=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*view;
      float alive=step(0.0,travel)*(1.0-smoothstep(1.55,2.1,travel));
      gl_PointSize=(1.0+pow(aSeed.w,4.0)*3.3)*uPixelRatio*clamp(10.0/max(0.25,-view.z),0.6,2.8);
      vAlpha=(0.09+aSeed.w*0.32)*alive;vHeat=aSeed.w;
    }
  `,
      pointFragment,
    ),
  );
  incoming.frustumCulled = false;
  incoming.renderOrder = 14;
  group.add(incoming);
  const incomingRibbons = new Mesh(
    ribbonGeometry(8, 160),
    material(
      /* glsl */ `
    ${FLOW}
    varying float vAcross,vTrail,vTravel,vSide;
    void main(){
      float side=position.z<4.0 ? -1.0:1.0;
      float lane=mod(position.z,4.0);
      float head=(uJourney-0.13-(side>0.0?0.12:0.0))/1.1;
      float travel=head-(1.0-position.x)*0.63;
      vec3 p=feed(travel,side,lane*0.48);
      vec3 q=feed(travel+0.002,side,lane*0.48);
      vec4 view=modelViewMatrix*vec4(p,1.0),next=modelViewMatrix*vec4(q,1.0);
      vec2 projected=next.xy/max(0.01,-next.z)-view.xy/max(0.01,-view.z);
      vec2 tangent=normalize(projected+vec2(0.000001));
      float width=(lane<0.5 ? 0.65:0.11)*pow(max(0.01,sin(position.x*3.14159)),0.65);
      view.xy+=vec2(-tangent.y,tangent.x)*position.y*width*mix(1.0,0.05,smoothstep(0.65,1.05,travel))*smoothstep(0.0002,0.003,length(projected)*max(0.5,-view.z));
      gl_Position=projectionMatrix*view;
      vAcross=position.y;vTrail=position.x;vTravel=travel;vSide=side;
    }
  `,
      /* glsl */ `
    uniform float uJourney;
    varying float vAcross,vTrail,vTravel,vSide;
    void main(){
      float alive=step(0.0,vTravel)*(1.0-smoothstep(1.1,1.65,vTravel));
      float fibres=pow(0.5+0.5*sin(vAcross*38.0+sin(vTrail*15.0-uJourney*3.0)*2.0),8.0);
      float light=(exp(-vAcross*vAcross*3.0)*(0.18+fibres*0.16)+exp(-vAcross*vAcross*100.0)*0.15)
        *pow(sin(vTrail*3.14159),0.6)*alive;
      vec3 tint=vSide<0.0 ? vec3(0.57,0.81,1.0):vec3(0.92,0.73,0.51);
      vec3 c=tint*light;gl_FragColor=vec4(c,0.0);
      #include <colorspace_fragment>
      gl_FragColor.a=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));
    }
  `,
    ),
  );
  incomingRibbons.frustumCulled = false;
  incomingRibbons.renderOrder = 14;
  group.add(incomingRibbons);
  dust.onBeforeRender = (renderer) => {
    uniforms.uPixelRatio.value = renderer.getPixelRatio();
  };
  group.visible = false;
  return {
    group,
    setThresholdDepth: (depth) => {
      uniforms.uThreshold.value = depth;
    },
    setLightDepth: (depth) => {
      lightDepth = depth;
    },
    beacons: () =>
      currentLights.map(({ light, beacon }) => {
        light.getWorldPosition(beacon.world);
        return beacon;
      }),
    set: (time, presence, reveal, journey) => {
      group.visible = presence > 0.001 || (journey > 0.05 && journey < 4.8);
      uniforms.uTime.value = time;
      uniforms.uJourney.value = journey;
      uniforms.uPresence.value = presence;
      uniforms.uReveal.value = reveal;
      uniforms.uGather.value = Math.min(1, Math.max(0, time / 1.0));
      currentLights.forEach(({ arm, light, beacon }) => {
        // Sample exactly the outer endpoint used by strand(1, arm, 0).
        const angle =
          (arm === 0 ? -0.41 : 3.55) -
          time * 0.64 +
          (Math.sin(8 - time * 1.2 + arm * 2) * 0.09 +
            Math.sin(18 - time * 2.2 + arm * 4) * 0.025) *
            (1 - reveal);
        light.position.set(
          Math.cos(angle) * 0.98 * 1.3,
          Math.sin(angle) * 0.98 * 1.3 * 1.6,
          lightDepth,
        );
        const packet = 0.5 + 0.5 * Math.sin(0.86 * 8 + time * 2 + arm * 1.9);
        const level = presence * (0.35 + packet * 0.65);
        light.intensity = level * 7.5;
        beacon.intensity = level * 2.2;
      });
      materials.forEach((m) => {
        m.uniformsNeedUpdate = true;
      });
    },
    dispose: () => {
      scene.remove(group);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
