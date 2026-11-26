import {
  BufferAttribute,
  BufferGeometry,
  CustomBlending,
  DoubleSide,
  Group,
  Mesh,
  OneFactor,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  type Scene,
} from "three";

export type EntryVortex = Readonly<{
  group: Group;
  set: (time: number, presence: number, reveal: number, journey: number) => void;
  dispose: () => void;
}>;

/* Unequal overlapping veils flow around a drifting dark eye.
 * Their broad bodies and fine inner wisps evolve independently of rotation. */
const FLOW = /* glsl */ `
  uniform float uTime,uJourney,uPresence,uReveal,uGather,uRadius,uStretch,uPixelRatio;
  float phase(float arm){
    if(arm<0.5)return -0.41;
    if(arm<1.5)return 3.55;
    if(arm<2.5)return 4.45;
    if(arm<3.5)return 1.05;
    return 5.4;
  }
  float span(float arm){
    if(arm<0.5)return 3.1;
    if(arm<1.5)return 2.85;
    if(arm<2.5)return 3.45;
    if(arm<3.5)return 3.8;
    return 2.65;
  }
  vec3 strand(float u,float arm,float spread){
    float inner=mix(0.28,0.77,uReveal);
    float r=mix(inner,0.98,pow(u,0.72));
    float angle=phase(arm)-uTime*0.72-(1.0-u)*mix(span(arm),1.7,uReveal);
    angle+=sin(u*9.0-uTime*0.8+arm)*0.018+spread;
    return vec3(cos(angle)*r*uRadius,sin(angle)*r*uRadius*uStretch,
      -0.15-2.2*pow(1.0-u,1.4)-0.06*sin(u*3.14159+arm));
  }
  vec3 mouth(float side){
    float angle=phase(side<0.0 ? 1.0:0.0)-uTime*0.72;
    return vec3(cos(angle)*0.96*uRadius,sin(angle)*0.96*uRadius*uStretch,-0.12);
  }
  vec3 feed(float travel,float side,float lane){
    if(travel<=1.0){
      float u=clamp(travel,0.0,1.0),v=1.0-u;
      vec3 a=vec3(side*(8.0+lane*0.3),0.30+lane*0.12,21.0);
      vec3 b=vec3(side*4.8,-3.1+lane*0.15,15.0);
      vec3 c=vec3(side*1.85,-1.3+lane*0.09,4.6);
      vec3 d=mouth(side);
      vec3 p=a*v*v*v+3.0*b*v*v*u+3.0*c*v*u*u+d*u*u*u;
      p.y+=sin(u*7.85+lane*0.7)*0.85*sin(u*3.14159);
      p.x+=sin(u*8.0-uJourney*1.1+lane*1.7)*0.35*sin(u*3.14159);
      p.y+=sin(u*11.0-uJourney*1.4+lane*2.0)*0.13*sin(u*3.14159);
      return p;
    }
    float age=travel-1.0;
    float angle=phase(side<0.0 ? 1.0:0.0)-uTime*0.72-age*2.5;
    float r=0.96*exp(-age*0.8);
    return vec3(cos(angle)*r*uRadius,sin(angle)*r*uRadius*uStretch,-0.12-age*0.45);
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
const FRAGMENT = /* glsl */ `
  uniform float uTime,uJourney,uPresence,uGather;
  varying float vAcross,vAlong,vArm;
  void main(){
    float front=smoothstep(1.0-uGather-0.2,1.0-uGather,vAlong);
    float feather=exp(-vAcross*vAcross*4.0);
    float curve=vAcross+sin(vAlong*24.0-uTime*1.6+vArm)*0.12;
    float fibre=exp(-curve*curve*85.0);
    float ends=smoothstep(0.0,0.09,vAlong)*(1.0-smoothstep(0.94,1.0,vAlong));
    float primary=vArm<1.5 ? 1.0 : 0.55;
    float threads=pow(0.5+0.5*sin(vAcross*28.0+vAlong*9.0-uTime*3.0),6.0)*feather;
    float edge=1.0-smoothstep(0.65,1.0,abs(vAcross));
    float body=(feather*0.025+fibre*0.025+threads*0.015)*edge*ends*front*uPresence*primary;
    body*=0.88+0.12*sin(vAlong*35.0-uTime*2.8+vArm);
    vec3 tint=mix(vec3(0.52,0.32,0.93),vec3(0.76,0.83,1.0),step(0.5,mod(vArm,2.0)));
    vec3 c=mix(tint,vec3(0.94,0.90,1.0),fibre*0.20)*body;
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
    uLayers: { value: compact ? 1 : 2 },
  };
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
      float primary=arm<1.5 ? 1.0 : 0.65;
      float width=uRadius*(0.014+0.34*pow(u,0.7)*(1.15-0.5*u))*primary;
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

  // Advected mist is the body of the vortex; mesh strands only catch highlights.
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
    uniform float uLayers;
    varying vec2 vUv;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
    }
    float mist(vec2 p){return noise(p)*0.57+noise(p*2.07+4.7)*0.28+noise(p*4.13-3.1)*0.15;}
    void main(){
      vec2 p=(vUv-0.5)*2.0;
      float radius=length(p);
      if(radius>1.0)discard;
      float inner=mix(0.30,0.87,uReveal);
      vec3 colour=vec3(0.0);
      for(int layer=0;layer<2;layer++){
        if(float(layer)>=uLayers)break;
        vec2 q=p*(1.0+float(layer)*0.055);
        // The eye drifts within the funnel; the wind is never a rigid pinwheel.
        q-=vec2(0.08+sin(uTime*0.83)*0.04,-0.03+cos(uTime*0.61)*0.03)*(1.0-uReveal);
        float r=length(q),theta=atan(q.y,q.x);
        for(int i=0;i<5;i++){
          float arm=float(i);
          float tip=inner+(sin(arm*3.7)*0.065)*(1.0-uReveal);
          float u=clamp((r-tip)/(1.0-tip),0.0,1.0);
          float offset=arm*1.2566+sin(arm*2.3)*0.38;
          float bend=2.65+sin(arm*1.9)*0.35+sin(uTime*0.7+arm)*0.28;
          float a=offset-uTime*0.64-(1.0-u)*mix(bend,0.85,uReveal);
          a+=sin(u*9.0-uTime*1.8+arm*2.0)*0.055*(1.0-uReveal);
          float d=atan(sin(theta-a),cos(theta-a));
          float n=mist(vec2(u*9.0-uTime*1.1,d*5.0+arm*11.0+float(layer)*3.7));
          d+=(n-0.5)*0.24;
          // A sharp leading lip trails into a broad translucent veil.
          float width=mix(0.045,0.48,pow(u,0.6))*(0.75+0.25*sin(arm*4.0));
          float crosswind=d<0.0 ? d/width : d/(width*0.35);
          float veil=exp(-crosswind*crosswind*1.6);
          float lip=exp(-pow((d+0.018)/(0.014+u*0.012),2.0));
          float fibres=pow(0.5+0.5*sin(d*135.0+n*12.0+u*14.0-uTime*3.4),9.0);
          float taper=smoothstep(0.0,0.28,u)*(1.0-smoothstep(0.90,1.0,r));
          float front=smoothstep(1.0-uGather-0.2,1.0-uGather,u);
          float drift=mist(vec2(u*21.0-uTime*1.7,d*12.0+arm*5.0));
          float density=(veil*(0.06+pow(n,1.5)*1.2+fibres*0.16)+lip*0.065)
            *(0.4+drift*0.9)*taper*front;
          vec3 moon=vec3(0.52,0.75,0.91),pearl=vec3(0.92,0.73,0.48);
          vec3 tint=mix(moon,pearl,0.5+0.5*sin(arm*2.0+u));
          colour+=tint*density*(0.78+0.22*sin(arm*2.7))*1.1/uLayers;
        }
      }
      colour*=uPresence;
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
    pointGeometry(compact ? 3500 : 7000, false),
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
    pointGeometry(compact ? 1000 : 2200, true),
    material(
      /* glsl */ `
    ${FLOW}
    attribute vec4 aSeed;varying float vAlpha,vHeat;
    void main(){
      float depart=0.12+aSeed.z*0.95+(aSeed.x>0.0 ? 0.12:0.0);
      float travel=(uJourney-depart)/(1.25+aSeed.w*0.22);
      vec3 p=feed(travel,aSeed.x,aSeed.y);
      float scatter=0.025+0.5*pow(aSeed.w,5.0);
      p.xy+=vec2(sin(aSeed.z*243.0),cos(aSeed.z*177.0))*scatter;
      vec4 view=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*view;
      float alive=step(0.0,travel)*(1.0-smoothstep(1.1,1.7,travel));
      gl_PointSize=(1.0+pow(aSeed.w,4.0)*3.3)*uPixelRatio*clamp(10.0/max(0.25,-view.z),0.6,2.8);
      vAlpha=(0.16+aSeed.w*0.46)*alive;vHeat=aSeed.w;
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
      vec2 tangent=normalize(next.xy-view.xy+vec2(0.000001));
      float width=(lane<0.5 ? 0.65:0.11)*pow(max(0.01,sin(position.x*3.14159)),0.65);
      view.xy+=vec2(-tangent.y,tangent.x)*position.y*width;
      gl_Position=projectionMatrix*view;
      vAcross=position.y;vTrail=position.x;vTravel=travel;vSide=side;
    }
  `,
      /* glsl */ `
    uniform float uJourney;
    varying float vAcross,vTrail,vTravel,vSide;
    void main(){
      float alive=step(0.0,vTravel)*(1.0-smoothstep(1.25,1.8,vTravel));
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
    set: (time, presence, reveal, journey) => {
      group.visible = presence > 0.001 || (journey > 0.05 && journey < 4.8);
      uniforms.uTime.value = time;
      uniforms.uJourney.value = journey;
      uniforms.uPresence.value = presence;
      uniforms.uReveal.value = reveal;
      uniforms.uGather.value = Math.min(1, Math.max(0, time / 0.85));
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
