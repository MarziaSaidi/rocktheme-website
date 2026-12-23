import { SPAN, R0, R1, PLEATS, KOI, SPINE, RIPPLES, FOOD } from "./constants.js";
const f = (n) => Number(n).toFixed(5);

// The embroidered pond. Drawn in polar cloth space, but every shape is evaluated in flat fan space,
// so nothing is stretched by the fan. rgb = dyed silk (linear), a = stitch height for the bump.
export const pondFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime, uBloom;
uniform vec2 uSpine[${KOI * SPINE}];
uniform vec4 uKoi[${KOI}];      // x length, y half width, z coat, w seed
uniform vec4 uRipple[${RIPPLES}]; // xy, age, strength
uniform vec4 uDrift[6];          // floating petals: xy, cos, sin
uniform vec3 uFood[${FOOD}];    // xy, size
#define PI 3.14159265
#define PX .0065
const float TH = .025;           // one silk thread

float h1(float n){ n=fract(n*.1031+.137); n*=n+33.33; n*=n+n; return fract(n); }
float h2(vec2 p){ vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),q=fract(p); q=q*q*(3.-2.*q);
  return mix(mix(h2(i),h2(i+vec2(1,0)),q.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),q.x),q.y); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }

// one row of stitches: across = distance over threads, along = distance on the thread
vec2 stitch(float across,float along,float seed){
  float k=across/TH, id=floor(k), x=fract(k)*2.-1.;
  float tone=h1(id+seed)*.6+h1(id*3.1+seed+floor(along/.34+h1(id)*7.))*.4;
  return vec2(sqrt(max(0.,1.-x*x)), tone);
}
vec3 thread(vec3 c,vec2 s,float v){ return c*(1.-v+2.*v*s.y)*(.62+.42*s.x); }
void lay(inout vec4 o,vec3 c,float h,float a){ o.rgb=mix(o.rgb,c,a); o.a=mix(o.a,h,a); }

vec4 water(vec2 p,float r,float v){
  float ang=atan(p.x,p.y), t=uTime;
  float push=0., glint=0.;
  for(int i=0;i<${RIPPLES};i++){ vec4 q=uRipple[i]; if(q.w<=.001) continue;
    float d=length(p-q.xy)-q.z*.62, e=exp(-d*d*70.)*q.w; push+=e*sin(d*26.)*.05; glint+=exp(-d*d*2600.)*q.w; }
  float h=r+.15*sin(ang*5.+t*.32+.6)+.07*sin(ang*11.-t*.45+r*2.1)+.035*sin(ang*21.+t*.6-r*4.)+push;
  float g=clamp((h-${f(R0)})/${f(R1 - R0)},0.,1.);
  vec3 c=mix(vec3(0.0010,0.0658,0.0781),vec3(0.0084,0.2084,0.1768),smoothstep(0.,.34,g));
  c=mix(c,vec3(0.1420,0.4878,0.3587),smoothstep(.30,.68,g)); c=mix(c,vec3(0.7012,0.8277,0.6661),smoothstep(.64,1.,g));
  // long-and-short shading: tone steps that follow the current
  float b=h*2.6; c*=.86+.26*smoothstep(.0,1.,fract(b));
  vec2 s=stitch(h,ang*r,3.);
  c=thread(c,s,.13);
  // light moving on the water
  float ca=vn(vec2(ang*7.+t*.25,h*5.-t*.2))*vn(vec2(ang*9.-t*.3,h*6.+t*.17)+8.);
  c+=vec3(0.8122,0.9323,0.7969)*smoothstep(.30,.75,ca)*.16*s.x*s.x*smoothstep(.0,.3,g);
  float gl=abs(fract(b)-.5); float dash=smoothstep(.48,.56,vn(vec2(ang*4.2-t*.1,floor(b)*7.)));
  float gold=smoothstep(.485,.496,gl)*dash;
  c=mix(c,vec3(0.8751,0.6320,0.2428)*(.8+.4*s.y),gold*.85);
  c=mix(c,vec3(0.9075,1.0000,0.8913),clamp(glint,0.,1.)*.75);
  return vec4(c,.30*s.x+gold*.35+glint*.3);
}

