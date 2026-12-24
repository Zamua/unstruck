// Duet: the belfry
export default {
  id: 'belfry', camp: 'duet', rec: 'duet', name: 'The belfry', live: true, lanterns: ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6'],
  zones: { 7: { loop: ['z7', 128 * 60 / 92, .56], az: 34, el: 25, sun: [1.0, .70, .38], sunI: 6.6, zen: [.06, .19, .40], hor: [.52, .52, .48], haze: [.28, .37, .40], hazeSun: [1.3, .78, .40], gnd: [.20, .20, .19], fog: .0024, fogB: .05, mistY: -16, exp: .94, cloud: .5, stars: 0, sat: 1.16, bloom: 1.0 } },
  load: () => import('../duo/belfry/index.js'),
};
