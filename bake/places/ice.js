// THE SINGING ICE. A frozen lake with a drowned town in it, the glacier that feeds it, and the hollow underneath
import { floorBell, lantern, echo, hush, perch, PI, arcade, pier } from '../build.js'; import { serac, floe, rngOf } from './land.js'; import { shore, town, glacierDress, hall, birds } from './icedress.js';
const SNOW = 13, BLUE = 14, RIME = 15, WATER = -.85;
// thin: clear and dark, one hard landing. thick: white, two. lid: old white ice, three, or one real fall
export function sheet(k, id, poly, o = {}) { let x = 0, z = 0; for (const q of poly) { x += q[0]; z += q[1]; } x /= poly.length; z /= poly.length; const r = v => +v.toFixed(3); return k.ent({ t: 'sheet', id, p: [r(x), o.y ?? 0, r(z)], poly: poly.map(q => [r(q[0] - x), r(q[1] - z)]), kind: o.kind ?? 'thin', th: o.th ?? (o.kind === 'thick' ? .75 : o.kind === 'lid' ? 1.4 : .34), R: o.R ?? 10, T: o.T ?? 9, links: o.links || [], c: o.c, heal: o.heal, need: o.need, pitch: o.pitch }); }
const cap = (k, x, y, z, sx, sz, o = {}) => k.box(x, y + .05, z, sx * .97, .16, sz * .97, { m: SNOW, b: .075, sub: .5, n: .05, flat: .8, col: false, yaw: o.yaw ?? 0 });
// a block of old masonry with snow on it, standing in the lake
const block = (k, x, y, z, sx, sz, o = {}) => { k.box(x, y, z, sx, o.h ?? y + 9, sz, { m: [RIME, o.top ?? 1], b: .1, sub: 2, n: .06, yaw: o.yaw }); if (o.snow !== false) cap(k, x, y + .02, z, sx, sz, { yaw: o.yaw }); };
const icicles = (k, x0, x1, y, z, n, L, o = {}) => { const R = rngOf(Math.abs(x0 * 3 + z * 5 + y) + 11); for (let i = 0; i < n; i++) { const t = (i + .5) / n + R(-.3, .3) / n, l = L * R(.45, 1), r = .05 + l * .045; k.lathe(x0 + (x1 - x0) * t, y - l, z + R(-.08, .08), [[.005, 0], [r * .4, l * .3], [r * .8, l * .7], [r * 1.25, l]], { seg: 9, m: BLUE, col: false, uvs: .4, n: .02 }); } };

