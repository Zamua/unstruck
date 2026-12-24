// The Dancing Sand: light and air. Morning, noon, a storm, and the evening after it
const base = { wind: .8, gale: .12, fogB: .030, mistY: -40, stars: 0 };
export default { id: 'sand', camp: 'solo', rec: 'sand', name: 'The Dancing Sand', live: true, vista: { p: [-26, 14, -12], look: [40, 1, 7], zone: 32 },
  // no moss here: whatever lies flat has sand on it, and the wind has polished the edges
  surf: 'if(stone){float up=smoothstep(.55,.9,N.y),m=smoothstep(.30,.62,nz.g*.7+texture(uNoise,vP.xz*.11).r*.5-.10+(1.-vG.x)*.30)*up;vec3 sd=mix(vec3(.60,.36,.165),vec3(.80,.55,.29),texture(uNoise,vP.xz*.09).r)*(.86+.28*texture(uNoise,vP.xz*.71).b);vec3 b=pow(A.rgb,vec3(2.2))*(.56+.40*nz.r)*vec3(1.05,.92,.77);alb=mix(b,sd*.86,m*.92);rough=mix(rough,.95,m);}',
  load: () => import('../solo/sandgame.js'),
  zones: {
  32: { ...base, loop: ['z32', 72 * 60 / 76, .56], name: '', az: 128, el: 17, sun: [1.0, .70, .42], sunI: 6.3, zen: [.13, .27, .50], hor: [.80, .62, .46], haze: [.62, .47, .36], hazeSun: [1.35, .82, .42], gnd: [.42, .28, .16], fog: .0012, exp: .80, cloud: .30, sat: 1.06, bloom: .9 },
  33: { ...base, wind: .4, gale: .07, loop: ['z33', 62.069, .56], name: '', az: 168, el: 47, sun: [1.0, .88, .68], sunI: 7.4, zen: [.10, .26, .56], hor: [.56, .60, .62], haze: [.52, .47, .38], hazeSun: [.95, .80, .56], gnd: [.50, .36, .22], fog: .0013, exp: .56, cloud: .22, sat: 1.16, bloom: .7 },
  34: { ...base, wind: 1.8, gale: .42, loop: ['z34', 112 * 60 / 104, .56], name: '', az: 212, el: 24, sun: [1.0, .52, .20], sunI: 3.6, zen: [.40, .24, .12], hor: [.60, .34, .15], haze: [.62, .34, .15], hazeSun: [1.2, .56, .20], gnd: [.34, .20, .10], fog: .0150, exp: .92, cloud: .0, sat: 1.08, bloom: 1.0 },
  35: { ...base, wind: .5, gale: .08, loop: ['z35', 72 * 60 / 66, .60], name: '', az: 84, el: 7.5, sun: [1.0, .50, .22], sunI: 6.6, zen: [.09, .15, .36], hor: [.80, .46, .34], haze: [.42, .28, .28], hazeSun: [1.7, .72, .30], gnd: [.34, .21, .15], fog: .0012, exp: .98, cloud: .55, sat: 1.10, bloom: 1.1 },
  } };
