// Echo Canyon: late afternoon to night in red rock. The walls come closer all the way
const DAY = { wind: .5, gale: .10, loop: ['z40', 80, .6], az: 200, el: 42, sun: [1.0, .84, .62], sunI: 6.4, zen: [.10, .25, .52], hor: [.60, .68, .76], haze: [.50, .42, .38], hazeSun: [1.15, .84, .55], gnd: [.40, .24, .16], fog: .0016, fogB: .06, mistY: -46, exp: .86, cloud: .38, stars: 0, sat: 1.06, bloom: .9 };
const NIGHT = { ...DAY, wind: .3, gale: .05, loop: ['z45', 80, .6], az: 38, el: 52, sun: [.60, .72, 1.0], sunI: 2.9, zen: [.022, .036, .098], hor: [.105, .096, .170], haze: [.048, .050, .094], hazeSun: [.16, .18, .30], gnd: [.100, .070, .082], fog: .0022, mistY: -46, exp: 2.0, cloud: .22, stars: 1, sat: 1.04, bloom: 1.35 };
export default {
  id: 'canyon', camp: 'solo', rec: 'canyon', name: 'Echo Canyon', live: true, waves: 14, vista: { p: [-12, 3.4, -24], look: [-4, 9, 60], zone: 40 },
  zones: {
    40: DAY, 41: { ...DAY, az: 204, el: 36 },
    42: { ...DAY, loop: ['z42', 80, .6], az: 300, el: 22, sun: [1.0, .68, .40], sunI: 6.4, zen: [.11, .20, .42], hor: [.84, .60, .46], haze: [.50, .36, .31], hazeSun: [1.4, .82, .44], mistY: -46, exp: 1.26, cloud: .45 },
    43: { ...DAY, loop: ['z42', 80, .6], az: 346, el: 10.5, sun: [1.0, .50, .22], sunI: 6.2, zen: [.12, .13, .30], hor: [1.0, .48, .28], haze: [.48, .27, .25], hazeSun: [1.9, .80, .34], gnd: [.34, .18, .15], mistY: -46, exp: 1.14, cloud: .60, sat: 1.10, bloom: 1.15 },
    44: { ...DAY, loop: ['z44', 80, .6], az: 297, el: 15, sun: [1.0, .40, .18], sunI: 5.4, zen: [.055, .060, .175], hor: [.66, .27, .27], haze: [.22, .135, .20], hazeSun: [1.2, .44, .30], gnd: [.16, .095, .12], mistY: -46, exp: 1.3, cloud: .50, stars: .3, sat: 1.10, bloom: 1.25 },
    45: { ...NIGHT, zen: [.032, .046, .130], hor: [.20, .12, .19], haze: [.07, .058, .105], stars: .7, exp: 1.8 }, 46: NIGHT, 47: { ...NIGHT, loop: null, az: 30, el: 40, exp: 2.1 },
  },
  slots: ['rock', 'ear', 'dust'], tiles: [[14, 14], [6, 6], [7, 7]],
  uniforms: T => ({ uFar: { value: new T.Vector4(0, 0, 0, 0) }, uEar: { value: Array.from({ length: 4 }, () => new T.Vector4()) } }),
  common: `uniform vec4 uFar; uniform vec4 uEar[4];
// an ear that has just been struck shines in its lines, from the middle outwards
float ears(vec3 p){float g=0.;for(int i=0;i<4;i++){vec4 e=uEar[i];if(e.w<.01)continue;float d=distance(p,e.xyz);g=max(g,e.w*smoothstep(9.,5.,d)*(.45+.55*sin(d*2.6-uTime*16.)));}return g;}
vec3 farRing(vec3 p){if(uFar.w<=0.)return vec3(0.);float d=(distance(p.xz,uFar.xy)-uFar.z)/(1.+distance(p,uCam)*.010),g=exp(-d*d*.05)*1.5+exp(-d*d*.004)*.30;if(d<0.)g+=exp(d*.03)*.13;return vec3(1.35,.78,.30)*g*uFar.w;}
`,
  // dust lies on whatever is flat; the layers of the rock differ from height to height
  surf: `if(stone){float up=smoothstep(.55,.9,N.y),m=smoothstep(.30,.62,nz.g*.7+texture(uNoise,vP.xz*.11).r*.5-.10+(1.-vG.x)*.30)*up;vec3 b=pow(A.rgb,vec3(2.2))*(.56+.40*nz.r)*vec3(1.08,.86,.72);alb=mix(b,vec3(.46,.24,.13)*(.8+.4*nz.b),m*.9);rough=mix(rough,.95,m);}
 if(vL==13.){alb=mix(alb,vec3(.40,.155,.080)*(.55+1.1*luma(alb)),.42);float y=vP.y+3.*(texture(uNoise,vP.xz*.004).r-.5);float b1=texture(uNoise,vec2(.31,y*.0117)).r,b2=texture(uNoise,vec2(.77,y*.031)).g;alb*=mix(vec3(.80,.70,.66),vec3(1.16,1.10,1.02),smoothstep(.36,.62,b1));alb=mix(alb,vec3(luma(alb))*vec3(1.30,1.06,.82),smoothstep(.55,.70,b2)*.55);float st=smoothstep(.52,.80,texture(uNoise,vec2(vP.x+vP.z,vP.y*.07)*.06).r)*(1.-abs(Ng.y));alb*=1.-.42*st;float du=smoothstep(.62,.92,N.y+nz.g*.2-.1);alb=mix(alb,vec3(.44,.225,.12)*(.8+.4*nz.r),du*.85);}
 if(vL==15.)alb=mix(alb,vec3(.42,.22,.12)*(.5+1.*luma(alb)),.5)*.82;`,
  // light finds its way down between pale walls: no corner is quite dark
  shade: 'ao=.40*mix(1.,tao,.7)+.60*sqrt(max(ao,0.));',
  lit: `c+=farRing(vP)*(.35+.65*ao);if(vL==14.)c+=vec3(1.35,.72,.24)*(mask*(S.x*(.9+1.3*S.y)+ears(vP)*3.2)+ears(vP)*.10);
 // in the end the whole canyon glows from below
 if(uSong.y<9e3){float g=smoothstep(uSong.y+.5,uSong.y-9.,vP.y);c+=alb*vec3(1.35,.70,.26)*g*ao*.72;}`,
  load: () => import('../solo/canyon.js'),
};