void pad(inout vec4 o,vec2 p,vec2 c,float R,float a0,float sd){
  vec2 b0=p-c; if(dot(b0,b0)>R*R*2.1) return;
  float t=uTime; c+=.035*vec2(sin(t*.7+sd),cos(t*.6+sd*2.));
  vec2 q=rot(a0+.06*sin(t*.5+sd))*(p-c); float l=length(q); if(l>R*1.5) return;
  float sh=smoothstep(R*1.12,R*.8,length(q-vec2(.05,-.09))); o.rgb*=1.-.38*sh;
  float a=atan(q.y,q.x); float rim=R*(1.+.025*sin(a*7.+sd)+.012*sin(a*13.+t*.8));
  float notch=smoothstep(.0,.012,abs(a)-.17*(1.-.25*l/R));
  float m=smoothstep(rim,rim-PX*2.,l)*notch; if(m<=0.) return;
  float rings=exp2(floor(log2(max(l/R,.06)*4.)));                 // more stitches as the leaf widens
  vec2 s=stitch(a*R*.25*rings,l,sd);
  vec3 g=mix(vec3(0.0020,0.1011,0.0564),vec3(0.1139,0.4313,0.1701),smoothstep(.05,1.05,l/R)*.85+.12*sin(a*2.+sd));
  g=thread(g,s,.17);
  float ve=abs(fract(a*9./(2.*PI)+.5)-.5)*2.*PI/9.*l; float vein=smoothstep(.016,.006,ve)*step(.08*R,l)*smoothstep(R*.98,R*.8,l);
  g=mix(g,vec3(0.6320,0.7969,0.4647),vein*.7);
  float edge=smoothstep(.040,.022,rim-l); g=mix(g,vec3(0.7227,0.8434,0.5356)*(.8+.3*s.x),edge*.75);
  // a bead of dew that rolls
  vec2 dq=q-R*vec2(-.35+.10*sin(t*.6+sd),.22+.08*cos(t*.8+sd)); float dw=length(dq);
  float drop=smoothstep(.052,.044,dw); g=mix(g,g*1.5+.10,drop); g+=smoothstep(.018,.008,length(dq-vec2(-.015,.017)))*.9;
  lay(o,g,.42+.42*s.x+vein*.2+edge*.2,m);
}

float petalMask(vec2 q,float L,float W,out float x){ x=q.x/L; float w=W*pow(max(sin(PI*pow(clamp(x,0.,1.),.78)),0.),.8);
  return smoothstep(w,w-PX*1.6,abs(q.y))*step(0.,x)*step(x,1.); }
void lotus(inout vec4 o,vec2 p,vec2 c,float R,float a0,float sd,float open,vec3 tint){
  vec2 b0=p-c; if(dot(b0,b0)>R*R*2.1) return;
  float t=uTime; c+=.03*vec2(sin(t*.8+sd),cos(t*.65+sd)); vec2 q=p-c; float l=length(q); if(l>R*1.4||open<.002) return;
  float bud=.06+.94*smoothstep(0.,.35,open);                        // the bud swells from a dot
  o.rgb*=1.-.34*smoothstep(0.,.3,open)*smoothstep(R*(.34+.71*open),R*.3*bud,length(q-vec2(.06,-.10)));
  float br=1.+.025*sin(t*1.3+sd);
  for(int k=0;k<4;k++){ float fk=float(k);
    float op=smoothstep(fk*.10,.62+fk*.12,open);
    float n=k<2?8.:(k==2?7.:5.), L=R*(1.-.19*fk)*mix(.34,1.,op)*br*bud, W=R*(.235-.022*fk)*mix(.75,1.,op)*bud;
    float off=a0+fk*.41+.035*sin(t*.9+fk+sd);
    for(int e=0;e<2;e++){                                             // overlap: even petals, then odd
      float a=atan(q.y,q.x)-off, st=2.*PI/n; float id=floor(a/st+.5);
      float odd=mod(id+n*4.,2.); if(e==0?odd>.5:odd<.5) continue;
      a-=id*st; vec2 u=l*vec2(cos(a),sin(a)); u.y+=.05*R*sin(id*2.3+t*.7)*u.x/L;
      float x; float m=petalMask(u,L,W,x); if(m<=0.) continue;
      vec2 s=stitch(u.y*.92,u.x,sd+id*13.+fk*7.);
      vec3 pc=mix(vec3(1.0000,0.9240,0.7969),tint,smoothstep(.28,1.02,x)*(1.-.13*fk));
      pc*=mix(.74,1.06,smoothstep(0.,.55,x))*(1.-.22*smoothstep(.35,1.,abs(u.y)/(W+.001)));
      pc=thread(pc,s,.09);
      float w=W*pow(max(sin(PI*pow(clamp(x,0.,1.),.78)),0.),.8);
      pc=mix(pc,tint*.72,smoothstep(.022,.008,w-abs(u.y))*.6);
      lay(o,pc,.55+.10*fk+.36*s.x,m);
    }
    // neighbours that a sector fold misses still read as overlap through the darker bases above
  }
  float cr=R*.17*mix(.5,1.,open)*bud, m=smoothstep(cr,cr-PX*2.,l);
  vec2 cell=q/(cr*.42); vec2 ci=floor(cell+.5); float seed=smoothstep(.34,.24,length(cell-ci))*step(length(ci),1.6);
  lay(o,mix(vec3(0.8122,0.4878,0.0697),vec3(0.3297,0.1768,0.0104),seed),1.,m);
  float an=atan(q.y,q.x), sta=abs(fract(an*22./(2.*PI))-.5); float ring=smoothstep(.16,.10,sta)*step(cr,l)*smoothstep(cr*1.75,cr*1.6,l+.02*sin(an*9.+t*2.));
  lay(o,vec3(0.9240,0.6320,0.1450),1.,ring*open);
}

