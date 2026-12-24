// Duet: the moon
export default {
  id: 'moon', camp: 'duet', rec: 'duet', name: 'The moon', live: true, lanterns: ['g0', 'g1', 'g2', 'g3', 'g4'], lines: true, waves: 7, extra: 'giant.dat',
  zones: { 10: { loop: ['z10', 48 * 60 / 54, .56], az: 91, el: 21, sun: [.60, .74, 1.0], sunI: 2.3, zen: [.010, .020, .066], hor: [.06, .10, .20], haze: [.040, .066, .14], hazeSun: [.16, .22, .36], gnd: [.05, .07, .11], fog: .0016, fogB: .06, mistY: -14, exp: 1.25, cloud: .34, stars: 1, sat: 1.05, bloom: 1.4 } },
  common: '#define NODISK\n',
  slots: ['snow'], tiles: [[6, 6]], surf: 'if(vL==13.){alb*=1.12;rough=mix(rough,.2,mask*step(.985,hash(floor(vP.xz*38.)+floor(uCam.xz*3.+uCam.y*2.))));}',
  load: () => import('../duo/moon/index.js'),
};
