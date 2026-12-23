// Light and air for each movement. Plain data: used by the light baker, the renderer and the audio.
const dir = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return { x: Math.sin(a) * Math.cos(e), y: Math.sin(e), z: Math.cos(a) * Math.cos(e) }; };
export const ZONES = [
  { name: '', az: 118, el: 13, sun: [1.0, .60, .34], sunI: 7.0, zen: [.10, .20, .38], hor: [.62, .50, .50], haze: [.36, .44, .54], hazeSun: [1.25, .70, .42], gnd: [.20, .22, .24], fog: .0021, fogB: .075, mistY: -5, exp: 1.0, cloud: .52, stars: .12, sat: 1.0, bloom: 1 },
  { name: 'Hum', az: 118, el: 13, sun: [1.0, .60, .34], sunI: 7.0, zen: [.10, .20, .38], hor: [.62, .50, .50], haze: [.36, .44, .54], hazeSun: [1.25, .70, .42], gnd: [.20, .22, .24], fog: .0021, fogB: .075, mistY: -5, exp: 1.0, cloud: .52, stars: .12, sat: 1.0, bloom: 1 },
  { name: 'Prime', az: 150, el: 32, sun: [1.0, .86, .66], sunI: 5.6, zen: [.10, .27, .56], hor: [.60, .74, .84], haze: [.46, .60, .72], hazeSun: [1.1, .92, .70], gnd: [.30, .30, .26], fog: .0016, fogB: .07, mistY: -5, exp: .95, cloud: .62, stars: 0, sat: 1.05, bloom: .8 },
  { name: 'Tierce', az: 262, el: 15, sun: [1.0, .50, .20], sunI: 5.6, zen: [.13, .15, .25], hor: [.62, .42, .32], haze: [.40, .34, .36], hazeSun: [1.5, .66, .28], gnd: [.24, .18, .15], fog: .0024, fogB: .06, mistY: -5, exp: 1.0, cloud: .85, stars: 0, sat: 1.08, bloom: 1.1 },
  { name: 'Quint', az: 20, el: 34, sun: [.52, .68, 1.0], sunI: 1.9, zen: [.010, .022, .062], hor: [.055, .10, .18], haze: [.030, .058, .12], hazeSun: [.13, .19, .32], gnd: [.02, .03, .05], fog: .0018, fogB: .07, mistY: -5, exp: 2.25, cloud: .45, stars: 1, sat: 1.0, bloom: 1.4 },
  { name: 'Nominal', az: 75, el: 9, sun: [1.0, .56, .36], sunI: 5.6, zen: [.12, .20, .44], hor: [.95, .58, .50], haze: [.62, .50, .60], hazeSun: [1.7, .85, .55], gnd: [.40, .32, .34], fog: .0012, fogB: .06, mistY: 118, exp: 1.0, cloud: .40, stars: .25, sat: 1.05, bloom: 1.2 },
  { name: '', az: 118, el: 13 },
  { name: 'The belfry', az: 34, el: 25, sun: [1.0, .70, .38], sunI: 6.6, zen: [.06, .19, .40], hor: [.52, .52, .48], haze: [.28, .37, .40], hazeSun: [1.3, .78, .40], gnd: [.20, .20, .19], fog: .0024, fogB: .05, mistY: -16, exp: .94, cloud: .5, stars: 0, sat: 1.16, bloom: 1.0 },
];
export const SUNS = ZONES.map(z => dir(z.az, z.el));
for (const S of SUNS) { S.isVector3 = true; }