vec3 coat(float z,float x,float d,float sd,out float ink){ // x along the body 0..1, d across -1..1
  ink=0.; float n=vn(vec2(x*4.2+sd*7.,d*.9+sd*3.))*.7+vn(vec2(x*9.+sd,d*2.+sd))*.3;
  vec3 iv=vec3(1.0000,0.9075,0.7818), co=vec3(0.8751,0.0846,0.0220), go=vec3(0.9240,0.4045,0.0399);
  if(z<.5) return mix(iv,co,smoothstep(.47,.53,n));                                     // kohaku
  if(z<1.5) return mix(iv,vec3(0.8122,0.0478,0.0189),smoothstep(1.,.86,length(vec2((x-.15)*7.2,d*1.25)))); // tancho: one red crown
  if(z<2.5) return mix(go,vec3(1.0000,0.7012,0.2590),smoothstep(.35,.9,abs(d))*.8);                   // yamabuki gold
  if(z<3.5){ ink=smoothstep(.66,.70,vn(vec2(x*7.+4.,d*1.6+9.))); return mix(iv,co,smoothstep(.42,.48,n)); } // sanke
  return mix(co,vec3(1.0000,0.3297,0.1220),smoothstep(.3,.95,abs(d)));                                // coral
}
void fin(inout vec4 o,vec2 q,float L,float A,float sd,vec3 c,float al){
  float l=length(q); if(l>L*1.1||l<.001) return; float a=atan(q.y,q.x)/A; if(abs(a)>1.) return;
  float e=L*(1.-.42*a*a+.035*sin(a*16.)); float m=smoothstep(e,e-PX*2.,l)*smoothstep(1.,.92,abs(a));
  vec2 s=stitch(a*L*.62,l,sd); vec3 k=thread(mix(c,vec3(1.0000,0.9574,0.8751),smoothstep(0.,L*.9,l)*.85),s,.13);
  lay(o,k,.5+.4*s.x,m*al*mix(1.,.72,l/L));
}
void koi(inout vec4 o,vec2 p,int i){
  vec4 K=uKoi[i]; float L=K.x,W=K.y; int b=i*${SPINE};
  vec2 m0=p-uSpine[b+1],m1=p-uSpine[b+5],m2=p-uSpine[b+10]; float lim=L*.21+W*1.25; if(min(dot(m0,m0),min(dot(m1,m1),dot(m2,m2)))>lim*lim*1.25) return;
  float best=1e5,s=0.,d=0.,bs=1e5; vec2 T=vec2(1,0),hd=vec2(1,0);
  vec2 sp=p-vec2(.07,-.13);
  for(int j=0;j<${SPINE - 1};j++){ vec2 A=uSpine[b+j],B=uSpine[b+j+1],e=B-A,w=p-A; float h=clamp(dot(w,e)/dot(e,e),0.,1.);
    vec2 r=w-e*h; float q=dot(r,r); if(q<best){ best=q; s=(float(j)+h)/${f(SPINE - 1)}; vec2 n=normalize(e); T=n; d=n.x*w.y-n.y*w.x; }
    vec2 ws=sp-A; float hs=clamp(dot(ws,e)/dot(e,e),0.,1.); vec2 rs=ws-e*hs; float ts=(float(j)+hs)/${f(SPINE - 1)};
    bs=min(bs,length(rs)/(W*(ts<.6?1.:.75)+.02)); }
  o.rgb*=1.-.42*smoothstep(1.35,.45,bs);
  hd=normalize(uSpine[b]-uSpine[b+2]);
  float ed=sqrt(best); float sg=d<0.?-1.:1.; float dist=max(abs(d),(s<=0.001)?ed:0.);
  float t=uTime, sd=K.w; float ink; vec3 base=coat(K.z,.45,.9,sd,ink), fc=mix(base,vec3(1.0000,0.4820,0.3297),.35);
  // veil tail
  float y=(s-.58)/.42;
  if(y>0.){ float wt=W*(.17+1.18*pow(y,1.15)); float k=abs(d)/wt;
    float gap=W*.95*pow(max(y-.42,0.)/.58,1.35); float end=1.-.40*pow(abs(k-.62)/.62,2.);
    float m=smoothstep(wt,wt-PX*2.,abs(d))*smoothstep(gap-PX,gap+PX,abs(d)+PX*.5*step(y,.42)*9.)*smoothstep(end,end-.03,y);
    vec2 q=stitch(d/wt*W*1.05,s*L,sd); vec3 c=mix(fc,vec3(1.0000,0.9574,0.8751),smoothstep(.05,.85,y)*.9);
    c=thread(c,q,.14); c*=.86+.22*sin(k*7.+y*5.-t*3.+sd); lay(o,c,.45+.4*q.x,m*mix(.98,.76,y)); }
  // paddling fins
  for(int e=0;e<2;e++){ float z=e==0?1.:-1.;
    vec2 a=uSpine[b+2], n=normalize(uSpine[b+1]-uSpine[b+3]), nn=vec2(-n.y,n.x)*z; float fl=.95+.30*sin(t*3.2+sd+z*.5);
    vec2 dir=-n*cos(fl)+nn*sin(fl); vec2 q=p-(a+nn*W*.70); q=vec2(dot(q,dir),dot(q,vec2(-dir.y,dir.x))); fin(o,q,W*1.55,.62,sd+z,fc,.95);
    a=uSpine[b+6]; n=normalize(uSpine[b+5]-uSpine[b+7]); nn=vec2(-n.y,n.x)*z; dir=normalize(-n*.86+nn*.5); q=p-(a+nn*W*.42);
    q=vec2(dot(q,dir),dot(q,vec2(-dir.y,dir.x))); fin(o,q,W*.85,.5,sd+z*3.,fc,.9); }
  // body
  float x=s/.66; if(x<1.02){ x=min(x,1.); float w=W*max(2.12*pow(x+.012,.42)*pow(1.-x*.985,.75),.0)+W*.15*x;
    float m=smoothstep(w,w-PX*1.8,dist); if(m>0.){ float dn=d/max(w,.001);
      vec3 c=coat(K.z,x,dn,sd,ink); vec2 q=stitch(d*mix(1.,W/max(w,.05),.35),s*L,sd*5.);
      c=mix(c,vec3(0.0078,0.0189,0.0290),ink*.9); c=thread(c,q,.10);
      // scales, couched in a finer darker thread
      vec2 g=vec2(s*L/.098,d/.098); float row=floor(g.x); g.y+=.5*mod(row,2.); vec2 fg=fract(g)-vec2(0.,.5);
      float arc=abs(length(fg*vec2(1.,1.12))-.62); float sc=smoothstep(.12,.03,arc)*smoothstep(.24,.34,x)*smoothstep(.95,.75,x)*smoothstep(1.,.7,abs(dn));
      c*=1.-.24*sc;
      c*=1.12-.42*pow(abs(dn),2.6);                                             // round belly
      c+=vec3(1.0000,1.0000,1.0000)*.20*exp(-dn*dn*14.)*smoothstep(.0,.2,x)*smoothstep(1.,.5,x); // wet back
      float dor=smoothstep(.055,.03,abs(d+.03*sin(s*18.-t*4.))/W)*smoothstep(.30,.36,x)*smoothstep(.78,.66,x); c=mix(c,mix(base,vec3(1.0000,0.9574,0.8751),.6),dor*.8);
      // gill, blush and a big friendly eye
      float gill=smoothstep(.022,.006,abs(length(vec2((x-.12)*L*.66,d*.9))-W*.98))*step(.2,x); c*=1.-.28*gill;
      c=mix(c,vec3(1.0000,0.2801,0.2428),.55*smoothstep(.17,.05,length(vec2((x-.185)*L*.66,abs(d)-w*.66)/W*.62)));
      vec2 ey=vec2((x-.115)*L*.66,abs(d)-w*.70); float er=length(ey)/W;
      c=mix(c,vec3(1.0000,0.9406,0.8277),smoothstep(.185,.160,er)); c=mix(c,vec3(0.0050,0.0104,0.0097),smoothstep(.150,.122,er));
      c=mix(c,vec3(1.),smoothstep(.060,.036,length(ey-vec2(-.036,.028)*W/.27)/W));
      float eye=smoothstep(.185,.15,er);
      c=mix(c,vec3(0.4647,0.0638,0.0210),smoothstep(.030,.012,w-dist)*.35*(1.-eye));
      lay(o,c,.62+.38*q.x*(1.-eye)+.1*(1.-dn*dn)+eye*.3,m); } }
}

