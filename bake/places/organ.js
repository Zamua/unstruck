// THE ORGAN. Keys as wide as a road, pipes as tall as towers. Weight against wind.
import { Vector3 } from 'three'; import { noise, rngOf } from '../kit.js'; import { lantern, echo, hush, PI } from '../build.js'; import { TIN, IVORY, pipe, horn, keyRow, casing, trunk, chest, tread, padBed, bracket, mill, cosyFrame } from './organparts.js'; import { farHarp } from './harpparts.js';
export function build(k) {
  const D = 90, wood = { m: 9, b: .14, sub: 3, n: .05 };
  const deck = (x0, x1, y, z0, z1, o = {}) => casing(k, x0, x1, y, z0, z1, { d: D, ...o });
  // 1. hold the key
  deck(-26.4, -15.2, 0, -7.9, 7.9); keyRow(k, -4, 5, 0, 0, { skip: [3] }); lantern(k, -20.6, 0, -2.6, 'e0', PI / 2); k.ent({ t: 'spawn', p: [-21.4, 0, 2.6], yaw: PI / 2 });
  k.ent({ t: 'chest', id: 'c0', i: 0, full: 1, p: [-3, 1.0, -12.5], s: [9, 4], h0: 1, h1: 3.6, cap: 10 }); chest(k, -3, 1.0, -12.5, 9, 4, 1);
  k.ent({ t: 'key', id: 'K1', red: 1, o: ['h1'], p: [9.6, 0, 0], sx: 3.1, sz: 15, h: 1.7, dip: .32 }); horn(k, 20.6, 3, 2.6, 2.1, 'h1', 'c0', { h: 11, R: 7, n: 0 });
  deck(31, 47, 9, -8, 8); k.ent({ t: 'key', id: 'k1', o: ['f1'], p: [33.2, 9.3, 4.9], sx: 2.6, sz: 3.4 }); padBed(k, 33.2, 9, 4.9, 2.6, 3.4);
  pipe(k, 25, 2.5, -8.8, 1.35, 21, { id: 'f1', c: 'c0', R: 10.5, n: 0 }); [[19.8, 1.5, -2.8], [22.5, 3, -3.5], [25.1, 4.5, -3], [27.4, 6, -2.4], [29.3, 7.5, -3.2]].forEach(([x, y, z]) => echo(k, x, y, z, 2.6, 2.8));
  // 2. the bellows
  lantern(k, 36.4, 9, -3.4, 'e1', PI / 2); tread(k, 41, 9, 3.6, 'b1', 'c1'); k.ent({ t: 'chest', id: 'c1', i: 1, p: [41, 9, -5.6], s: [5, 3.4], h0: .9, h1: 3.9, cap: 11 }); chest(k, 41, 9, -5.6, 5, 3.4);
  k.ent({ t: 'key', id: 'k2', o: ['f2'], p: [45.2, 9.3, -1.2], sx: 2.4, sz: 2.8 }); padBed(k, 45.2, 9, -1.2, 2.4, 2.8); pipe(k, 59.7, 8, -7.8, 1.5, 26, { id: 'f2', c: 'c1', R: 13.4, n: 1 });
  [[50, 9.1, 1], [53.9, 8.9, .4], [57.8, 9.1, 1], [61.7, 8.9, .5], [65.6, 9.1, 1.1], [69.5, 9, .6]].forEach(([x, y, z]) => echo(k, x, y, z, 2.8, 3)); horn(k, 49.9, 10.4, 6.6, 2.1, 'h2', 'c2', { h: 11, R: 6, n: 1 });
  deck(72, 98, 9, -8, 8); tread(k, 77, 9, 3.6, 'b2', 'c2'); k.ent({ t: 'chest', id: 'c2', i: 2, p: [77.4, 9, -5.6], s: [5, 3.4], h0: .9, h1: 3.9, cap: 11 }); chest(k, 77.4, 9, -5.6, 5, 3.4); k.ent({ t: 'key', id: 'K2', red: 1, o: ['h2'], p: [82.4, 9.3, 3.8], sx: 3, sz: 4 }); padBed(k, 82.4, 9, 3.8, 3, 4);
  // 3. the lid
  lantern(k, 87.4, 9, -3.4, 'e2', PI / 2); tread(k, 92.8, 9, 3.6, 'b3', 'c3'); k.ent({ t: 'chest', id: 'c3', i: 3, p: [91.4, 9, -6.4], s: [4.4, 2.6], h0: .9, h1: 4.2, cap: 16 }); chest(k, 91.4, 9, -6.4, 4.4, 2.6);
  pipe(k, 109.5, 7.5, -7.5, 1.7, 9.5, { id: 'f3', c: 'c3', R: 9.5, R2: 25, free: 1, lid: 1, n: 2 }); [[100.6, 10.4, -6.2], [103.2, 12, -8.0], [105.2, 13.6, -10.4], [107.4, 15.2, -12.2]].forEach(([x, y, z]) => hush(k, x, y, z, 2.3, .8, 2.3)); bracket(k, 109.9, 16.7, -11.2, 2.6, 2.6, D);
  [[100.5, 9, .2], [104.4, 9.1, -.3], [108.3, 8.9, .3], [112.2, 9, -.1]].forEach(([x, y, z]) => echo(k, x, y, z, 2.8, 3)); deck(115, 123.4, 9, -3.6, 3.6, { small: 1 }); tread(k, 117, 9, -1.7, 'b4', 'c3', { s: 2.5 });
  for (const s of [-1, 1]) k.box(119.9, 14.2, s * 2.4, .9, 5.2, 2.1, { m: [0, 1], b: .1, n: .05, sub: 2 }); k.box(119.9, 14.3, 0, 1.2, 1.2, 7.3, { m: 1, b: .12, n: .03 }); k.as('echo', () => k.box(119.9, 13.1, 0, .6, 4.1, 2.8, { m: 11, b: .08, sub: 1, n: .02, dust: 1.4 }));
  [[125.8, 8.4, .3], [129.6, 7.4, -.2]].forEach(([x, y, z]) => echo(k, x, y, z, 2.8, 3));
  // 4. up the front, each for the other
  deck(132, 146, 6.4, -8, 8); lantern(k, 135.2, 6.4, -3.4, 'e3', PI / 2); k.ent({ t: 'chest', id: 'c4', i: 4, full: 1, p: [140, 7.4, -13.4], s: [8, 4], h0: 1, h1: 3.4, cap: 10 }); chest(k, 140, 7.4, -13.4, 8, 4, 1); mill(k, 131, 26, -24, 9);
  const step = L => L.forEach(([x, y, z]) => echo(k, x, y, z, 2.6, 2.7)), key = (id, x, y, z, o, red, s = 2.6) => { k.ent({ t: 'key', id, ...(red ? { red: 1 } : {}), o, p: [x, y + .3, z], sx: s, sz: s }); padBed(k, x, y, z, s, s); };
  key('K4', 140.6, 6.4, 4.2, ['h4'], 1, 3.2); horn(k, 148.6, 7.8, 5, 2.1, 'h4', 'c4', { h: 9.5, R: 6, n: 2 }); bracket(k, 156, 14, 5, 4.6, 4.6, D); key('k4', 156.6, 14, 5.4, ['f4'], 0, 2.4); pipe(k, 150.6, 8.4, -8.6, 1.3, 25, { id: 'f4', c: 'c4', R: 10, n: 3 });
  step([[148.6, 7.8, -2], [151.3, 9.2, -2.6], [154, 10.7, -2.1]]); bracket(k, 157.8, 12.2, -2.4, 4.6, 4.6, D); key('K5', 158.1, 12.2, -2.4, ['h5'], 1, 3);
  horn(k, 162.4, 15.4, 5, 2.1, 'h5', 'c4', { h: 9, R: 6, n: 3 }); bracket(k, 169.8, 21, 5, 4.8, 4.6, D); key('k5', 170.4, 21, 5.4, ['f5'], 0, 2.4); pipe(k, 166, 15.6, -9, 1.3, 27, { id: 'f5', c: 'c4', R: 12.5, n: 4 });
  step([[162, 13.7, -2.6], [164.7, 15.2, -2.1]]); bracket(k, 167.9, 16.6, -2.5, 3, 3, D); [[170.8, 18, -2.9], [173.5, 19.4, -2.4]].forEach(([x, y, z]) => hush(k, x, y, z, 2.6, .8, 2.7)); bracket(k, 177.2, 20.8, -2.6, 4.6, 4.6, D); key('K6', 177.5, 20.8, -2.6, ['h6'], 1, 3);
  horn(k, 176.4, 22.3, 5.2, 2.1, 'h6', 'c4', { h: 10.5, R: 6, n: 4 }); key('k6', 189, 28, 3.4, ['f6'], 0, 2.4); pipe(k, 184, 22, -9.4, 1.3, 29, { id: 'f6', c: 'c4', R: 11, n: 5 }); step([[181, 22.3, -2.6], [183.4, 23.8, -4.2], [184.6, 25.3, -1.8], [185.2, 26.8, .8]]);
  // 5. the great pipe in its cosy
  const G = [208, 28, 0], r = 5.2, top = 76; deck(187, 202.5, 28, -9, 7); lantern(k, 191.4, 28, -4.4, 'e4', PI / 2); cosyFrame(k, G, r, top, D);
  const P = (a, q) => [G[0] - Math.cos(a) * q, G[2] + Math.sin(a) * q]; k.ent({ t: 'chest', id: 'c5', i: 5, p: [190.4, 28, -7.4], s: [4.6, 2.4], h0: .9, h1: 4.2, cap: 13 }); chest(k, 190.4, 28, -7.4, 4.6, 2.4); tread(k, 194.4, 28, -6.4, 'b5', 'c5');
  [['Ka', -2.6, 'ha'], ['Kb', .6, 'hb'], ['Kc', 3.8, 'hc']].forEach(([id, z, h], i) => { k.ent({ t: 'key', id, red: 1, mark: i + 1, o: [h], p: [198.2, 28.3, z], sx: 3.4, sz: 2.7 }); padBed(k, 198.2, 28, z, 3.4, 2.7); });
  const H = (id, a, y, n) => { const [x, z] = P(a, 11); horn(k, x, y, z, 2.1, id, 'c5', { h: 10, R: 6, n: 5 + n, mark: n + 1 }); }, B = (a, y, n) => { const [x, z] = P(a, 11.4); bracket(k, x, y, z, 4.4, 4.4, D); k.ent({ t: 'hook', n, p: [x, y, z], r: 2.6 }); };
  H('ha', .95, 29.3, 0); B(1.62, 37, 1); H('hb', 2.26, 38.4, 1); B(3.02, 46, 2); H('hc', 3.70, 47.4, 2); B(4.42, 55, 3); { const [x, z] = P(.5, 7.6); k.ent({ t: 'hook', n: 0, p: [x, 28, z], r: 1.5 }); }
  // the rim, where it all comes out
  k.lathe(G[0], top, G[2], [[r + .1, -1.2], [r + 3.0, -.7], [r + 3.2, -.55], [r + 3.2, -.08], [r + 3.1, 0]], { seg: 72, m: 5, uvs: .5, cseg: 28 }); k.lathe(G[0], top, G[2], [[r + 3.1, 0], [r + 1.4, .02], [r - .25, .02], [r - .3, -.3]], { seg: 72, m: 3, cseg: 28 }); lantern(k, G[0], top, G[2] - r - 1.6, 'e5', PI / 2); k.ent({ t: 'seat', id: 'e1s', p: [G[0] + r + 3.0, top, G[2]], yaw: PI / 2 });
  front(k); farHarp(k, 505, -24, 4, 165, -PI / 2 + .32); // where they look, once they sit up there
}
// what stands behind it all: the front of the organ, and pipes as far as one can see
function front(k) { const R = rngOf(77); k.box(104, 5.4, -40, 270, 3, 9, { m: 9, b: .3, sub: 6, col: false }); k.cornice(104, 5.4, -40, 270, 9, { s: 1.1, m: 9, sub: 8, col: false }); k.box(104, 2.4, -40, 264, 90, 7.4, { m: 9, b: .3, sub: 8, col: false }); k.box(104, 4.6, -35.3, 270, 1.3, .5, { m: 5, sub: 6, b: .05, uvs: .6, col: false });
  const Ht = i => { const a = ((i % 14) + 14) % 14 - 7; return 34 + 34 * Math.exp(-(a * a) / 7) + i * .55 + Math.abs(a) * 1.2; }; for (let i = -5; i <= 45; i++) { const w = 1.9 + (Math.abs(((i % 14) + 14) % 14 - 7) < 2 ? .4 : 0); pipe(k, i * 5.2 - 4, 7 + (i % 2) * .3, -40 - Math.cos(i * .9) * 1.4, w, Ht(i), { col: false, lite: 1 }); }
  for (let i = -3; i <= 15; i++) pipe(k, i * 17 - 10, 4, -76 - (i % 2) * 7, 4.6, 92 + 34 * Math.cos(i * .8 + .5) + i * 2, { col: false, lite: 1 }); for (let i = -4; i <= 7; i++) pipe(k, i * 38 - 6, 0, -150 - (i % 2) * 20, 9.6, 170 + 50 * Math.cos(i * 1.3), { col: false, lite: 1 });
  for (const [x, z, r, h] of [[-46, 30, 4, 40], [20, 46, 3.4, 26], [66, 54, 5, 46], [116, 44, 3.6, 30], [160, 58, 5.4, 70], [226, 52, 5, 96], [252, -6, 6, 120], [-58, -20, 6, 80]]) pipe(k, x, -30, z, r, h + 30, { col: false, lite: 1, yaw: Math.atan2(80 - x, -z) }); }
