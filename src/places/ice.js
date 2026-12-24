// The Singing Ice: a frozen lake with a drowned town in it, the glacier that feeds it, and the hollow underneath
const NIGHT = { wind: .35, gale: .12, loop: ['z24', 80, .6], az: 212, el: 27, sun: [.62, .78, 1.0], sunI: 1.7, zen: [.006, .017, .050], hor: [.024, .066, .104], haze: [.020, .052, .084], hazeSun: [.10, .16, .25], gnd: [.030, .052, .078], fog: .0014, fogB: .07, mistY: -13, exp: 1.9, cloud: .30, stars: 1, sat: 1.08, bloom: 1.35 };
export default {
  id: 'ice', camp: 'solo', rec: 'ice', name: 'The Singing Ice', live: true, waves: 12, extra: 'giant.dat', vista: { p: [-9, 3.4, 2], look: [6, 7, 60], zone: 24 },
  zones: {
    24: NIGHT,
    25: { ...NIGHT, wind: .8, gale: .2, loop: ['z25', 80, .6], zen: [.008, .015, .056], hor: [.034, .062, .118], haze: [.026, .048, .092], gnd: [.026, .046, .076], mistY: -2, fogB: .06 },
    26: { ...NIGHT, wind: .1, gale: .05, loop: ['z26', 72, .6], sunI: 1.5, el: 78, zen: [.010, .05, .085], hor: [.016, .075, .115], haze: [.010, .050, .078], hazeSun: [.03, .09, .12], gnd: [.012, .055, .085], fog: .006, mistY: -60, exp: 2.1, stars: 0, cloud: 0 },
    27: { ...NIGHT, loop: null, az: 68.8, el: 4.5, sun: [1.0, .52, .26], sunI: 5.2, zen: [.045, .095, .23], hor: [.46, .31, .29], haze: [.22, .215, .30], hazeSun: [1.35, .60, .30], gnd: [.10, .12, .17], exp: 1.2, stars: .35, cloud: .42, sat: 1.05, bloom: 1.3 },
  },
  slots: ['snow', 'ice', 'rime'], tiles: [[6, 6], [9, 9], [4, 4]],
  uniforms: T => ({ uAur: { value: null }, uAurK: { value: 1 }, uFar: { value: new T.Vector4(0, 0, 0, 0) } }),
  // the northern light is painted once a frame on a small picture of the whole sky, so that the ice and the water can show it as well
  common: `uniform sampler2D uAur; uniform float uAurK; uniform vec4 uFar;
// the stroke, running on over the land: centre, radius, strength
vec3 farRing(vec3 p){if(uFar.w<=0.)return vec3(0.);float d=distance(p.xz,uFar.xy)-uFar.z,g=exp(-d*d*.03)*1.5+exp(-d*d*.0022)*.30;if(d<0.)g+=exp(d*.022)*.13;return vec3(1.35,.78,.30)*g*uFar.w;}
vec3 aurora(vec3 d){float y=max(d.y,0.);return textureLod(uAur,vec2(atan(d.x,d.z)*.1591549+.5,pow(y,.6)),0.).rgb*uAurK*4.*smoothstep(-.02,.05,d.y);}
`,
  surf: `if(stone){alb=mix(vec3(luma(alb))*vec3(.93,1.,1.09),alb,.3);float pw=smoothstep(.34,.62,nz.g*.6+texture(uNoise,vP.xz*.23).r*.5)*smoothstep(.6,.95,Ng.y);alb=mix(alb,vec3(.80,.86,.93),pw*.9);}
 if(vL==13.){float gl=step(.9965,hash(floor(vP.xz*31.+vP.y*17.)+floor(uCam.xz*2.5+uCam.y*2.)));rough=mix(rough,.12,gl);alb*=1.+2.5*gl;}
 if(vL==14.){alb*=.78;alb=mix(alb,vec3(.80,.87,.93),smoothstep(.35,.85,Ng.y+nz.g*.35-.18)*.85);rough=max(.24,mix(rough,.6,smoothstep(.4,.8,Ng.y)));}`,
  lit: `c+=farRing(vP)*(.35+.65*ao);if(vL==14.){float th=1.-smoothstep(.2,.9,Ng.y);float bk=pow(max(dot(-V,uSun),0.),2.);c+=th*(vec3(.012,.075,.115)*(.55+.9*mask)+vec3(.03,.13,.17)*bk*luma(uSunCol))*(.45+.75*nz.r)*(.35+.65*ao);}
 if(vL==13.||vL==14.)c+=alb*aurora(normalize(N+vec3(0.,.6,0.)))*.16*ao;`,
  load: () => import('../solo/ice.js'),
};
