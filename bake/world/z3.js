// TIERCE. Late afternoon, wind, red leaves. Drums give your fall back to you.
import { arcade, floorBell, lantern, echo, PI, tree, perch, mural, arrival, court, drum, parapet } from '../build.js';
const banner = (k, x, y, z, w, h, yaw = 0, c) => k.ent({ t: 'banner', p: [x, y, z], w, h, yaw, c });
export default function (k) {
  k.ent({ t: 'dock', id: 'd1b', p: [-74.08, -0.05, 25.50], y: -0.785 }); arrival(k, 'c9', { d: 95, g: 11 }); mural(k, -51, 0, 14.6, 0, 2); tree(k, -55.4, 0, 16.2, 1, 1);
  arcade(k, -50, 52, 1, -1, { n: 8, spring: 10, d: 3, gone: i => i === 2 || i === 3 || i === 7, seed: 9 });
  // P1: the first drum and a wall
  drum(k, -44.8, .95, 21, 1.7, 'd1', { cap: 12, stand: false, h: .92 }); k.cyl(-44.8, .02, 21, 1.5, .3, { m: 1, seg: 28 });
  k.plat(-34.6, 5.6, 20, 13.2, 14, { d: 100 }); k.box(-41.3, 5.7, 20, .7, .5, 14.4, { m: 8, b: .06, uvs: .5, col: false }); k.grass(-36, 5.62, 17, 9, 7, 11); lantern(k, -38.4, 5.6, 24.6, 'c10', PI / 2); tree(k, -38.6, 5.6, 15, 1.15, 1); k.column(-29.6, 5.6, 25.4, .8, 9); k.column(-29.6, 5.6, 14.6, .8, 9); banner(k, -29.6, 13.8, 24.4, 2.2, 7, PI / 2); banner(k, -29.6, 13.8, 15.6, 2.2, 7, PI / 2);
  // P2: stepping across the chasm on what you had when you left
  for (const [i, x] of [[2, -22.4], [3, -13.8], [4, -5.2]]) { drum(k, x, -.4, 20, 2, 'd' + i, { cap: 14, d: 95 }); } k.ent({ t: 'hand', id: 'h6', p: [-13.8, 12.7, 20] });
  k.plat(6.6, 5.6, 19, 14.2, 16, { d: 100 }); k.grass(3, 5.62, 14, 7, 5, 11); k.grass(11, 5.62, 24, 5, 5, 9); lantern(k, 2, 5.6, 14, 'c11', PI / 2); tree(k, 12.2, 5.6, 12.6, 1.25, 1);
  // P3: give the bell a real fall
  drum(k, 3.6, 6.35, 23.4, 1.6, 'd5', { cap: 14, stand: false, h: .72 }); k.cyl(3.6, 5.62, 23.4, 1.45, .5, { m: 1, seg: 28 }); floorBell(k, 8.6, 5.62, 18.6, 2.2, 'b10');
  k.column(9.4, 5.6, 25.4, .85, 11); k.ent({ t: 'hand', id: 'h5', p: [9.4, 17.9, 25.4] });
  [[17.4, 6.6, 18.6], [21.3, 7.9, 18], [25.1, 9.3, 18.6], [28.9, 10.7, 18], [32.6, 12, 18.5], [36.2, 13.1, 18]].forEach(p => echo(k, ...p, 2.6, 2.8));
  k.plat(45, 13.6, 17, 12, 15, { d: 108 }); k.grass(46, 13.62, 13, 8, 6, 11); lantern(k, 41, 13.6, 13, 'c12', PI / 2); tree(k, 49, 13.6, 12, 1.1, 1); k.column(40, 13.6, 23.6, .7, 7, { broken: .6 }); banner(k, 40, 18.3, 22.8, 1.6, 3.6, PI / 2);
  // P4: a drum that is only there while the bell sings
  floorBell(k, 44.4, 13.62, 20.6, 1.5, 'b11'); k.as('echo', () => drum(k, 47, 12.8, 28.4, 1.9, 'd6', { cap: 14 }));
  k.box(54.4, 21.6, 25.4, 4.2, 1, 4.2, { m: [1, 3] }); k.box(54.4, 20.7, 25.4, 3.2, 100, 3.2, { m: 0, sub: 3 }); k.cornice(54.4, 21.5, 25.4, 4.2, 4.2, { s: .4 }); k.grass(54.4, 21.62, 25.4, 3, 3, 12); banner(k, 54.4, 20.4, 27.3, 2.4, 8, 0);
  court(k, 54, 7.6, 35, 'm3', 11, { d: 100, cols: [[6, .6], [1.6, 1], [2.3, .4], [3.3, .8], [4.7, 1]] }); drum(k, 49, 8.3, 31.4, 1.1, 'd7', { cap: 5, stand: false, h: .67 }); k.cyl(49, 7.62, 31.4, 1, .5, { m: 1, seg: 24 });
  k.ent({ t: 'dock', id: 'd2a', p: [71.51, 7.55, 57.14], y: -0.15 });
  perch(k, 'c9', [[-44.8, 1, 23.4], [-40.8, 5.7, 21]]); perch(k, 'c10', [[-28.6, 5.6, 20], [-13.8, -.3, 20], [.2, 5.6, 18]]); perch(k, 'c11', [[3.6, 6.4, 24.6], [8.6, 5.7, 15.6], [28.9, 11.3, 20], [40, 13.6, 17]]); perch(k, 'c12', [[44.4, 13.7, 23.2], [54.4, 21.7, 26.6], [54, 7.7, 40]]);
}
