import { SPAN, R0, R1 } from "./constants.js";
import { clothVert } from "./pond.glsl.js";
const f = (n) => Number(n).toFixed(5);

// Where the needle is working: a slightly wavy line that crosses the cloth once, from u=0 to u=1.
export const seamGLSL = /* glsl */ `
float seamAt(float v,float t,float fold){ return fold*1.42-.21+.010*sin(v*8.+t*1.3)+.005*sin(v*19.-t); }`;

// Runs inside the silk's fragment shader. rgb/h are the finished surface, glow is added light.
export const seamFrag = /* glsl */ `
uniform float uTime,uFold,uGlint;
${seamGLSL}
float sHash(float n){ return fract(sin(n*12.9898)*43758.5453); }
void sew(vec2 q,vec4 slopC,vec4 pondC,out vec4 o,out float gold,out vec3 glow){
  float r=mix(${f(R0)},${f(R1)},q.y), d=(seamAt(q.y,uTime,uFold)-q.x)*${f(SPAN)}*r;   // >0: already sewn, in fan units
  // the pond arrives one thread at a time, each with its own small delay
  float id=floor(r/.034), lead=.05+.34*sHash(id)+.12*sHash(id*3.7+floor(q.x*40.));
  float on=smoothstep(-.012,.012,d-lead*smoothstep(.0,.05,d)*.9);
  o=mix(slopC,pondC,on);
  // the seam: a laid cord, then slanted stitches that sink into the picture
  float tw=.72+.28*sin(r*88.), cord=smoothstep(.026,.014,abs(d-.004));
  float y=r/.082+d*9., k=abs(fract(y)-.5)*.082; float len=.075+.05*sHash(floor(y)); float st=smoothstep(.015,.008,k)*smoothstep(-.050,-.038,d)*smoothstep(len,len-.012,d);
  float trail=smoothstep(.015,.008,abs(fract(r/.27+d*1.5+.25)-.5)*.27)*smoothstep(.17,.19,d)*(1.-smoothstep(.3,.75,d))*step(.35,sHash(floor(r/.27)+3.));
  gold=clamp(max(cord,max(st,trail*.8)),0.,1.);
  o.rgb=mix(o.rgb,vec3(.80,.40,.055)*(cord>.1?tw:1.),gold); o.a=mix(o.a,1.15,gold);
  glow=vec3(1.,.55,.13)*(.10*exp(-d*d*30.)+.20*gold*exp(-d*d*8.));
  // after the last fold: one glint runs back along the gold trim
  float trim=smoothstep(.0075,.004,min(abs(q.y-.962),abs(q.y-.022))); float gl=(q.x-uGlint)*${f(SPAN)}*r;
  glow+=vec3(1.,.80,.44)*trim*exp(-gl*gl*9.)*1.5;
}`;

export const needleVert = /* glsl */ `${clothVert}
${seamGLSL}
float needleV(float p){ float x=abs(fract(p*2.6)*2.-1.); return .07+.86*x*x*(3.-2.*x); }
vec3 nC,nT,nB,nN; float nS;
void needleFrame(){ float p=uFold*1.42-.21, v=needleV(p), dv=needleV(p+.004)-v; vec2 q=vec2(clamp(seamAt(v,uTime,uFold),.004,.996),v);
  nC=silk(q); vec3 a=silk(q+vec2(0.,.03))-silk(q-vec2(0.,.03)); nT=normalize(a)*(dv<0.?-1.:1.); nT=normalize(nT+vec3(0.,0.,.42*sin(v*46.)));
  nB=normalize(cross(vec3(0.,0.,1.),nT)); nN=cross(nT,nB); nC+=vec3(0.,0.,.24)+nT*.05; nS=1.45*smoothstep(-.03,.05,p)*(1.-smoothstep(.95,1.03,p)); }`;

export const looseVert = /* glsl */ `${clothVert}
${seamGLSL}
attribute vec4 aThread; varying float vA; varying float vK; varying float vX;   // u0, v0, seed, side
vec3 path(float s,float life){ vec3 c=silk(vec2(aThread.x,clamp(aThread.y+(s-.5)*.17*(1.-.35*life),0.,1.)));
  float k=aThread.z*6.28, e=pow(life,1.35); vec2 out_=normalize(c.xy+vec2(.01));
  c.xy+=out_*e*.75+vec2(.35,.55)*e*(.5+.8*fract(aThread.z*7.3));
  c.xy+=vec2(sin(s*5.+k+life*4.),cos(s*4.3+k*1.7+life*3.2))*.20*e; c.z+=.06+1.1*e+.12*sin(s*6.+k)*e; return c; }
void main(){ vCloth=vec2(0.); vW=0.; vPleat=0.; float s=uv.x, life=clamp((seamAt(aThread.y,uTime,uFold)-aThread.x)/.36,0.,1.);
  vec3 P=path(s,life), T=path(s+.03,life)-P; vec2 n=normalize(vec2(-T.y,T.x)+1e-5); float w=.0125*(1.-pow(abs(s*2.-1.),4.));
  P.xy+=n*w*aThread.w; vA=smoothstep(.015,.10,life)*(1.-smoothstep(.42,.96,life)); vK=aThread.z; vX=aThread.w;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.); }`;
export const looseFrag = /* glsl */ `varying float vA,vK,vX; void main(){ if(vA<.004) discard;
  vec3 c=vK<.4?vec3(.30,.08,.92):(vK<.75?vec3(.62,.24,1.):vec3(.12,.36,1.)); c*=.72+.5*sqrt(max(0.,1.-vX*vX)); gl_FragColor=vec4(c,vA*.95);
  #include <colorspace_fragment>
}`;
