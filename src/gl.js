// Shared uniforms and GLSL: air, light, sound
import * as THREE from 'three';
export let NW = 8; // how many waves the shaders know of: a place can ask for more
// what the place adds to the shaders (see src/places/index.js), filled in by hook() and put in place by mat() in render.js
export const HOOK = { common: '', surf: '', lit: '', shade: '', air: '', mine: [] };
export const fill = s => s.replaceAll('/*NW*/8', NW).replace('/*PLACE_COMMON*/', HOOK.common).replace('/*PLACE_SURF*/', HOOK.surf).replace('/*PLACE_SHADE*/', HOOK.shade).replace('/*PLACE_LIT*/', HOOK.lit).replace(/\/\*AIR\*\/[^]*?\/\*RIA\*\//, m => HOOK.air || m);
export function hook(p) { for (const k of HOOK.mine) delete U[k]; const u = p.uniforms ? p.uniforms(THREE) : {}; HOOK.mine = Object.keys(u); Object.assign(U, u); NW = p.waves || 8; HOOK.common = (p.lines ? '#define LINES\n' : '') + (p.common || ''); HOOK.surf = p.surf || ''; HOOK.shade = p.shade || ''; HOOK.lit = p.lit || ''; HOOK.air = p.air || ''; const vec = () => Array.from({ length: NW }, () => new THREE.Vector4()); U.uWave.value = vec(); U.uWaveB.value = vec(); U.uFront.value = vec(); U.uShade.value.set(0, 0, 0, 0); U.uPeace.value.set(0, 0, 0, 0); U.uAwake.value.fill(0); U.uSong.value.set(1e4, 1e4); U.uDull.value.forEach(v => v.set(0, 0, 0, 0)); U.uPreview.value.set(0, 0, 0, 0); U.uKey.value.set(0, 0, 0); }
export const U = {
  uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Vector3() }, uZen: { value: new THREE.Vector3() }, uHor: { value: new THREE.Vector3() }, uHaze: { value: new THREE.Vector3() }, uHazeSun: { value: new THREE.Vector3() }, uGnd: { value: new THREE.Vector3() }, uFog: { value: new THREE.Vector4(.004, .05, -5, 1) },
  uCloud: { value: .5 }, uStars: { value: 0 }, uNoise: { value: null }, uTexA: { value: null }, uTexB: { value: null },
  uWave: { value: Array.from({ length: NW }, () => new THREE.Vector4()) }, uWaveB: { value: Array.from({ length: NW }, () => new THREE.Vector4()) }, uShade: { value: new THREE.Vector4() }, uPeace: { value: new THREE.Vector4() }, uFront: { value: Array.from({ length: NW }, () => new THREE.Vector4()) }, uAwake: { value: new Float32Array(8) }, uSong: { value: new THREE.Vector2(1e4, 1e4) }, uDull: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) },
  uShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uShadowP: { value: new THREE.Vector4(1 / 2048, 1, 40, 0) }, uHero: { value: new THREE.Vector4(0, -99, 0, 0) }, uMate: { value: new THREE.Vector4(0, -99, 0, 0) }, uClose: { value: 0 }, uHeroR: { value: 0 }, uWind: { value: new THREE.Vector4(1, 0, .5, 1) }, uPreview: { value: new THREE.Vector4(0, 0, 0, 0) }, uEmit: { value: new THREE.Vector3() }, uKey: { value: new THREE.Vector3() }, // uKey: a soft light on the hero alone, for places where no other reaches
};
export const COMMON = /* glsl */`
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;
uniform float uTime, uCloud, uStars, uHeroR; uniform vec3 uCam, uSun, uSunCol, uZen, uHor, uHaze, uHazeSun, uGnd; uniform vec4 uFog, uHero, uWind, uPreview; uniform sampler2D uNoise; uniform vec4 uWave[/*NW*/8]; uniform vec4 uFront[/*NW*/8]; uniform float uAwake[8]; uniform vec2 uSong; uniform vec4 uDull[3];
// a heavy landing: breaks dark stone for a moment, wakes nothing. x: inside, y: its edge
vec2 dull(vec3 p){float i=0.,e=0.;for(int k=0;k<3;k++){vec4 w=uDull[k];if(w.w>.01){float d=distance(p,w.xyz);i=max(i,step(d,w.w));e=max(e,exp(-abs(d-w.w)*3.2));}}return vec2(i,e);}
float sq(float x){return x*x;} float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 hazeCol(vec3 d){float s=max(dot(d,uSun),0.);return uHaze+uHazeSun*(pow(s,5.)*.35+pow(s,28.)*.5);}
vec3 skyBase(vec3 d){float y=max(d.y,0.);float s=max(dot(d,uSun),0.);vec3 c=mix(uHor,uZen,1.-exp(-y*4.2));c=mix(c,hazeCol(d),exp(-y*9.));c+=uHazeSun*(pow(s,8.)*.18+pow(s,60.)*.45)*(1.-.6*exp(-y*5.));return c;}
// exponential height fog, integrated along the view ray
/*AIR*/vec3 air(vec3 col,vec3 p){vec3 v=p-uCam;float d=length(v);vec3 n=v/max(d,1e-3);float b=uFog.y,y0=uCam.y-uFog.z;float k=b*v.y;float f=abs(k)>1e-4?(1.-exp(-k))/k:1.;float low=min(exp(-b*max(y0,-40.))*f,6.)*d*.019;float a=1.-exp(-(uFog.x*d+low));float dn=smoothstep(uFog.z+5.,uFog.z-7.,p.y);a=max(a,dn);return mix(col,hazeCol(n),a);}
#define skyAir(c,n) (c)
/*RIA*/
/*PLACE_COMMON*/
#ifdef LINES
// a sound that runs along a string or in a beam. uWaveB: from one end to the other, w: 1 for a beam, 1.2 for one that gets .2 m wider with every metre. Wool in the way (uShade) throws a shadow in it, from where the beam comes
// uPeace: a sound so deep and soft that both kinds of stone stand in it
uniform vec4 uWaveB[/*NW*/8]; uniform vec4 uShade; uniform vec4 uPeace;
float away(vec3 p,int k){vec3 q=p-uWave[k].xyz;vec4 b=uWaveB[k];float l=dot(b.xyz,b.xyz);if(l<1e-4)return length(q);float h=dot(q,b.xyz)/l;float o=b.w>.5?max(0.,max(-h,h-1.)*sqrt(l)*9.):0.;h=clamp(h,0.,1.);float m=sqrt(l),s=max(0.,b.w-1.),d=length(q-b.xyz*h)+o-s*h*m;if(b.w>.5&&uShade.w>0.){vec3 n=b.xyz/m;if(s>1e-3){vec3 A=uWave[k].xyz-n*uWave[k].w/s,c=uShade.xyz-A,a=p-A;float e=length(c);c/=e;float t=dot(a,c);if(t>e&&dot(uShade.xyz-uWave[k].xyz,n)>0.)d=max(d,uWave[k].w+uShade.w*t/e-length(a-c*t));}else{vec3 a=p-uShade.xyz;float t=dot(a,n);if(t>0.)d=max(d,uWave[k].w+uShade.w*(1.+t*.02)-length(a-n*t));}}return d;}
float peace(vec3 p){return uPeace.w>0.?step(distance(p,uPeace.xyz),uPeace.w):0.;}
float calm(vec3 p){return uPeace.w>0.?exp(-abs(distance(p,uPeace.xyz)-uPeace.w)*.8):0.;}
#else
float away(vec3 p,int k){return distance(p,uWave[k].xyz);}
float peace(vec3 p){return 0.;}
float calm(vec3 p){return 0.;}
#endif
// x: 1 inside sound, y: glow at its edge
vec2 sound(vec3 p){float i=0.,e=0.;for(int k=0;k</*NW*/8;k++){vec4 w=uWave[k];if(w.w>.01){float d=away(p,k);i=max(i,step(d,w.w));e=max(e,exp(-abs(d-w.w)*3.2));}vec4 f=uFront[k];if(f.w>.01){float d=distance(p,f.xyz);float r=abs(f.w);float s=fract(f.w)*0.;e=max(e,.85*exp(-sq((d-r)*.55))*smoothstep(90.,20.,r));}}i=max(i,step(uSong.x,p.y)*step(p.y,uSong.y));e=max(e,calm(p)*.8);e=max(e,step(uSong.x,p.y)*exp(-abs(p.y-uSong.y)*1.1)*step(uSong.y,2e2));return vec2(i,e);}
`;
export const SHADOW = /* glsl */`
uniform sampler2DShadow uShadow; uniform mat4 uShadowM; uniform vec4 uShadowP;
float shadowAt(vec3 p,vec3 n,float baked){vec4 q=uShadowM*vec4(p+n*uShadowP.y*.06,1.);vec3 s=q.xyz*.5+.5;float e=max(max(abs(q.x),abs(q.y)),abs(q.z));if(e>=1.)return baked;float r=uShadowP.x*1.3;float v=0.;v+=texture(uShadow,vec3(s.xy,s.z));v+=texture(uShadow,vec3(s.xy+vec2(r,r*.4),s.z));v+=texture(uShadow,vec3(s.xy+vec2(-r*.4,r),s.z));v+=texture(uShadow,vec3(s.xy+vec2(-r,-r*.4),s.z));v+=texture(uShadow,vec3(s.xy+vec2(r*.4,-r),s.z));return mix(v*.2,baked,smoothstep(.8,1.,e));}
`;
export const LIGHT = /* glsl */`
vec3 ambient(vec3 n){float t=n.y*.5+.5;float s=dot(n,normalize(vec3(uSun.x,.25,uSun.z)))*.5+.5;return mix(uGnd,mix(uHor,uZen,.45)*1.05+uHaze*.25,t)+uHazeSun*.10*s*s;}
vec3 lit(vec3 alb,vec3 n,vec3 v,float rough,float metal,float sh,float ao,float bounce,out vec3 specOut){float nl=max(dot(n,uSun),0.);vec3 h=normalize(v+uSun);float nh=max(dot(n,h),0.),nv=max(dot(n,v),.03),vh=max(dot(v,h),0.);float a=max(rough*rough,.02),a2=a*a;float D=a2/(3.14159*sq(nh*nh*(a2-1.)+1.));float k=sq(rough+1.)/8.;float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 F0=mix(vec3(.04),alb,metal);vec3 F=F0+(1.-F0)*pow(1.-vh,5.);vec3 dif=alb*(1.-metal);
 vec3 amb=ambient(n)*ao+uSunCol*vec3(1.,.9,.76)*bounce*.17;vec3 r=reflect(-v,n);vec3 env=mix(skyBase(normalize(vec3(r.x,abs(r.y)*.9+.05,r.z))),ambient(r),rough)*mix(uGnd*1.2,vec3(1.),smoothstep(-.35,.15,r.y));vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
 specOut=uSunCol*sh*nl*min(D*G,24.)*F+env*Fe*ao*(1.-rough*.45);return dif*(uSunCol*sh*nl*.318*2.2+amb)+specOut;}
`;
// the friend, when he or she stands between the camera and you: seen through, never in the way
export const VEIL = /* glsl */`uniform vec4 uMate; uniform float uClose; void veil(vec3 p){if(uClose>0.&&distance(uCam,p)<2.4&&uClose>.02+.98*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;if(uMate.w<=0.)return;float d=distance(uCam,p);if(d<3.4&&distance(p,uMate.xyz)<distance(p,uHero.xyz)&&smoothstep(1.7,3.4,d)<uMate.w*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;}`;
export const VERT = /* glsl */`
in vec4 gi; in float layer; in float zone; out vec3 vP; out vec3 vN; out vec2 vUv; flat out float vL; flat out int vZ; out vec4 vG;
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vUv=uv*32.;vL=floor(layer+.5);vZ=int(zone+.5);vG=gi;gl_Position=projectionMatrix*viewMatrix*w;}
`;
export const SURF = (kind) => COMMON + SHADOW + LIGHT + /* glsl */`
uniform sampler2DArray uTexA, uTexB; uniform vec3 uEmit; in vec3 vP; in vec3 vN; in vec2 vUv; flat in float vL; flat in int vZ; in vec4 vG; out vec4 o;
void main(){
 vec3 V=uCam-vP;float dist=length(V);V/=dist;vec3 Ng=normalize(vN);
 float wob=(texture(uNoise,vP.xz*.21+vP.y*.13).a-.5)*.5;vec2 S=sound(vP+vec3(wob));
 ${kind === 'echo' ? 'if(S.x<.5&&peace(vP)<.5)discard;' : kind === 'hush' ? 'S=max(S,dull(vP+vec3(wob)));if(S.x>.5&&peace(vP)<.5)discard;' : ''}
 ${kind === 'solid' ? '' : `{vec3 b=uHero.xyz+vec3(0.,.9,0.)-uCam,q=vP-uCam;float L=length(b),t=dot(q,b)/L,k=smoothstep(1.8,.6,dist);if(L<14.&&t<L-.8)k=max(k,smoothstep(.85,.4,length(q-b*(t/L))));if(k>.01&&k>.02+.98*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;}`} // the view never sticks inside a slab, and never loses the hero behind one
 vec4 A,B;vec3 N;
 if(vL==2.){vec3 w=pow(abs(Ng),vec3(5.));w/=w.x+w.y+w.z;vec3 q=vP/7.;vec4 ax=texture(uTexA,vec3(q.zy,2.)),ay=texture(uTexA,vec3(q.xz,2.)),az=texture(uTexA,vec3(q.xy,2.));vec4 bx=texture(uTexB,vec3(q.zy,2.)),by=texture(uTexB,vec3(q.xz,2.)),bz=texture(uTexB,vec3(q.xy,2.));A=ax*w.x+ay*w.y+az*w.z;B=bx*w.x+by*w.y+bz*w.z;vec3 nx=vec3(0.,bx.y*2.-1.,bx.x*2.-1.),ny=vec3(by.x*2.-1.,0.,by.y*2.-1.),nz=vec3(bz.x*2.-1.,bz.y*2.-1.,0.);N=normalize(Ng+(nx*w.x+ny*w.y+nz*w.z)*1.2);}
 else{A=texture(uTexA,vec3(vUv,vL));B=texture(uTexB,vec3(vUv,vL));
  // bronze: a second, wider reading of the same casting breaks the repeat, and leaves broad areas nearly free of verdigris
  if(vL==4.){vec2 u2=vUv*vec2(.43,.31)+vec2(.37,.13);vec4 A2=texture(uTexA,vec3(u2,4.)),B2=texture(uTexB,vec3(u2,4.));float k=texture(uNoise,vec2(vP.x+vP.z*.6,vP.y*.8+vP.z*.5)*.021).r;float c=smoothstep(.36,.62,k)*smoothstep(-.15,.15,A2.a-A.a);c=max(c,smoothstep(.45,.3,k)*.75);A=mix(A,A2,c);B=mix(B,B2,c);A.rgb=mix(A.rgb,vec3(dot(A.rgb,vec3(.3,.5,.2)))*vec3(.92,1.04,.98),(1.-A.a)*.42);}
 vec3 dp1=dFdx(vP),dp2=dFdy(vP);vec2 u1=dFdx(vUv),u2=dFdy(vUv);vec3 p2=cross(dp2,Ng),p1=cross(Ng,dp1);vec3 T=p2*u1.x+p1*u2.x,Bt=p2*u1.y+p1*u2.y;float im=inversesqrt(max(max(dot(T,T),dot(Bt,Bt)),1e-12));vec2 nm=B.xy*2.-1.;N=normalize(T*im*nm.x+Bt*im*nm.y+Ng*sqrt(max(0.,1.-dot(nm,nm))));}
 vec3 alb=pow(A.rgb,vec3(2.2));float rough=clamp(B.z,.12,1.),tao=B.w,mask=A.a,metal=0.;
 vec4 nz=texture(uNoise,vP.xz*.017+vP.y*.011),nz2=texture(uNoise,vec2(dot(vP.xz,vec2(.7,.7)),vP.y*.12)*.09);
 bool stone=vL<4.||vL==8.;
 if(vL==4.||vL==5.){metal=mask*.92;}
 if(vL==11.||vL==12.){metal=mask;rough=mix(rough,.24,mask);}
 if(stone){alb*=.80+.42*nz.r;alb*=mix(vec3(1.),vec3(.96,.93,.86),nz.g);alb*=1.+(vG.w-.5)*.22;float wall=1.-abs(Ng.y);float streak=smoothstep(.5,.85,nz2.r+.25*nz.b)*wall;alb*=1.-.42*streak;
  alb*=1.04;float up=smoothstep(.55,.9,N.y);float mo=smoothstep(.42,.72,nz.g*.75+texture(uNoise,vP.xz*.11).r*.45-.12+(1.-vG.x)*.22)*up;vec4 gA=texture(uTexA,vec3(vP.xz*.2,7.));vec3 g=pow(gA.rgb,vec3(2.2))*(vZ==4?vec3(.5,.7,.9):vZ==3?vec3(1.35,.85,.45):vec3(1.));alb=mix(alb,g,mo*.8);rough=mix(rough,.95,mo);
  float wet=smoothstep(uFog.z+13.,uFog.z+3.,vP.y);alb*=1.-.45*wet;rough=mix(rough,.45,wet*.6);}
 if(vG.w>1.5){alb=(vG.w<2.5?vec3(.50,.036,.020):vG.w<3.5?vec3(.026,.110,.46):vec3(.72,.66,.54))*(.40+1.15*luma(alb));metal=0.;rough=clamp(rough,.3,.55);}
 /*PLACE_SURF*/
 float awake=uAwake[vZ&7];float alive=max(awake,S.x);
 vec3 mut=mix(vec3(luma(alb)),alb,.55)*vec3(.90,.97,1.06);alb=mix(mut,alb*1.04,alive);
 float ao=vG.x*vG.x*.75+vG.x*.25;ao*=mix(1.,tao,.85);float sh=shadowAt(vP,Ng,vG.z);sh*=smoothstep(0.,.12,dot(Ng,uSun)+.04);
 /*PLACE_SHADE*/
 // contact shadow and landing ring of the hero
 {vec2 h=vP.xz-uHero.xz;float dy=uHero.y-vP.y;if(dy>-.35&&Ng.y>.4){float r=length(h);float fall=exp(-max(dy,0.)*.09);float bl=smoothstep(.62,.05,r)*.75*fall*smoothstep(-.35,-.05,dy);ao*=1.-bl;sh*=1.-bl*(uHero.w>.5?.7:.25);}}
 vec3 sp;vec3 c=lit(alb,N,V,rough,metal,sh,ao,vG.y,sp);
 /*PLACE_LIT*/
 ${kind === 'echo' ? 'float fr=pow(1.-max(dot(N,V),0.),3.);c+=vec3(1.,.66,.26)*(mask*.9+.05+fr*.22)*(.8+.2*sin(uTime*2.+vP.x));' : ''}
 ${kind === 'hush' ? 'float fr=pow(1.-max(dot(N,V),0.),3.);c+=vec3(.34,.22,.95)*(mask*.55+fr*.25)*(.7+.3*sin(uTime*1.3+vP.x*.7+vP.y));' : ''}
 // reach of the ring you would make by landing now
 if(uPreview.w>.1){float d=abs(distance(vP,uPreview.xyz)-uPreview.w);c+=vec3(1.,.7,.3)*exp(-sq(d*9.))*.55*(.6+.4*step(.5,fract(atan(vP.x-uPreview.x,vP.z-uPreview.z)*24.)));}
 {vec2 h=vP.xz-uHero.xz;float dy=uHero.y-vP.y;if(uHero.w>.5&&dy>.5&&Ng.y>.6){float r=length(h);c+=uSunCol*.10*exp(-sq((r-.46)*26.))*exp(-dy*.05);}}
 c+=uEmit*(.25+A.a*A.a*1.4)*(.35+.65*pow(max(dot(N,V),0.),.6));
 c+=${kind === 'hush' ? 'vec3(.45,.3,1.3)' : 'vec3(1.35,.80,.30)'}*S.y*S.y*(${kind === 'solid' ? '.30+.5*A.a*0.' : '1.5'});
 c=air(c,vP);if(!(luma(c)<1e4))c=vec3(0.);o=vec4(min(c,vec3(60.)),0.);}
`;
export const DEPTH_FRAG = kind => COMMON + `in vec3 vP; out vec4 o; void main(){${kind === 'echo' ? 'if(sound(vP).x<.5&&peace(vP)<.5)discard;' : kind === 'hush' ? 'if(max(sound(vP).x,dull(vP).x)>.5&&peace(vP)<.5)discard;' : ''}o=vec4(1.);}`;
export const DEPTH_VERT = `out vec3 vP; void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
