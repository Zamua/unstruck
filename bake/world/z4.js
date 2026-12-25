// QUINT. Night. Dark stone that is only there in silence. Now it matters how quiet you are.
import { arcade, floorBell, lantern, echo, hush, PI, tree, perch, mural, arrival, court, parapet, hangBell } from '../build.js';
export default function (k) {
  k.ent({ t: 'dock', id: 'd2b', p: [-78.14, -0.05, 26.92], y: -0.785 }); arrival(k, 'c13', { d: 130, g: 8 }); mural(k, -51, 0, 14.6, 0, 3); tree(k, -44.4, 0, 15.8, .95);
  arcade(k, -50, 52, -3, -1, { n: 9, spring: 9, d: 2.8, gone: i => i === 4 || i === 5, seed: 13 });
  // P1: a gate that sound opens, a bridge that sound breaks
  k.box(-42.4, 5.2, 24.2, 1.5, 5.2, 5, { m: [0, 1] }); k.box(-42.4, 5.2, 15.8, 1.5, 5.2, 5, { m: [0, 1] }); k.box(-42.4, 6.4, 20, 1.9, 1.4, 13.6, { m: [8, 1, 1], b: .1, uvs: .7 }); hush(k, -42.4, 4.98, 20, 1.1, 5, 3.4); floorBell(k, -46.8, .02, 20, 1.2, 'b12');
  k.box(-39.2, 0, 20, 5.6, .9, 4.6, { m: [1, 3] }); k.box(-39.2, -.8, 20, 4.4, 100, 3.4, { m: 0, sub: 3 }); for (const x of [-34.6, -31.2, -27.9]) hush(k, x, 0, 20, 3.3, .8, 3.6);
  k.plat(-19, 0, 20, 14, 15, { d: 130 }); k.grass(-22, .02, 24, 7, 6, 9, { fl: .2 }); lantern(k, -23.4, 0, 16, 'c14', PI / 2); k.column(-24.6, 0, 26, .75, 8); k.column(-13.6, 0, 26, .75, 8, { broken: .7 }); tree(k, -20, 0, 26, 1);
  // a small room behind dark stone
  k.box(-19, 4, 9.2, 5.4, 4.6, 1, { m: 0 }); for (const s of [-1, 1]) k.box(-19 + s * 2.3, 4, 10.9, .8, 4.6, 3.2, { m: 0 }); k.box(-19, 4.6, 10.7, 5.8, .7, 4.2, { m: 1, b: .12 }); k.box(-19, 0, 10.8, 5.2, 1, 4, { m: [1, 3] }); k.box(-19, -.9, 10.8, 4, 40, 3, { m: 0, sub: 3 }); hush(k, -19, 3.9, 12.6, 3.7, 3.9, .9); k.ent({ t: 'hand', id: 'h7', p: [-19, 1.2, 10.6] });
  // P2: change stones as the sound goes by
  floorBell(k, -16, .02, 20, 1.7, 'b13'); echo(k, -9.4, .1, 20, 2.7, 3); echo(k, -5.3, .2, 20.4, 2.7, 3); hush(k, -.9, .3, 20, 2.9, .8, 3.2); hush(k, 3.3, .2, 19.6, 2.9, .8, 3.2);
  k.plat(13.2, 0, 19, 13.4, 14, { d: 130 }); k.grass(11, .02, 15, 8, 5, 9, { fl: .2 }); lantern(k, 8.8, 0, 23.4, 'c15', PI / 2); k.column(8, 0, 13.4, .7, 7, { broken: .45 });
  // P3: a lidded well over a small bell
  k.box(17.4, 1.9, 22.4, 3, 2, 3, { m: [0, 3] }); k.box(20.2, 3.9, 22.2, 3, 60, 3, { m: [0, 3], sub: 3 });
  const X = 26.4, Z = 19, w = 1.7, o = 3.5; for (const s of [-1, 1]) k.box(X, 6, Z + s * (o - w / 2), o * 2, s < 0 ? 17 : 17, w, { m: [0, 3], sub: 2.4, n: .07 }); k.box(X - o + w / 2, 6, Z, w, 17, o * 2 - w * 2 + .1, { m: [0, 3], sub: 2.4, n: .07 }); k.box(X + o - w / 2, 6, Z, w, 11.6, o * 2 - w * 2 + .1, { m: [0, 3], sub: 2.4, n: .07 }); k.box(X, -11, Z, o * 2, 60, o * 2, { m: 0, sub: 3.5 }); k.box(X + 4.2, -11, Z, 3, 1, 3.6, { m: [1, 3] }); k.box(X + 4, -11.8, Z, 2, 50, 2.6, { m: 0, sub: 4 });
  hush(k, X, 5.98, Z, 3.7, .7, 3.7); floorBell(k, X - 2.4, 6.04, Z - 2.3, .72, 'b14', { k: .7, block: false }); floorBell(k, X, -10.98, Z, 1.3, 'b15', { k: .42 });
  [[34.4, -9.4, 19.4], [37.6, -7.7, 20.2], [40.4, -6, 18.6], [41.4, -4.2, 15.2]].forEach(p => echo(k, ...p, 2.5, 2.6)); echo(k, 36.8, -7.4, 15.4, 2.1, 2.1); k.ent({ t: 'hand', id: 'h8', p: [36.8, -6.2, 15.4] });
  k.plat(48.6, -2.4, 18.6, 11, 13, { d: 125 }); k.grass(50, -2.38, 15, 7, 5, 9, { fl: .2 }); lantern(k, 45.4, -2.4, 20, 'c16', PI / 2); tree(k, 51.8, -2.4, 14.4, 1);
  // P4: arrive gently
  k.box(44.6, -4.2, 26.2, 2.4, 1, 2.4, { m: [1, 3] }); k.box(44.6, -5, 26.2, 1.6, 90, 1.6, { m: 0, sub: 4 }); k.plat(47.4, -6, 30, 6.6, 5, { d: 120, plain: 1 }); floorBell(k, 48.8, -5.98, 30.2, 1.15, 'b16');
  echo(k, 53.2, -5.5, 32, 2.3, 2.5); echo(k, 56.2, -5, 34.2, 2.2, 2.2); hush(k, 58.2, -4.3, 38.4, 3, .8, 2.6); hangBell(k, 56.6, -.4, 37.2, 7.5, 'a7', [53.4, 37.2], { T: 13, s: .7 }); k.box(53, 1.2, 37.2, 1.1, 100, 1.1, { m: 0, sub: 4 });
  // P5: a stair of silence, a lid of silence, and the longest fall yet
  const cx = 60, cz = 45, r = 5; for (let i = 0; i < 9; i++) { const a = PI + (i + .9) * .62; hush(k, cx + r * Math.sin(a), -2.6 + i * 1.72, cz + r * Math.cos(a), 2.3, .7, 2.3, { yaw: a }); } hush(k, cx, 12.6, cz, 5.6, .8, 5.6);
  k.cyl(cx - 4.3, 12.8, cz + .6, 1.25, 2.2, { m: [0, 1], seg: 20 }); // on an arm from a pier outside, so that no step of the stair is stuck in it
  k.box(cx - 6.4, 11.5, cz + .6, 5.6, 1.1, 1.7, { m: 1, b: .12, sub: 2, n: .05 }); k.box(cx - 7.4, 10.5, cz + .6, 2.4, .9, 1.4, { m: 1, b: .2, sub: 2, n: .05 }); k.box(cx - 9, 12.4, cz + .6, 2.4, 100, 2.4, { m: 0, sub: 4, n: .05 }); k.box(cx - 9, -87.6, cz + .6, 2.4, 50, 2.4, { m: 0, sub: 4 }); k.box(cx - 9, 12.8, cz + .6, 2.9, .5, 2.9, { m: 1, b: .12 }); k.cyl(cx - 4.3, 12.75, cz + .6, 1.55, .5, { m: 1, seg: 24, b: .12 }); floorBell(k, cx - 4.3, 12.82, cz + .6, .75, 'b17', { k: .8, block: false });
  court(k, cx, -13, cz, 'm4', 14, { d: 110, cols: [[2.7, 1], [1.9, .6], [4.9, 1], [5.7, .5]] });
  for (const [x, y, z] of [[54.4, -11.2, 38.6], [52.4, -9.4, 36], [50.4, -7.7, 33.8]]) { k.box(x, y, z, 2.3, 1, 2.3, { m: [1, 3] }); k.box(x, y - .8, z, 1.5, 90, 1.5, { m: 0, sub: 5 }); }
  k.ent({ t: 'dock', id: 'd3a', p: [80.63, -13.05, 70.39], y: -0.15 });
  perch(k, 'c13', [[-46.8, .1, 22], [-38.6, 0, 21], [-25, 0, 19]]); perch(k, 'c14', [[-16, .1, 23], [-5.3, .8, 22.4], [3.3, .3, 22], [7.6, 0, 18]]); perch(k, 'c15', [[20.2, 4, 23], [X - 2.4, 6.2, Z - 1], [44, -2.4, 15]]); perch(k, 'c16', [[44.6, -4.1, 27], [48.8, -5.9, 32.2], [58.2, -4.2, 39.4], [cx - 4.3, 13, cz + 1.6], [cx, -12.8, cz + 5]]);
}
