// NOMINAL. First light above the clouds. Everything together, then the way up.
import { floorBell, lantern, echo, hush, PI, tree, perch, mural, arrival, drum, hangBell } from '../build.js'; import { Vector3 } from 'three';
// the ring the bell hung from: it lies over the beam, squared off where it rests and round below
export const RING = { a: 1.36, b: 1.3, t: .11, z: 2.2 }, ringAt = t => { const q = t * 2 * PI, c = Math.cos(q), s = Math.sin(q), n = s > 0 ? 5.5 : 2, k = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n); return [c * k * RING.a, s * k * (s > 0 ? RING.b : 1.45)]; };
export const STAIR = (() => { const P = []; const A = [[44, 17.4, 9], [40, 20.6, -6], [28, 25.2, -24], [8, 30.4, -34], [-14, 35.6, -36], [-31, 40.8, -52], [-33, 45.6, -74], [-20, 49.6, -92], [0, 50.9, -96.5], [13.5, 51.5, -89], [16.6, 51.1, -78.4], [10.5, 50.3, -70.4]].map(p => new Vector3(...p)); return A; })();
export default function (k) {
  k.ent({ t: 'dock', id: 'd3b', p: [-82.87, -0.05, 28.86], y: -0.6 }); arrival(k, 'c17', { d: 30, g: 10 }); mural(k, -51, 0, 14.6, 0, 4); tree(k, -55.4, 0, 16.2, 1.05);
  // the great broken arch that carries this gallery
  for (const z of [15, 24]) k.arch(0, -61, z, 108, 5, 7, { n: 33, from: 0, to: z === 15 ? 33 : 33 });
  // P1: borrow height from the drum for a small bell
  drum(k, -45, .95, 25, 1.6, 'd8', { cap: 14, stand: false, h: .92 }); k.cyl(-45, .02, 25, 1.45, .3, { m: 1, seg: 28 }); floorBell(k, -45.4, .02, 19, .95, 'b18', { k: .6 });
  echo(k, -39.6, .5, 19.4, 2.6, 2.8); echo(k, -35.6, 1.1, 20, 2.6, 2.8); echo(k, -31.6, 1.7, 19.4, 2.6, 2.8); k.as('echo', () => drum(k, -26.6, 1.3, 20, 1.8, 'd9', { cap: 12 }));
  k.plat(-19.6, 9.8, 20, 5.6, 6, { d: 30 }); k.grass(-19.6, 9.82, 20, 4, 4, 9, { fl: .15 }); lantern(k, -20.8, 9.8, 21.4, 'c18', PI / 2);
  // P2: the bell's old chain, still swinging
  k.ent({ t: 'swing', id: 's1', p: [-11.2, 10, 20], L: 15, a: .33, w: 1.35, ph0: 0, sx: 3, sz: 3, yaw: PI / 2 }); k.ent({ t: 'swing', id: 's2', p: [2.6, 10.6, 20], L: 15, a: .33, w: 1.35, ph0: PI, sx: 3, sz: 3, yaw: PI / 2 }); k.ent({ t: 'hand', id: 'h9', p: [2.6, 14.4, 20] });
  for (const x of [-11.2, 2.6]) { k.box(x, 26, 20, 1.2, 1, 4.6, { m: 9, b: .08 }); } k.box(-4, 27, 20, 34, 1.3, 1.5, { m: 9, b: .1, sub: 3 }); k.box(-19.6, 27, 23.6, 1.6, 40, 1.6, { m: 0, sub: 3 }); k.box(-20, 26.6, 21.6, 1.2, 1.2, 5, { m: 9, b: .08 }); k.box(12.4, 27, 23.6, 1.6, 40, 1.6, { m: 0, sub: 3 }); k.box(12.6, 26.6, 21.6, 1.2, 1.2, 5, { m: 9, b: .08 });
  k.plat(14.6, 11.2, 19.4, 9.6, 12, { d: 32 }); k.grass(12, 11.22, 16, 5, 5, 10, { fl: .15 }); lantern(k, 12.4, 11.2, 18.2, 'c19', PI / 2); tree(k, 13.6, 11.2, 15, .85);
  // P3: sound, silence, sound
  floorBell(k, 16.8, 11.22, 20.4, 1.6, 'b19'); echo(k, 23, 12.2, 20.4, 2.6, 2.8); echo(k, 27, 13.6, 20, 2.6, 2.8); hush(k, 31.2, 14.8, 20.4, 2.8, .8, 3); hush(k, 35, 16, 19.6, 2.6, .8, 3);
  k.plat(45.4, 17, 18, 13, 15, { d: 38 }); k.grass(43, 17.02, 14, 7, 6, 11, { fl: .2 }); lantern(k, 41.2, 17, 14, 'c20', PI / 2); mural(k, 51, 17, 13, -PI * .3, 5);
  // the last voice
  floorBell(k, 45.6, 17.02, 20, 3, 'm5', { master: 1, need: 12 }); drum(k, 50, 17.95, 24, 1.5, 'd10', { cap: 14, stand: false, h: .92 }); k.cyl(50, 17.02, 24, 1.35, .3, { m: 1, seg: 28 });
  // the way up, once it is sung awake
  const A = STAIR; let L = [0]; const cr = (i, t) => { const g = n => A[Math.max(0, Math.min(A.length - 1, n))], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), q = e => .5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t); return new Vector3(q('x'), q('y'), q('z')); };
  const pts = []; for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < 40; j++) pts.push(cr(i, j / 40)); pts.push(A[A.length - 1]);
  // evenly spaced from the first step to the last, which lies just off the edge of the crown
  const along = [0]; for (let i = 1; i < pts.length; i++) along.push(along[i - 1] + Math.max(Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z), (pts[i].y - pts[i - 1].y) * 2.2)); const tot = along[along.length - 1], n = Math.round(tot / 3.8), out = []; for (let i = 1; i <= n; i++) { const t = tot * i / n, j = Math.min(pts.length - 1, along.findIndex(q => q >= t - 1e-6)), d = pts[Math.min(pts.length - 1, j + 1)].clone().sub(pts[Math.max(0, j - 2)]); out.push([pts[j], Math.atan2(d.x, d.z), 3 + (i % 3) * .3]); }
  // in a bend the inner corners would meet: narrow the two stones until there is air between them
  const cor = ([p, yaw, w], m) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const x = a * (w / 2 + m), z = b * (1.35 + m); return [p.x + x * Math.cos(yaw) + z * Math.sin(yaw), p.z - x * Math.sin(yaw) + z * Math.cos(yaw)]; }), apart = (a, b) => { const P = cor(a, .16), Q = cor(b, .16); for (const y of [a[1], b[1]]) for (const [ux, uz] of [[Math.cos(y), -Math.sin(y)], [Math.sin(y), Math.cos(y)]]) { const f = L => L.map(q => q[0] * ux + q[1] * uz), p = f(P), q = f(Q); if (Math.max(...p) < Math.min(...q) || Math.max(...q) < Math.min(...p)) return true; } return false; };
  for (let k = 0; k < 12; k++) for (let i = 1; i < out.length; i++) if (!apart(out[i - 1], out[i])) { out[i - 1][2] = Math.max(2, out[i - 1][2] - .1); out[i][2] = Math.max(2, out[i][2] - .1); }
  out.forEach(([p, yaw, w], i) => { echo(k, p.x, p.y, p.z, w, 2.7, { yaw }); k.ent({ t: 'stair', i, p: [p.x, p.y, p.z] }); }); const h = out[Math.floor(out.length * .62)][0]; echo(k, h.x - 4.4, h.y + 1, h.z, 2, 2); k.ent({ t: 'hand', id: 'h10', p: [h.x - 4.4, h.y + 2.2, h.z] });
  // the summit: a plank over the hole where the bell used to hang (world centre is local z -70)
  k.at(0, 49.6, -70, 0, () => { k.box(0, .75, 3.6, 2, .55, 7.6, { m: 9, b: .06, sub: 1.6 }); k.box(0, .5, 5.8, 3, .8, 1.2, { m: 1, b: .14 }); for (let i = 0; i < 7; i++) { const a = PI * .35 + i / 7 * 2 * PI; if (Math.abs(((a + PI) % (2 * PI)) - PI) < .5) continue; k.column(Math.sin(a) * 6.4, 0, Math.cos(a) * 6.4, .45, 5, { broken: [1, .6, .9, .3, .7, 1, .5][i] }); } k.ent({ t: 'hand', id: 'h11', p: [-4.6, 1.2, -4.4] }); k.ent({ t: 'summit', p: [0, .75, 0] }); k.hoop(0, .79 + RING.t - RING.b, RING.z, ringAt, RING.t); k.ent({ t: 'top', id: 'top', p: [6.3, .02, .2], yaw: -.64, kill: 160 }); });
  perch(k, 'c17', [[-45, 1, 26.6], [-45.4, .1, 17], [-31.6, 2.3, 21.6], [-19.6, 9.9, 18.4]]); perch(k, 'c18', [[-17.4, 9.8, 19], [11, 11.2, 20]]); perch(k, 'c19', [[16.8, 11.3, 23.4], [27, 14.2, 22], [35, 16.1, 21], [40.4, 17, 18]]); perch(k, 'c20', [[50, 18, 25.4], [45.6, 17.1, 24], [44, 17.4, 9], [2.62, 50.15, -65]]); perch(k, 'top', [[2.62, 50.15, -65, 1.9], [0, 50.35, -69.7]]);
}
