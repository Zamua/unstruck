// Duet: the strings
export default {
  id: 'strings', camp: 'duet', rec: 'duet', name: 'The strings', live: true, lanterns: ['f0', 'f1', 'f2', 'f3', 'f4', 'f5'],
  zones: { 9: { loop: ['z9', 96 * 60 / 76, .54], az: 72, el: 7, sun: [1.0, .40, .16], sunI: 6.4, zen: [.10, .06, .18], hor: [.80, .30, .16], haze: [.42, .18, .16], hazeSun: [1.9, .62, .22], gnd: [.26, .12, .12], fog: .0015, fogB: .05, mistY: -14, exp: .98, cloud: .62, stars: .1, sat: 1.16, bloom: 1.1 } },
  slots: ['spruce', 'gilt'], tiles: [[3, 3], [2.4, 2.4]], surf: 'if(vL==14.){metal=mask*.72;alb*=1.25;rough=max(rough,.30);}if(vL==11.){alb*=.5;mask*=.55;}', lines: true, waves: 14,
  load: () => import('../duo/strings/index.js'),
};
