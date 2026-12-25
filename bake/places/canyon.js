// ECHO CANYON. Red rock with ears carved in it, which gets narrower to its end
import { floorBell, lantern, echo, hush, perch, PI, hangBell } from '../build.js'; import { ROCK, EAR, DUST, mesa, hoodoo, ear, trough, dress } from './canyondress.js';
const rock = hoodoo;
const pit = (k, z0, z1, kill, x0 = -200, x1 = 200) => k.ent({ t: 'pit', p: [0, 0, 0], min: [x0, -99, z0], max: [x1, 99, z1], kill });
// a carved ear. n points out of the wall
export const dish = (k, id, x, y, z, n, r = 6, o = {}) => { if (o.trough) trough(k, x, 2, 19.5, z, n[0]); else if (!o.aims) ear(k, x, y, z, n, r, { deep: 9 }); k.ent({ t: 'dish', id, p: [x, y, z], n, r, ...o }); };
const bell = (k, x, y, z, r, id, k_, casts, o = {}) => floorBell(k, x, y, z, r, id, { k: k_, casts, m: [ROCK, EAR], ...o });

export function route(k) {
  k.zone = 40; k.ent({ t: 'spawn', p: [-12, .2, -22], yaw: 0 }); k.zone = 41;
  // 1: it comes back
  pit(k, -60, 100, -14); mesa(k, -12, 0, -8.5, 13, 35); lantern(k, -12, 0, -13, 'c0', 0);
  dish(k, 'd1', 13, 4, 17.5, [-1, 0, 0], 7); bell(k, -12, .02, 4.6, 1.8, 'b1', 1.5, [{ path: ['d1', [-12, 1.2, 30.4]], R: 9, T: 4.4, give: 1.5 }]);
  echo(k, -12, .1, 12.4, 2.7, 2.7); echo(k, -12.6, .2, 16.6, 2.7, 2.7); rock(k, -12, .4, 21.4, 3.6, 3.6); [[-11.6, .6, 26.1], [-12.2, .8, 30.3], [-12, 1, 34.5]].forEach(p => echo(k, ...p, 2.7, 2.7));
  // 2: race it
  mesa(k, -12, 1.2, 46, 12, 17); lantern(k, -14.4, 1.2, 40.6, 'c1', 0);
  dish(k, 'd2a', 13, 6, 62, [-1, 0, 0], 6); dish(k, 'd2b', -20, 11, 71, [1, 0, 0], 6); dish(k, 'd2c', 13, 8, 81, [-1, 0, 0], 6); bell(k, -12, 1.22, 50.4, 1.8, 'b2', 1.6, [{ path: ['d2a', 'd2b', 'd2c', [-12, 3, 92.4]], R: 9, T: 4.6, give: 2 }]);
  echo(k, -12, 1.4, 58, 2.7, 2.7); echo(k, -12.5, 1.6, 62.2, 2.7, 2.7); rock(k, -12, 2, 66.8, 3.5, 3.5); [[-12.2, 2, 71.3], [-11.6, 2.1, 75.4], [-12.2, 2.2, 79.4]].forEach(p => hush(k, p[0], p[1], p[2], 2.7, .7, 2.7)); rock(k, -12, 2.4, 83.8, 3.5, 3.5); [[-12, 2.7, 88.4], [-12.4, 3, 92.6], [-12, 3.4, 96.8]].forEach(p => echo(k, ...p, 2.7, 2.7));
  // 3: leap before it's there
  pit(k, 100, 134, -10); mesa(k, -14.5, 3.8, 112.6, 11, 26); lantern(k, -14.4, 3.8, 104, 'c2', 0);
  dish(k, 'd3l', -22, 6.4, 119, [1, 0, 0], 6.4); dish(k, 'd3r', 27, 6.4, 119, [-1, 0, 0], 6.4); bell(k, -13, 3.82, 112.4, 1.7, 'b3', 1.1, [{ path: ['d3l', 'd3r', 'd3l', 'd3r', 'd3l', 'd3r', 'd3l'], fly: 8.4 }]);
  echo(k, -4.8, 4, 119, 2.9, 2.9); rock(k, -.2, 4.1, 119, 2.8, 2.8); echo(k, 4.5, 4.2, 119, 2.9, 2.9); rock(k, 9.1, 4.3, 119, 2.8, 2.8); echo(k, 13.8, 4.4, 119, 2.9, 2.9);
  k.zone = 42; mesa(k, 21.8, 4.6, 120, 11.6, 20); lantern(k, 22.6, 4.6, 124.4, 'c3', 0);
  // 4: left, right, left, right
  pit(k, 134, 154, -4); mesa(k, 17, 4.6, 133.6, 11, 9.4); const zig = (a, y, n) => Array.from({ length: n }, (_, i) => [(i % 2 ? a : 28 - a), y + 1.3 * i, 139]);
  bell(k, 14, 4.62, 134, 1.7, 'b4', 1, [{ path: ['d4', ...zig(1.6, 7.4, 5)], fly: 11.5, T: 5 }], { T: 1.8 }); dish(k, 'd4', 1.4, 6.2, 139, [1, 0, 0], 5.5, { trough: 1 }); [[17.1, 5.9, 141], [10.9, 7.2, 141.6], [17.1, 8.5, 144.2], [10.9, 9.8, 144.6]].forEach(p => echo(k, ...p, 2.9, 2.9)); mesa(k, 4.4, 10.9, 143.7, 4.4, 4.6);
  bell(k, 4.2, 10.92, 143.4, 1.2, 'b4b', 1.25, [{ path: ['d4b', ...zig(26.4, 13.4, 5)], fly: 11.5, T: 5 }], { T: 1.6 }); dish(k, 'd4b', 26.6, 12.2, 139, [-1, 0, 0], 5.5, { trough: 1 }); [[11.2, 12.1, 141.4], [17.1, 13.4, 142.8], [11.4, 14.7, 144.4]].forEach(p => echo(k, ...p, 2.9, 2.9));
  // 5: turn the ear while the sound is on its way
  k.zone = 43; pit(k, 154, 197, 8); mesa(k, 10.5, 16, 157.4, 17, 23); lantern(k, 9.4, 16, 151, 'c4', 0); bell(k, 14.6, 16.02, 150.6, 1.7, 'b5', 1.05, [{ path: ['d5a', 'd5t'], T: 7.6, id: 'a' }, { path: ['d5b', 'd5c', 'd5t'], T: 7.6, id: 'b' }]);
  dish(k, 'd5a', 21, 18.4, 155.5, [-.5, .02, .86], 4.4); dish(k, 'd5b', -4, 20.6, 154.6, [.9, .1, .43], 5); dish(k, 'd5c', 23, 26, 172, [-.75, -.2, .62], 5);
  dish(k, 'd5t', 9, 21, 192, [0, -.1, -1], 4.6, { aims: [[.7, 17, 174.6, 8], [-5.7, 18.4, 191, 8], [16.6, 17.8, 171.6, 6]], pedal: 1 }); k.cyl(4.4, 16.1, 164, 1.95, .5, { m: [EAR, EAR], seg: 32, b: .06 }); hoodoo(k, 9, 15.1, 192, 4.4, 4.4); k.ent({ t: 'pedal', id: 'p5', p: [4.4, 16.12, 164], r: 1.6, dish: 'd5t' });
  [[3, 16.2, 171], [.6, 16.6, 175], [-1.6, 17, 178.9]].forEach(p => echo(k, ...p, 2.9, 2.9)); rock(k, -3.6, 17.2, 183, 3.7, 3.7); [[-5, 17.6, 187.2], [-6, 18, 191.3], [-6.2, 18.4, 195.3]].forEach(p => echo(k, ...p, 2.9, 2.9)); echo(k, 16.4, 17.2, 171.4, 2.6, 2.6); rock(k, 18.6, 18.6, 175, 3, 3); k.ent({ t: 'hand', id: 'h3', p: [18.6, 19.5, 175.2] });
  // 6: somebody is over there
  k.zone = 44; pit(k, 197, 400, 6); k.ent({ t: 'twin', p: [13, 18.8, 205.5], z0: 198, low: 14 }); both(s => { mesa(k, s * 14, 18.8, 206, 14, 17); mesa(k, s * 12.4, 19.8, 245, 10, 13.6); k.box(s * 18.8, 21.1, 247, 3.2, 40, 3.4, { m: [ROCK, DUST], sub: 1.6, b: .2, n: .15 }); });
  lantern(k, -14, 18.8, 202, 'c5', 0); bell(k, -15, 18.82, 210.6, 1.25, 'b6', .8, [], { T: 6 }); bell(k, 15, 18.82, 210.6, 2.2, 't6', 2.1, [], { tw: 1, T: 9 }); const P6 = [[-15, 18.9, 218.4], [-15.4, 19, 222.6], [-15, 19.2, 227], [-15, 19.4, 231.4], [-14.4, 19.6, 235.6]]; P6.forEach((p, i) => i === 2 ? rock(k, ...p, 3.5, 3.5) : echo(k, ...p, 2.8, 2.8)); P6.forEach(p => rock(k, -p[0], p[1], p[2], 5.2, 4.7));
  k.zone = 45; lantern(k, -12.4, 19.8, 241.6, 'c6', 0); k.ent({ t: 'hand', id: 'h5', p: [18.8, 22, 247] }); const st = i => [-(6.8 - .22 * i), 19.8 + .7 * i, 250 + 4.2 * i]; for (let i = 0; i < 8; i++) { const [x, y, z] = st(i), d = (a, m) => { const q = st(a); return Math.hypot(x + q[0], y - q[1], z - q[2] + m); }, R = +((d(i + 1, 0) + d(i + 2, .2)) / 2 + .15).toFixed(2); if (!i) [x, -x].forEach(q => mesa(k, q, y, z - .35, 5, 5.3, { m: [ROCK, DUST], sub: 2.4, b: .3, n: .2 })), bell(k, x, y + .02, z + .6, 1, 'b7', .5, [], { fix: 2.6, T: 2 }); else echo(k, x, y, z, 2.6, 2.9); if (i) rock(k, -x, y, z, 3.6, 3.6); bell(k, -x, y + .02, z + (i ? 0 : .6), 1.45, 't7' + i, 1, [], { tw: 1, fix: R, T: 8.5, n: i }); }
  // 7: nearly together
  k.zone = 46; const e = st(8); both(s => { mesa(k, s * 5.4, 25.4, 288.6, 5.8, 9.6); [[4.9, 25.9, 297.4], [4.4, 26.4, 301.9], [4, 26.9, 306.4]].forEach(([x, y, z], i) => { rock(k, s * x, y, z, 3.4, 3.4); bell(k, s * x, y + .02, z, .9, (s < 0 ? 'b8' : 't8') + i, .5, [], { tw: s > 0 ? 1 : 0, fix: 6, T: 3, n: i }); }); mesa(k, s * 3.7, 27.4, 312, 3.8, 5.4); }); lantern(k, -5.6, 25.4, 287, 'c7', 0);
  k.cyl(0, 11.6, 324, 8.6, 1.8, { m: [ROCK, DUST], seg: 48 }); k.cyl(0, 10, 324, 7.6, 40, { m: ROCK, seg: 36, vsub: 6 }); bell(k, 0, 11.7, 324, 5, 'cend', 1, [], { master: 1, need: 8 });
  // the handbells
  k.zone = 40; rock(k, -20.6, 1.7, -4, 3, 3); rock(k, -21.4, 3.4, .4, 2.6, 2.6); k.ent({ t: 'hand', id: 'h0', p: [-21.4, 4.3, .4] }); k.zone = 41; hush(k, -16.3, 3.3, 83.8, 2.4, .7, 2.4); rock(k, -19.8, 4.6, 84.4, 2.6, 2.6); k.ent({ t: 'hand', id: 'h1', p: [-19.8, 5.5, 84.4] }); k.zone = 42; echo(k, 9.1, 4.7, 113.6, 2.5, 2.5); rock(k, 9.1, 5.2, 109.2, 2.6, 2.6); k.ent({ t: 'hand', id: 'h2', p: [9.1, 6.1, 109] }); k.zone = 44; echo(k, -19.2, 20.5, 205.4, 2.3, 2.3); rock(k, -20.4, 22.2, 209, 2.6, 2.6); k.ent({ t: 'hand', id: 'h4', p: [-20.4, 23.1, 209] });
}
const both = f => { f(-1); f(1); };
export function build(k) { route(k); if (!k.bare) dress(k); }