void drift(inout vec4 o,vec2 p,float k){
  vec4 D=uDrift[int(k)-1]; vec2 q=p-D.xy; if(dot(q,q)>.06) return; q=vec2(D.z*q.x-D.w*q.y,D.w*q.x+D.z*q.y);
  o.rgb*=1.-.3*smoothstep(.16,.04,length(q-vec2(.03,-.05)));
  float x; float m=petalMask(q+vec2(.11,0),.23,.070,x); vec2 s=stitch(q.y,q.x,k); lay(o,thread(mix(vec3(1.0000,0.8277,0.7372),vec3(0.9323,0.3537,0.4313),x),s,.1),.6+.35*s.x,m);
}

void main(){
  float a=(vUv.x-.5)*${f(SPAN)}, r=mix(${f(R0)},${f(R1)},vUv.y); vec2 p=r*vec2(sin(a),cos(a));
  vec4 o=water(p,r,vUv.y);
  for(int i=0;i<${FOOD};i++){ vec3 q=uFood[i]; if(q.z>.0){ float d=length(p-q.xy); o.rgb*=1.-.35*smoothstep(q.z*2.,0.,length(p-q.xy-vec2(.02,-.04))); lay(o,vec3(0.8913,0.5356,0.1247)*(1.15-d/q.z*.4),1.,smoothstep(q.z,q.z-PX,d)); } }
  koi(o,p,0); koi(o,p,1); koi(o,p,2); koi(o,p,3); koi(o,p,4);
  float B=uBloom;
  pad(o,p,vec2(-3.02,1.62),.50,2.4,1.); pad(o,p,vec2(-2.42,2.42),.40,-.6,2.); pad(o,p,vec2(-3.55,2.2),.30,.9,3.);
  pad(o,p,vec2(3.10,1.95),.54,1.1,4.); pad(o,p,vec2(2.55,2.86),.36,-2.2,5.); pad(o,p,vec2(3.72,1.20),.32,.2,6.);
  pad(o,p,vec2(.52,3.92),.36,-1.4,7.); pad(o,p,vec2(-.28,4.02),.25,2.,8.);
  lotus(o,p,vec2(-2.92,2.12),.60,.3,1.,smoothstep(0.,.62,B),vec3(0.8751,0.2158,0.3297));
  lotus(o,p,vec2(3.18,2.48),.52,1.,5.,smoothstep(.22,.85,B),vec3(0.9240,0.3587,0.2801));
  lotus(o,p,vec2(.18,3.94),.40,.6,9.,smoothstep(.4,1.,B),vec3(0.8994,0.3736,0.4878));
  for(int k=0;k<6;k++) drift(o,p,float(k)+1.);
  // rolled hem: cream silk piping with a gold cord
  float hem=smoothstep(.975,.978,vUv.y), cord=smoothstep(.022,.012,abs((vUv.y-.962)*${f(R1 - R0)}));
  float tw=sin(a*r*62.+(vUv.y)*220.); lay(o,vec3(1.0000,0.8994,0.7227)*(.86+.12*sin(a*r*120.)),.7,hem);
  lay(o,vec3(0.7969,0.5174,0.1390)*(.85+.3*tw),.8+.2*tw,cord);
  float inn=smoothstep(.022,.012,abs((vUv.y-.022)*${f(R1 - R0)})); lay(o,vec3(0.7969,0.5174,0.1390)*(.85+.3*tw),.8+.2*tw,inn);
  gl_FragColor=o;
}`;

export const quadVert = /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

// Silk geometry. One sheet with two resting shapes: loose in the wind, or pleated. Creases travel from u=0 to u=1.
export const clothVert = /* glsl */ `
uniform float uTime,uFold,uSwing,uLag,uWind,uBend; uniform vec3 uPoke;
varying float vW; varying vec2 vCloth; varying float vPleat;
float foldAt(float u){ return smoothstep(0.,1.,(uFold*1.42-u)/.42); }
float ridge(float x){ float s=sin(x); return 1.-2.*sqrt(s*s+.012); }
vec3 silk(vec2 q){
  float u=q.x,v=q.y,t=uTime,w=foldAt(u);
  float tri=2.*abs(fract(u*${f(PLEATS)})-.5), so=.5-.5*cos(3.14159*tri); tri=mix(tri,so,.22);
  float sw=uSwing+(uLag-uSwing)*4.*u*(1.-u)*pow(v,1.5);
  float th=(u-.5)*${f(SPAN)}+sw, r=mix(${f(R0)},${f(R1)},v), half_=${f(SPAN)}*r/${f(2 * PLEATS)};
  float rr=r+.085*v*(so-.5);
  vec3 F=vec3(rr*sin(th),rr*cos(th),.62+half_*.74*(tri-.5)*2.*.62+(.09*sin(u*5.+1.)+.07*uWind*sin(u*7.-2.1*t))*v);
  // air resistance: the free edge trails the sticks, so the leaf cups on every beat
  float bd=uBend*v*v*smoothstep(0.,.8,F.y/r+.15), cy=cos(bd), sy=sin(bd); vec2 yz=F.yz-vec2(F.y*${f(R0)}/r,.62); F.yz=vec2(yz.x*cy-yz.y*sy,yz.x*sy+yz.y*cy)+vec2(F.y*${f(R0)}/r,.62);
  float g=1.+.35*sin(.9*t+.5), e=pow(v,1.4);
  float r2=.25+3.95*v*(1.+.10*sin(u*9.+1.-1.1*t)+.05*sin(u*17.+2.2-1.9*t));
  float a2=(u-.5)*${f(SPAN)}+.16*sin(v*5.+u*6.-2.*t)*(.5+.6*v)+.08*sin(v*9.-u*11.+2.-3.1*t)*v+.05*g*sin(1.3*t)*v+sw*.6;
  if(w>=.9999) return F;
  vec2 b=r2*vec2(sin(a2),cos(a2));
  vec2 k=vec2(b.x+.55*sin(b.y*1.1+.6)+.28*sin(b.y*2.3+b.x*.9), b.y+.55*sin(b.x*1.2+2.)+.25*sin(b.x*2.1-b.y*1.3+1.));
  float p1=1.75*k.x+1.15*k.y-2.3*t, p2=2.6*k.y-1.7*k.x+1.4-1.5*t;
  float z=.46*sin(p1)+.30*sin(p2)+.17*sin(4.3*k.x+2.9*k.y+.5-3.4*t)+.09*sin(6.6*k.y-4.4*k.x-2.6*t);
  z+=.085*ridge(3.1*k.x-2.2*k.y+1.3*sin(k.y*1.7)-1.1*t)+.05*ridge(5.2*k.y+3.4*k.x+1.1*sin(k.x*2.3)-1.6*t);
  float pd=length(b-uPoke.xy); z+=uPoke.z*exp(-pd*pd*1.1)*.7;
  vec3 S=vec3(b+vec2(.22*cos(p1),.18*cos(p2)),1.12+z*(.35+.65*smoothstep(0.,.3,v))*(1.+.25*g*e));
  vec3 P=mix(S,F,w); P.z=max(P.z+.42*sin(3.14159*w)*smoothstep(0.,1.,v),.05); return P;
}`;
