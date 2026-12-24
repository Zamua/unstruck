// Duet: the rain
export default {
  id: 'rain', camp: 'duet', rec: 'duet', name: 'The rain', live: false, lanterns: ['h0', 'h1', 'h2', 'h3', 'h4', 'h5'],
  zones: { 11: { loop: ['z11', 96 * 60 / 84, .5], az: 96, el: 11, sun: [.30, .42, .66], sunI: 2.0, zen: [.030, .060, .125], hor: [.14, .22, .30], haze: [.085, .135, .18], hazeSun: [.36, .44, .50], gnd: [.05, .07, .09], fog: .0042, fogB: .09, mistY: -6, exp: 1.22, cloud: .95, stars: 0, sat: 1.12, bloom: 1.25 } },
  slots: ['paper', 'lacquer', 'bamboo'], tiles: [[3, 3], [3, 3], [1.8, .55]],
  waves: 14,
  load: () => import('../duo/rain/index.js'),
};
