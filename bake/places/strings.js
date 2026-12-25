// THE STRINGS. Harps as big as cliffs, at sundown. A string is a road, a voice and a sling. Red wants a hard landing, blue a soft hand.
import { lantern, echo, hush, PI } from '../build.js'; import { padBed } from './organparts.js'; import { board, pin, pier, harp, leg, farHarp, tube, curve, GILT } from './harpparts.js';
export const E = 241, dirTo = (x, z) => Math.atan2(x - (E + 16), z); // where the slides end; the sling stands 16 m further on
export function build(k) {
  const road = (id, a, b, o = {}) => k.ent({ t: 'line', id, p: a, to: b, road: 1, ...o }), key = (id, x, y, z, o = {}) => { const s = o.s ?? 2.6; k.ent({ t: 'key', id, red: o.red, p: [x, y + .3, z], sx: s, sz: s }); padBed(k, x, y, z, s, s); }, dark = (x, y, z, s = 2) => hush(k, x, y, z, s, .6, s);
  const R = PI / 2, L = -PI / 2; // which way a string leaves a deck: on, or back
  // a blue bow on a post, and the weight it holds up; let go, the weight pulls the string `on` tight
  const bow = (id, x, y, z, w, o = {}) => { k.ent({ t: 'bow', id, p: [x, y, z], w, drop: o.drop ?? 4.5 }); k.lathe(x, y, z, [[.46, 0], [.46, .10], [.30, .18], [.13, .34], [.10, .9], [.15, 1.0], [.15, 1.08], [.08, 1.16], [.08, 1.42], [.14, 1.5], [.01, 1.62]], { seg: 20, m: 9, smooth: .2, cseg: 8 }); };
  // 1. he throws her, she frees the road for him
  board(k, -26, -10, 20, -7, 7, { rose: [-14.6, -2.6, 1.7] }); lantern(k, -21, 20, -2.8, 'f0', R); k.ent({ t: 'spawn', p: [-22, 20, 2.4], yaw: R });
  road('S1', [-10, 20, 0], [22, 20, 0], { n: 0 }); pin(k, -10, 20, 0, R); pin(k, 22, 20, 0, L); board(k, 22, 38, 20, -7, 7, { rose: [29.4, -3.4, 1.7] });
  road('S2', [38, 20, 0], [60.6, 20, 0], { n: 2 }); pin(k, 38, 20, 0, R); board(k, 60, 67, 25.8, -3.5, 3.5, { legs: [], rose: [62.2, 0, 1.0] }); pier(k, 61.8, 23.6, 0, 2.4, 20, L);
  bow('b1', 65.6, 25.8, 1.9, [73.2, 24.3, 5.2]); road('S3', [38, 20, 5.2], [74, 26, 5.2], { n: 4, need: ['b1'], sag: .006 }); pin(k, 38, 20, 5.2, R); pin(k, 74, 26, 5.2, L);
  board(k, 74, 92, 26, -8, 8, { rose: [79.4, -4.2, 1.7] }); lantern(k, 84.5, 26, -2.4, 'f1', R);
  // 2. in step: she goes from sleeve to sleeve, and the short string across from her answers
  road('M', [92, 26, 3.2], [132.5, 26, 3.2], { n: 5, ribs: [1 / 9, 3 / 9, 5 / 9, 7 / 9], T: 45, R: 2.0 }); pin(k, 92, 26, 3.2, R); pier(k, 133.4, 29.6, 3.2, 1.8, 26, L);
  const rest = (x, y, z, sx, sz) => { board(k, x - sx / 2, x + sx / 2, y, z - sz / 2, z + sz / 2, { plain: true, leg: .52, h: 1.1 }); }, Z2 = -4.4, Q = [[91.6, 24.6], [101, 24.7], [110, 26.2], [119, 27.7], [128, 29.3]];
  [101, 110, 119, 128].forEach((x, i) => rest(x, 27.5 + 1.5 * i, Z2, 2.4, 4.4));
  for (let i = 0; i < 4; i++) { const c = 96.5 + 9 * i, [x0, y0] = Q[i], [x1, y1] = Q[i + 1], a = x0 + (i ? .5 : 0), b = x1 - .5; k.ent({ t: 'line', id: 'A' + i, p: [a, y0, Z2], to: [b, y1, Z2], ans: 'M', at: i, voice: [(c - 1.5 - a) / (b - a), (c + 1.5 - a) / (b - a)], R: 5.0, n: 6 + i }); echo(k, c - 1.8, 26.5 + 1.5 * i, Z2 + 1.1, 2.1, 2.1); echo(k, c + 1.8, 27 + 1.5 * i, Z2 - 1.1, 2.1, 2.1); }
  board(k, 132, 146, 32, -8, 8, { rose: [142, -5, 1.6], h: 2.6 }); k.ent({ t: 'hammer', id: 'h1', p: [133.2, 32, 3.2], to: [131.6, 26.12, 3.2], on: 'M', s: .975 }); lantern(k, 138.6, 32, -2.4, 'f2', R);
  // 3. the long slide
  const X = 146, W = E - X, H = 28, fall = t => 32 - H * t - .012 * Math.hypot(W, H) * 4 * t * (1 - t) * .35;
  for (const [id, z] of [['D1', -2.7], ['D2', 2.7]]) { road(id, [X, 32, z], [E, 4, z], { slide: 1, n: id === 'D1' ? 2 : 3, R: 2.2 }); pin(k, X, 32, z, R, .10); pin(k, E, 4, z, L, .10); [.15, .30, .45, .60, .75, .90].forEach((t, i) => k.ent({ t: 'chime', id: `c${i}${z < 0 ? 'a' : 'b'}`, i, p: [X + W * t, fall(t) + 4.2, z] })); }
  // two bows across it, and a wire from one to the other for the chimes
  for (const [x, y, w] of [[X - .9, 32, 5.6], [E + 3.4, 4, 6.4]]) { const h = 7.2; tube(k, curve(28, t => [x, y + h * Math.pow(Math.sin(PI * t), .55), -w * Math.cos(PI * t)]), t => .30 - .08 * Math.sin(PI * t), { m: 9, seg: 14 }); for (const e of [-1, 1]) { k.lathe(x, y, e * w, [[.42, 0], [.52, .1], [.52, .34], [.36, .5]], { seg: 20, m: GILT, uvs: .4, col: false }); k.lathe(x, y + h * .93, e * 2.7, [[.10, -.42], [.17, -.34], [.17, .30], [.10, .38]], { seg: 14, m: GILT, uvs: .4, col: false }); } }
  for (const z of [-2.7, 2.7]) tube(k, curve(16, t => { const x = X - .9 + (W + 4.3) * t, u = (x - X) / W; return [x, 32 - H * Math.min(1, Math.max(0, u)) - .012 * 99 * 4 * t * (1 - t) * .35 + 6.3 + (u > 1 ? 0 : 0), z]; }), .035, { m: 5, col: false, seg: 5 });
  for (const [t, z] of [[.2, -11], [.38, 12], [.56, -12], [.76, 11]]) farHarp(k, X + W * t - 14, -30, z * 2.6, (32 - H * t) * .7 + 72, z > 0 ? -.35 : .35, { n: 15 });
  board(k, E, E + 22, 4, -11.5, 11.5, { rose: [E + 7.6, 6.4, 2.1], legs: [[-.32, -.25], [.32, -.25], [-.32, .25], [.32, .25]] }); lantern(k, E + 8, 4, -6.4, 'f3', R); k.ent({ t: 'heap', id: 'heap', p: [E + 3.4, 4, 0] });
  // 4. the sling: once for him, once for her
  const S = E + 16, T1 = [S + 21.9, 8, -12], T2 = [S + 31, 9, 15]; k.ent({ t: 'sling', id: 'sl', p: [S, 4, 0], ent: R, lim: .72, notch: [R, dirTo(T1[0], T1[2]), dirTo(T2[0], T2[2])], pads: ['kl', 'kr'] }); key('kl', S - 3, 4, -8.4); key('kr', S - 3, 4, 8.4); for (const [r, w] of [[4.1, .1], [2.1, .05]]) k.lathe(S, 4, 0, [[r - 2 * w, .01], [r, .05], [r + 2 * w, .01]], { seg: 60, m: GILT, uvs: .5, col: false });
  board(k, T1[0] - 3.6, T1[0] + 3.6, 8, T1[2] - 3.6, T1[2] + 3.6, { leg: 1.2 }); k.lathe(T1[0], 8.02, T1[2], [[.95, 0], [1.05, .05], [1.25, .05], [1.35, 0]], { seg: 32, m: GILT, uvs: .4, col: false }); k.ent({ t: 'peg', id: 'p1', p: T1 });
  board(k, T2[0] - 4.4, T2[0] + 4.4, 9, T2[2] - 4.4, T2[2] + 4.4, { leg: 1.2, rose: [T2[0] - 1.2, T2[2] + 1.6, 1.3] }); bow('b2', T2[0] + 2.8, 9, T2[2] - 2.6, [305.1, 7.7, 1.6], { drop: 4 });
  const down = (id, a, b, n) => { road(id, a, b, { slide: 1, n, R: 1.8 }); const y = Math.atan2(b[0] - a[0], b[2] - a[2]); pin(k, ...a, y); pin(k, ...b, y + PI); }; down('R1', [T1[0] - 3.6, 8, -10], [E + 22, 4, -5.4], 7); down('R2', [T2[0] - 4.4, 9, 13], [E + 22, 4, 5.6], 8);
  road('Z', [E + 22, 4, 0], [306, 10, 0], { need: ['p1', 'b2'], n: 1, sag: .02 }); pin(k, E + 22, 4, 0, R); pin(k, 306, 10, 0, L);
  tube(k, curve(10, t => [T1[0] + 3.4 + (306.6 - T1[0] - 3.4) * t, 8 + 1.6 * t - .7 * Math.sin(PI * t), -10 + 6 * t]), .05, { m: GILT, seg: 6, col: false });
  // 5. the zither: every string hums in the wind until somebody soft stands on it. Three of the four want that; over the third stands gold, and she has to leave it alone
  board(k, 306, 322, 10, -7, 7, { rose: [317, 4.2, 1.5] }); lantern(k, 311, 10, 3, 'f4', R);
  for (const z of [-6.3, 6.3]) { k.box(342.4, 10, z, 40.7, 1.3, 1.4, { m: 9, b: .1, sub: 1.6, n: .015 }); k.box(342.4, 9.75, z, 40.7, .22, 1.5, { m: GILT, uvs: .6, b: .05, sub: 2, n: 0, col: false }); for (const x of [332.6, 353, 361.6]) leg(k, x, 8.7, z, .62); } k.box(362, 10, 0, 1.5, 1.3, 11.2, { m: 9, b: .1, sub: 1.6, n: .015 });
  [[328, 4.3], [338, 5.6], [348, 6.8], [358, 8.6]].forEach(([x, r], i) => { road('W' + (i + 1), [x, 10, -5.6], [x, 10, 5.6], { hum: 1, n: [5, 7, 8, 10][i], R: r, sag: .006 }); for (const [z, a] of [[-5.6, 0], [5.6, PI]]) pin(k, x, 10, z, a, .10); });
  [[326.2, 11.2], [329.8, 12.2], [336.2, 13.4], [339.8, 14.2], [356.2, 17.5], [359.8, 18.1]].forEach(([x, y]) => dark(x, y, 0, 2.1)); echo(k, 346.2, 15.4, 0, 2.1, 2.1); echo(k, 349.8, 16.1, 0, 2.1, 2.1); rest(333, 12.7, 0, 2.4, 2.6); rest(343, 14.8, 0, 2.4, 2.6); rest(353, 16.8, 0, 2.4, 2.6);
  board(k, 363, 381, 18.7, -8, 8, { rose: [367.2, 4.6, 1.5], h: 2.6 }); k.ent({ t: 'hammer', id: 'h2', p: [364.7, 18.7, -5], to: [358.1, 10.1, -5.4], on: 'W4', s: .06, k: 10.5 }); key('KR', 377.2, 18.7, 2.8, { red: 1, s: 2.8 }); key('KB', 377.2, 18.7, -2.8, { s: 2.8 }); lantern(k, 371.4, 18.7, 0, 'f5', R); k.ent({ t: 'seat', id: 'f1s', p: [380.8, 18.7, 0], yaw: R });
  // the great harp stands behind it, whole: column, neck and sounding box, and strings from one to the other
  const G = [328, 396, -45, 125, -21], box = x => G[2] + (65 - G[2]) * (x - 330) / 66, xs = Array.from({ length: 17 }, (_, i) => 335 + i * 3.1), top = harp(k, G[0], G[1], G[2], G[4], G[3], { r: 2.1, dip: .30, fall: .12, back: [330, -45], xs }), w = xs.map((x, i) => { k.ent({ t: 'line', id: 'w' + i, p: [x, box(x), G[4]], to: [x, top(x), G[4]], R: 3.5, n: i % 14 }); return 'w' + i; }); k.ent({ t: 'felt', id: 'F1', p: [348.95, 25, G[4]], w: 23, on: w.slice(1, 9), pads: [] });
  // round about: more of them, as far as one can see, and long strings from one to the next
  for (const [x, y, z, h, a] of [[-70, -30, -90, 120, .5], [30, -40, -130, 170, .15], [18, -36, 95, 110, -.4], [120, -50, -150, 210, -.1], [96, -40, 105, 130, .3], [200, -60, -120, 180, .4], [214, -56, 130, 170, -.35], [300, -70, -170, 240, 0], [330, -60, 120, 150, .5], [460, -40, -120, 170, -.6], [470, -44, 100, 150, .7], [-120, -40, 30, 140, 1.3], [10, -30, -46, 86, .12], [92, -30, 44, 92, -.15]]) farHarp(k, x, y, z, h, a, { n: 20 });
  for (const [a, b] of [[[-40, 70, -80], [130, 118, -140]], [[60, 100, -128], [260, 82, -118]], [[40, 52, 95], [150, 60, 108]], [[150, 62, 104], [270, 90, 128]], [[240, 96, -120], [420, 104, -112]], [[290, 88, 126], [470, 84, 104]]]) tube(k, curve(12, t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 14 * Math.sin(PI * t), a[2] + (b[2] - a[2]) * t]), .14, { m: 5, col: false, seg: 5 });
  // what goes up where the sun has gone down
  k.push(590, 27, -11, PI / 2); k.lathe(0, 0, 0, [[.05, 1.9], [7.6, 1.7], [18.6, .7], [28, -.5], [30.6, -1.2], [31.8, -.7], [32.3, .5], [31.8, 1.2]], { seg: 72, m: 4, rx: PI / 2, col: false, smooth: .4 }); k.pop();
}