export function route(k) {
  k.zone = 24; k.ent({ t: 'water', p: [0, 0, 0], min: [-6, -20, 183], max: [6, 30, 196], kill: -14 }); k.ent({ t: 'water', p: [0, 0, 0], min: [-400, -4, -60], max: [400, 60, 228], kill: -1.7 });
  // the shore: a stone jetty out over the ice
  k.ent({ t: 'spawn', p: [0, 1.35, -20], yaw: 0 }); k.box(0, 1.2, -11.75, 4.6, 5, 32.5, { m: [RIME, 1], b: .1, sub: 1.8, n: .05 }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) if (!(i === 5 && s > 0)) { k.box(s * 2.05, 1.95, -19 + i * 4.4, .55, 1.2, .55, { m: RIME, b: .07, sub: 3 }); cap(k, s * 2.05, 1.96, -19 + i * 4.4, .7, .7); } lantern(k, 0, 1.2, -12, 'i0', 0);
  // 1: it sings
  sheet(k, 's0', [[-9, 4.7], [0, 4.7], [9, 4.7], [14.5, 9], [17.4, 16], [18, 24], [15, 31], [10.6, 36], [4, 38.4], [-3.4, 38.9], [-10, 36.6], [-15.6, 30], [-17.8, 22.4], [-16.8, 13], [-13.8, 7.6]].reverse(), { kind: 'thick', R: 37, T: 15, pitch: 40 });
  [[0, 42.2, 2.9], [1.5, 46.5, 2.8], [-.7, 50.7, 2.8], [.5, 54.8, 2.7]].forEach(([x, z, s]) => echo(k, x, .3, z, s, s));
  sheet(k, 'f0', [[-31.6, 25], [-31, 31], [-27.6, 33.4], [-24.6, 31], [-24.2, 25.4], [-27.4, 22.8]].reverse(), { R: 9, T: 10, pitch: 61 }); k.ent({ t: 'hand', id: 'h1', p: [-28.6, .95, 28.6] }); echo(k, -21.2, .25, 27, 2.3, 2.3, { thin: 1 });
  // 2: a long run
  block(k, -8.4, .45, 61, 5.4, 6.4, { snow: false, top: SNOW }); lantern(k, -8.4, .45, 61, 'i1', 0);
  sheet(k, 's1', floe(-5.6, 57.4, 5.6, 85, { a: .5 }), { R: 17, T: 8, pitch: 47 }); sheet(k, 's2', floe(-6.4, 92, 6.4, 107.2, { a: .5, keep: ['s'] }), { R: 11, T: 8, pitch: 52 });
  // 3: the note goes where you can't
  block(k, 3, .6, 114.4, 12.4, 14, { snow: false, top: SNOW, h: 9 }); lantern(k, 5.6, .6, 110, 'i2', 0);
  for (const [x0, x1, y] of [[-16.5, -10.6, 5.6], [-6.6, 9.4, 5.6]]) k.box((x0 + x1) / 2, y, 122.2, x1 - x0, 14, 2.5, { m: [RIME, 1], sub: 2, b: .1, n: .07 }); k.box(-8.6, 5.52, 122.2, 4.7, 3.62, 2.3, { m: [RIME, 1], sub: 2, b: .08, n: .06 }); k.arch(-8.6, -.2, 122.2, 4, 2.75, .62, { n: 9, m: RIME, col: false }); k.push(-8.6, 1.05, 122.2); k.colBox([2, .85, .8], 'solid', 0); k.pop(); icicles(k, -10.5, -6.7, 1.95, 121.2, 13, 1.75); icicles(k, -10.5, -6.7, 1.95, 123.1, 11, 1.6);
  block(k, 7.6, 2.2, 119.4, 2.6, 2.6, { h: 6 }); block(k, 4.3, 3.9, 119.6, 2.5, 2.4, { h: 6 }); k.box(12.6, 7.4, 122.2, 6.4, 16, 2.6, { m: [RIME, 1], sub: 2.4, b: .12, n: .08 });
  sheet(k, 's3b', floe(-15.6, 107.4, -10.3, 113.6, { a: .3, s: 2, keep: ['e'] }), { R: 5, T: 12, links: ['s3'], pitch: 67 }); sheet(k, 's3', floe(-10.3, 107.6, -3.35, 121, { a: .45, keep: ['n', 'e', 'w'] }), { R: 8.6, T: 18, pitch: 55 }); sheet(k, 's4', floe(-13, 123.5, -4.4, 133.4, { a: .5, keep: ['s'] }), { R: 11.5, T: 18, links: ['s3'], pitch: 59 });
  [[-2.8, 5.5, 126.9], [-3.8, 5.3, 131], [-5.2, 5.0, 135]].forEach(p => echo(k, ...p, 2.6, 2.6));
  k.box(-12.4, -1.45, 110.6, 4.4, 6, 4, { m: [RIME, 1], b: .1, sub: 2 }); k.ent({ t: 'hand', id: 'h0', p: [-12.6, -.98, 110.4] }); k.ent({ t: 'hand', id: 'h3', p: [13.4, 8.4, 122.2] });
  // 4: cut it
  block(k, -6, 4.6, 143, 11, 9.6, { snow: false, top: SNOW, h: 14 }); lantern(k, -8.4, 4.6, 141.4, 'i3', 0); block(k, -3.6, 3.1, 149.2, 2.7, 2.5, { h: 8 }); block(k, -6.8, 1.7, 149.7, 2.8, 2.7, { h: 8 });
  sheet(k, 's5', floe(-11, 151.4, 1.6, 161, { a: .4, keep: ['n'] }), { kind: 'thick', R: 12.2, T: 14, c: [-4, 0, 155.6], pitch: 50 }); sheet(k, 's6', [[-6.2, 161], [-1.6, 161], [-1.2, 163.4], [-1.7, 166], [-6.1, 166], [-6.7, 163.6]].reverse(), { R: 3.4, T: 8, links: ['s5'], heal: 32, pitch: 71 }); sheet(k, 's7', floe(-12, 166, 1.8, 180, { a: .5, keep: ['s'] }), { kind: 'thick', R: 12.5, T: 26, c: [-2, 0, 172], links: ['s6'], pitch: 43 });
  k.box(-3.9, -.72, 163.5, 9, 6, 1.9, { m: [RIME, 1], b: .1, sub: 1.6, n: .05 }); // a wall under the thin neck, to stand on
  [[3.9, 1.3, 153.4], [4.3, 2.6, 157], [3.5, 3.7, 160.4]].forEach((p, i) => echo(k, ...p, 2.5, i === 2 ? 2.4 : 2.5)); [[3.4, 3.8, 166.3], [3.2, 4, 170.5], [2.4, 4.2, 174.7]].forEach(p => hush(k, p[0], p[1], p[2], 2.7, .7, 2.6));
  // 5: the frozen belfry. Three floors of ice over a bell
  k.push(0, 0, 189); block(k, 0, 4.6, -8.2, 13, 4.4, { snow: false, top: SNOW, h: 14 }); lantern(k, -4.6, 4.6, -8.4, 'i4', 0); const W = 6.4, w = 1.7, H = 16.6;
  for (const s of [-1, 1]) { k.box(s * (W - w / 2), H, 0, w, H + 24, W * 2, { m: [RIME, 1], sub: 2.4, b: .12, n: .08 }); } k.box(0, H - .06, -(W - w / 2 - .06), W * 2 - w * 2 + .9, H + 24, w - .12, { m: [RIME, 1], sub: 2.4, b: .12, n: .08 }); k.box(0, H - .06, W - w / 2 - .06, W * 2 - w * 2 + .9, H - 4.2, w - .12, { m: [RIME, 1], sub: 2.4, b: .12, n: .08 }); k.box(0, 1.2, W - w / 2 - .06, W * 2 - w * 2 + .9, 25, w - .12, { m: [RIME, 1], sub: 2.4, b: .12, n: .08 }); for (const s of [-1, 1]) k.box(s * 3.6, 4.6, W - w / 2 - .06, 3.1, 3.8, w - .2, { m: RIME, sub: 2, b: .08, n: .04 });
  const I = W - w + .08; for (const [id, y] of [['s8', 12.2], ['s9', 7.8], ['s10', 3.4]]) sheet(k, id, [[-I, -I], [-I, 0], [-I, I], [0, I], [I, I], [I, 0], [I, -I], [0, -I]]  , { y, R: 7, T: 7, th: .4, pitch: 60 + Math.round((y - 3) / 2) });
  k.box(0, -7, 0, I * 2 + .4, 6, I * 2 + .4, { m: 1, sub: 2.4 }); floorBell(k, 0, -6.9, 0, 1.9, 'b0', { block: false });
  [[-3, -4.9, -2.4], [-3.1, -3, 1.8], [.6, -1.1, 3.2], [3.2, .4, 1.4]].forEach(p => echo(k, ...p, 2.1, 2.1, { thin: 1, h: .45 }));
  k.box(4.0, 3.0, -1.4, 1.5, .6, 1.5, { m: [RIME, 1], b: .07, sub: 2 }); k.ent({ t: 'hand', id: 'h2', p: [4.0, 3.95, -1.4] });
  // the way up, outside: corbels, and a frozen spout
  for (const [x, y, z, sx, sz] of [[7.5, 6.2, -7, 2.4, 2.4], [7.7, 7.9, -3.6, 2.3, 2.2], [7.7, 11.6, 6.9, 2.4, 2.4], [.7, 14.9, 7.7, 2.4, 2.3]]) { k.box(x, y, z, sx, .8, sz, { m: [RIME, 1], b: .09, sub: 2 }); k.box(x > 5 ? x - .4 : x, y - .75, x > 5 ? z : z - .4, sx * .6, .8, sz * .6, { m: RIME, b: .1 }); }
  sheet(k, 's11', [[6.5, -.8], [6.5, 2.9], [8.6, 3.3], [9.6, 1], [8.8, -1.2]], { y: 9.3, R: 10, T: 12, th: .5, kind: 'thick', pitch: 67 }); echo(k, 5.0, 13.2, 7.9, 2.2, 2.1, { thin: 1 }); k.pop();
  block(k, 0, 1.2, 197.4, 5.6, 4.2, { snow: false, top: SNOW, h: 14 });
  // the far shore: seven stones that only a great stroke can reach
  [[.4, 1.6, 202.4], [2, 2.0, 206.7], [.8, 2.5, 211], [-1.2, 3, 215.2], [-.6, 3.5, 219.5], [1.2, 4, 223.7]].forEach(p => echo(k, ...p, 2.6, 2.6));
  glacier(k); }
