// Duet: the organ
export default {
  id: 'organ', camp: 'duet', rec: 'duet', name: 'The organ', live: true, lanterns: ['e0', 'e1', 'e2', 'e3', 'e4', 'e5'],
  zones: { 8: { loop: ['z8', 96 * 60 / 84, .54], az: 46, el: 17, sun: [1.0, .54, .30], sunI: 6.2, zen: [.08, .10, .34], hor: [.62, .36, .46], haze: [.30, .23, .40], hazeSun: [1.5, .66, .40], gnd: [.24, .17, .24], fog: .0016, fogB: .05, mistY: -14, exp: .98, cloud: .55, stars: .3, sat: 1.16, bloom: 1.1 } },
  slots: ['tin', 'ivory'], tiles: [[4, 4], [3, 3]], surf: 'if(vL==13.)metal=mask*.95;',
  load: () => import('../duo/organ/index.js'),
};
