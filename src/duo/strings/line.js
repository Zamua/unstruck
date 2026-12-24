// A string as the eye sees it: a thin round thing that blurs into a spindle when it sings, with still places where a finger (or a foot) rests on it, and a wave that runs along it
import * as THREE from 'three'; import { COMMON, SHADOW, LIGHT } from '../../gl.js'; import { mat, blendAdd } from '../../render.js'; import { v } from '../gfx.js';
const VS = `uniform vec3 uA,uD;uniform float uR,uSag,uAmp,uBows,uTall;uniform vec3 uW[4];out vec3 vP;out vec3 vN;out vec2 vS;out float vG;out float vX;
void main(){float L=length(uD);vec3 T=uD/L,S=normalize(cross(T,abs(T.y)>.7?vec3(1.,0.,0.):vec3(0.,1.,0.))),H=cross(S,T);if(uTall>.5){vec3 q=S;S=H;H=q;}
 float t=position.y,s=t*L,e=uAmp*abs(sin(3.14159*t*uBows)),d=0.;vG=0.;for(int i=0;i<4;i++){float x=abs(s-uW[i].x)-uW[i].y;float h=exp(-x*x*.55)*uW[i].z;d+=h;vG+=h;}
 vec3 c=uA+uD*t-vec3(0.,uSag*4.*t*(1.-t),0.);float far=distance(uCam,c),r=max(uR,far*.0010);vN=S*position.x+H*position.z;vX=position.z;
#ifdef VEIL
 c+=H*d;c+=S*position.x*r+H*position.z*(r+e);vG=e/max(.02,uAmp);
#else
 c+=H*(d+e*sin(uTime*(41.+uBows*9.)+s*.02))+(S*position.x+H*position.z)*r;vG=vG*2.4+e*3.;
#endif
 vS=vec2(s,far);vP=c;gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);}`;
const geo = {}, tube = n => geo[n] ||= new THREE.CylinderGeometry(1, 1, 1, 10, n, true).translate(0, .5, 0);
export class Line {
  // kind: 1 wound with bronze (one can run on it), 0 gut. zone: whose colours it has
  constructor(R, A, D, o) { this.u = { uA: { value: A }, uD: { value: D }, uR: { value: o.r }, uSag: { value: o.sag || 0 }, uAmp: { value: 0 }, uBows: { value: 1 }, uTall: { value: o.tall ? 1 : 0 }, uW: { value: [0, 1, 2, 3].map(() => v(0, 0, 0)) }, uHot: { value: 0 }, uC: { value: v(...(o.c || [.62, .40, .18])) }, uWound: { value: o.wound ? 1 : 0 } };
    const opt = { uniforms: this.u }, seg = Math.round(Math.max(24, Math.min(180, D.length() * (o.road ? 2.4 : 1.1)))), W = v(0, 0, 0);
    this.m = mat(VS, COMMON + SHADOW + LIGHT + `uniform vec3 uC,uD;uniform float uHot,uWound;in vec3 vP;in vec3 vN;in vec2 vS;in float vG;in float vX;out vec4 o;void main(){vec3 V=normalize(uCam-vP),N=normalize(vN);float near=smoothstep(26.,5.,vS.y)*uWound;float w=vS.x*64.;N=normalize(N+near*.7*cos(w)*normalize(uD));vec3 alb=uC*(1.-near*.5*(.5-.5*sin(w)));float al=max(uAwake[${o.zone & 7}],sound(vP).x);alb=mix(mix(vec3(luma(alb)),alb,.55),alb,al);float sh=shadowAt(vP,normalize(vN),1.);vec3 sp;vec3 c=lit(alb,N,V,mix(.42,.34,uWound),mix(.25,.85,uWound),sh,1.,0.,sp);c+=vec3(1.5,.72,.20)*(uHot+vG*(.12+uHot*.6));o=vec4(air(c,vP),0.);}`, opt);
    this.q = new THREE.Mesh(tube(seg), this.m); this.q.frustumCulled = false; R.scene.add(this.q);
    if (o.shadow !== false) { const dm = mat(VS, COMMON + `in vec3 vP;out vec4 o;void main(){o=vec4(1.);}`, opt); dm.polygonOffset = true; dm.polygonOffsetFactor = 2; dm.polygonOffsetUnits = 4; R.addCaster(this.q, dm); }
    // the blur: brightest where the string turns round, which is at its edges
    this.b = new THREE.Mesh(tube(seg), mat(`#define VEIL\n` + VS, COMMON + `uniform float uHot,uAmp;in vec3 vP;in vec3 vN;in vec2 vS;in float vG;in float vX;out vec4 o;void main(){float a=.05+.75*pow(abs(vX),5.);a*=smoothstep(.0,.35,vG)*min(1.,uAmp*9.)*smoothstep(.6,2.2,vS.y);o=vec4(vec3(1.5,.80,.28),a*.55);}`, { ...blendAdd, side: THREE.DoubleSide, uniforms: this.u })); this.b.frustumCulled = false; this.b.renderOrder = 57; this.b.visible = false; R.scene.add(this.b); }
  show(on) { this.q.visible = on; if (!on) this.b.visible = false; }
  set(amp, bows, hot, waves) { const u = this.u; u.uAmp.value = amp; u.uBows.value = bows; u.uHot.value = hot; this.b.visible = this.q.visible && amp > .012; for (let i = 0; i < 4; i++) { const w = waves[i]; w ? u.uW.value[i].set(w.s, w.x, w.h) : u.uW.value[i].set(0, 0, 0); } }
}