function glacier(k) { k.zone = 25; k.ent({ t: 'water', p: [0, 0, 0], min: [-60, -40, 228], max: [60, 18, 276], kill: -9 });
  serac(k, .5, 4.6, 232.6, 12, 26, 13, { m: [BLUE, SNOW], yaw: 0, lx: 0, lz: 0, taper: .98, twist: 0, level: 1 }); lantern(k, 2.6, 4.6, 232, 'i5', 0);
  // 6: chimes of ice
  sheet(k, 's12', floe(-4.4, 238.9, 4.6, 246.6, { a: .3, keep: ['s'] }), { y: 4.6, kind: 'thick', th: .8, R: 13, T: 13, pitch: 57 }); chime(k, -8, 11.5, 247, 11.5, 'a0', 12);
  [[-2.6, 6.2, 248.9], [-4.0, 7.9, 252.2], [-2.0, 9.7, 255.2]].forEach(p => echo(k, ...p, 2.6, 2.6)); serac(k, 2.4, 11.4, 259.8, 7, 34, 7, { yaw: .2, lx: 0, lz: 0, taper: .96, twist: 0, level: 1 });
  // 7: step off, don't leap. A bridge one hard landing thick, over nothing
  sheet(k, 's13', floe(.6, 264, 4.2, 276, { a: .25, s: 2, keep: ['s', 'n'] }), { y: 8.6, R: 8, T: 11, heal: 14, pitch: 64 }); k.ent({ t: 'water', p: [0, 0, 0], min: [-60, -60, 262.6], max: [60, 60, 280], kill: 2 });
  serac(k, 2.4, 8.6, 280, 8, 34, 8, { yaw: -.1, lx: 0, lz: 0, taper: .97, twist: 0, level: 1 }); sheet(k, 's14', [[-7.4, 278], [-7.8, 281], [-7, 284], [-4, 284.4], [-1.7, 283.8], [-1.7, 277.6], [-4.4, 277.2]], { y: 8.6, R: 12, T: 13, th: .5, kind: 'thick', pitch: 62 }); chime(k, -9, 14.6, 286.4, 12.4, 'a1', 14);
  [[-3.6, 10.3, 286.6], [-1.2, 12, 289.4], [-3.4, 13.8, 292], [-.6, 15.6, 294]].forEach(p => echo(k, ...p, 2.4, 2.4));
  // 8: something under the lid
  k.push(0, 0, 306); [[-9, 10, -10.1, -3.1], [-9.1, -2.1, -3.8, 10.2], [-2.8, 2.1, -3.7, 1.7], [-2.7, 7.2, .2, 1.8], [-2.8, 10.1, 4.6, 10.1], [6.6, 10, -3.8, 5.2]].forEach(([x0, x1, z0, z1], i) => k.box((x0 + x1) / 2, 17.4 - i * .004, (z0 + z1) / 2, x1 - x0, 60, z1 - z0, { m: [BLUE, SNOW], sub: 1.6, vsub: 2, b: .22, n: .16, flat: 1, tint: 0 })); /* they overlap, so that no joint shows */ lantern(k, -3.4, 17.4, -6.6, 'i6', 0);
  const WX = 4.3, WZ = -1.5; k.box(WX, 12.4, WZ, 5, 6, 3.6, { m: [BLUE, SNOW], sub: 2, b: .1 }); k.box(6.1, 14.6, WZ + .8, 1.4, 5, 1.7, { m: BLUE, b: .1, sub: 2 }); sheet(k, 's16', [[2.1, -3.2], [2.1, .3], [4.4, .3], [6.7, .3], [6.7, -3.2], [4.4, -3.2]], { y: 17.4, R: 4, T: 5, th: .3, heal: 40, pitch: 74 }); chime(k, 2.7, 16.4, WZ - 1.1, 42, 'a2', 30, { lid: 's16' }); k.ent({ t: 'hand', id: 'h4', p: [3.2, 13.2, WZ + 1] });
  sheet(k, 's15', [[-2.2, 1.7], [-2.2, 4.7], [2.2, 4.7], [6.7, 4.7], [6.7, 1.7], [2.2, 1.7]], { y: 17.4, c: [.8, 17.4, 308.6], R: 9, T: 10, th: .5, kind: 'thick', pitch: 59 }); k.box(1.7, 12, 3.2, 9, 60, 3.2, { m: BLUE, sub: 3, b: .1, n: .1 }); k.pop();
  // the needle and the leap
  const PX = 0, PZ = 328, N = 15; serac(k, PX, 38, PZ, 7.4, 90, 7.4, { yaw: .3, lx: 0, lz: 0, taper: .8, twist: 0, level: 1, n: .3, m: [BLUE, SNOW] }); for (let i = 0; i < N; i++) { const a = PI + .45 + i * .49, r = 8.4 - i * .11; echo(k, PX + Math.sin(a) * r, 18.6 + i * 1.32, PZ + Math.cos(a) * r, 2.4, 2.4, { yaw: a }); }
  k.push(0, 0, 344); k.lathe(0, 0, 0, [[13.4, -3], [12.4, 8], [11.6, 17], [11.3, 20.6], [10.9, 21.3], [10.2, 21.56], [8.6, 21.5], [7.6, 21.32], [7.2, 21.1], [7.15, 20], [7.5, 18.6], [8.7, 17.8]], { seg: 64, cseg: 32, m: BLUE, layers: { 4: SNOW, 5: SNOW, 6: SNOW, 7: SNOW }, n: .16, smooth: .3 }); for (let i = 0; i < 9; i++) { const a = -2.1 + i * .525; serac(k, Math.sin(a) * 12.6, 22 + 1.5 * Math.sin(i * 2.4) + .5, Math.cos(a) * 12.6, 4.4, 14, 3.4, { yaw: a, lx: 0, lz: .05, m: [BLUE, SNOW] }); } const L = []; for (let i = 0; i < 16; i++) { const a = -i / 16 * 2 * PI; L.push([Math.sin(a) * 7.4, Math.cos(a) * 7.4]); } sheet(k, 's17', L, { y: 21.2, R: 9, T: 8, th: 1.4, kind: 'lid', need: 12, pitch: 36 }); k.pop();
  // steps from the plateau to the lid, on the far side of the needle
  for (const [x, y, z] of [[-10.4, 18.4, 315.4], [-13.4, 19.6, 320], [-14, 20.6, 325.4], [-11.6, 21.4, 330.4], [-7.6, 21.8, 334.2]]) serac(k, x, y, z, 3.8, 60, 3.8, { yaw: .3, lx: 0, lz: 0, taper: .95, twist: 0, level: 1 }); hollow(k); }
// the hollow under the ice
const HX = 0, HZ = 344, HY = -36;
function hollow(k) { k.zone = 26; k.ent({ t: 'water', p: [0, 0, 0], min: [-60, -80, 300], max: [60, 60, 420], kill: -60 }); floorBell(k, HX, HY + .1, HZ, 7.2, 'icem', { master: 1, need: 5, block: false }); k.cyl(HX, HY, HZ, 26, 3, { m: [BLUE, SNOW], seg: 48 }); k.ent({ t: 'hand', id: 'h5', p: [HX - 13.2, HY + 1.1, HZ - 8.6] }); }
// a cluster of icicles that answers like a bell
function chime(k, x, y, z, R, id, T, o = {}) { return k.ent({ t: 'answer', id, p: [x, y, z], R, s: 1, T, ice: 1, ...o }); }
export function build(k) { route(k); hall(k, HX, HY, HZ); if (!k.bare) { shore(k); town(k); glacierDress(k); } birds(k); }
