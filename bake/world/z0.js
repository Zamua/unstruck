// Inside the great bell, and the causeway out
import { fbm, noise, LAYER } from '../kit.js'; import { viaduct, parapet, lantern, floorBell, PI, FLOOR, perch } from '../build.js'; import { Vector3 as V3 } from 'three'; const V = (x, y, z) => new V3(x, y, z);
export const CRACK = -0.613;
// outer profile of the great bell [r, y, layer]
export const PROF = [[26.6, -3, 4], [27.2, .4, 4], [26.4, 1.6, 4], [25.2, 3.2, 5], [23.4, 5.4, 4], [21.2, 8.6, 4], [19.6, 12, 4], [18.5, 15.6, 5], [18.0, 18.2, 4], [17.2, 22.5, 4], [16.5, 26.5, 5], [16.0, 28.8, 4], [14.9, 31, 4], [12.4, 33.4, 4], [8.6, 35.2, 4], [4.4, 36.2, 4], [3.3, 36.4, 4]];
const at = y => { for (let i = 0; i < PROF.length - 1; i++) if (y <= PROF[i + 1][1]) { const a = PROF[i], b = PROF[i + 1], t = (y - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, a[2]]; } return [3.3, 4]; };
const half = (y, s) => { const w = y < 4 ? 3.7 : y > 25 ? 0 : 3.7 * Math.pow(1 - (y - 4) / 21, .8); return Math.max(0, w + noise(y * .55, s * 7, 3) * Math.min(1.3, w * .5) + noise(y * 2.1, s * 9, 1) * Math.min(.4, w * .4)); };
export function greatBell(k) {
  const th = y => y < 4 ? 2.1 : 1.25; const ys = []; for (let i = 0; i < PROF.length - 1; i++) { const [, a] = PROF[i], b = PROF[i + 1][1], n = Math.max(1, Math.round((b - a) / 1.1)); for (let j = 0; j < n; j++) ys.push(a + (b - a) * j / n); } ys.push(36.4);
  const mk = (seg, rows, emit) => { const edge = (y, s) => CRACK + s * half(y, s) / at(y)[0], span = (y) => [edge(y, 1), edge(y, -1) + 2 * PI];
    for (let j = 0; j < rows.length - 1; j++) emit(rows[j], rows[j + 1], span, seg); };
  const P = (a, y, ins) => { const r = at(y)[0] - (ins ? th(y) : 0); const d = fbm(Math.sin(a) * 5, y * .2, Math.cos(a) * 5, 3) * .16; return V(Math.sin(a) * (r + d), y, Math.cos(a) * (r + d)); };
  const N = (a, y, ins) => { const e = .3, p = P(a, y, ins), A = P(a + .01, y, ins).sub(p), B = P(a, y + (y > 36 ? -e : e), ins).sub(p).multiplyScalar(y > 36 ? -1 : 1), n = A.cross(B).normalize(); return ins ? n.negate() : n; };
  k.zone = 0;
  for (const ins of [0, 1]) mk(150, ys, (y0, y1, span, seg) => { const lay = ins ? 4 : at((y0 + y1) / 2)[1]; k.grid(seg, 1, (i, j) => { const y = j ? y1 : y0, [a0, a1] = span(y), a = a0 + (a1 - a0) * i / seg; const vv = lay === 5 ? (() => { const b = PROF.find((q, m) => PROF[m + 1] && PROF[m + 1][1] >= (y0 + y1) / 2), nx = PROF[PROF.indexOf(b) + 1]; return .5 + (y - b[1]) / (nx[1] - b[1]) * .5; })() : y / 7; return { p: P(a, y, ins), n: N(a, y, ins), uv: lay === 5 ? [a * 2.55, vv] : [a * 20 / 7, vv] }; }, lay, { flip: !!ins, tint: 0 }); });
  // the broken edges of the crack, and the crown hole
  for (const s of [1, -1]) for (let j = 0; j < ys.length - 1; j++) if (ys[j] < 26) { const e = y => CRACK + s * half(y, s) / at(y)[0]; k.grid(2, 1, (i, q) => { const y = ys[j + q], a = e(y), A = P(a, y, 0), B = P(a, y, 1); return { p: A.lerp(B, i / 2), n: V(-Math.cos(a) * s, 0, Math.sin(a) * s), uv: [i * .15, y / 3] }; }, 4, { flip: s < 0, tint: 1 }); }
  k.grid(60, 1, (i, q) => { const a = i / 60 * 2 * PI; return { p: P(a, 36.4, 1 - q), n: V(0, 1, 0), uv: [a, q * .3] }; }, 4, { flip: true, tint: 1 });
  // collision
  const cy = [-3, 1, 4, 8, 13, 19, 25, 30, 33.4, 35.2, 36.4]; for (const ins of [0, 1]) mk(40, cy, (y0, y1, span, seg) => { for (let i = 0; i < seg; i++) { const q = (ii, y) => { const [a0, a1] = span(y); return P(a0 + (a1 - a0) * ii / seg, y, ins); }, a = q(i, y0), b = q(i + 1, y0), c = q(i + 1, y1), d = q(i, y1); k.tri('solid', 0, a, b, c); k.tri('solid', 0, a, c, d); } });
  for (const s of [1, -1]) for (let j = 0; j < 6; j++) { const e = y => CRACK + s * half(y, s) / at(y)[0], a = P(e(cy[j]), cy[j], 0), b = P(e(cy[j]), cy[j], 1), c = P(e(cy[j + 1]), cy[j + 1], 1), d = P(e(cy[j + 1]), cy[j + 1], 0); k.tri('solid', 0, a, b, c); k.tri('solid', 0, a, c, d); }
  // crown: broken canon loops around the hole
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .3; k.at(Math.sin(a) * 6.2, 35.6, Math.cos(a) * 6.2, a, () => { const full = i % 3 !== 1; k.arch(0, .4, 0, 2.2, 1.1, .8, { yaw: PI / 2, n: 9, m: 4, to: full ? 9 : 4 }); }); }
}
export default function (k) {
  greatBell(k);
  // island of ruin that caught it
  k.cyl(0, -.35, 0, 35, 1.2, { m: [1, 3], seg: 72, cseg: 40, b: .3 }); k.cyl(0, -1.5, 0, 33, 60, { m: 2, seg: 48, r2: 21, vsub: 6, n: 1.2, cseg: 24 });
  for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + .2, r = 34 + k.R(-2, 1); if (Math.abs(((a - CRACK + 9.42) % 6.283) - PI) < .25) continue; k.rock(Math.sin(a) * r, -3 + k.R(-1, 1.5), Math.cos(a) * r, k.R(3, 5.5), k.R(2.5, 5), k.R(3, 5), { det: 10 }); }
  k.rubble(0, -.35, 0, 7, 26, { s: 1.5 }); k.rock(0, -.6, 0, 3.4, 1.7, 3.2, { flat: .5, seed: 5 });
  // broken headstock of the bell, lying where it fell
  k.box(9, 1.4, -8, 9, 1.7, 1.6, { m: 9, rz: .22, yaw: .7, b: .1, sub: 1.6 }); k.box(12, .5, -5, 5, .9, 1.2, { m: 9, yaw: -.5, b: .1 });
  k.at(0, 0, 0, CRACK, () => {
    // rubble steps up to the light
    k.box(0, .55, 16.2, 7, 1.4, 3, { m: [1, 3], n: .07, rz: .03 }); k.box(.6, 1.5, 19, 7.4, 2.2, 3, { m: [1, 3], n: .07, rz: -.03 }); k.box(-.3, 2.6, 22.2, 7.6, 3.2, 4, { m: [1, 3], n: .06 }); k.rubble(4.6, .2, 17, 1.6, 7); k.rubble(-4.4, .4, 18.5, 1.5, 7);
    k.box(0, 3, 27.4, 9.4, 3.6, 7.2, { m: [0, 3], n: .06, sub: 1.5 }); k.rubble(3.9, 3, 29, .9, 4, { s: .6 }); k.rubble(-3.9, 3, 26, .9, 5, { s: .6 });
    k.grass(0, 3.02, 29.4, 9, 3, 14, { bias: -.05 });
    // causeway
    viaduct(k, 31, 41, 3, 5.4); k.grass(0, 3.02, 36, 5, 10, 8, { bias: -.12 });
    viaduct(k, 44.4, 53, 3.5, 5.4); k.box(.9, 3.2, 42.7, 1.8, .8, 1.5, { m: [1, 3] }); k.box(.9, 2.6, 42.7, 1.2, 40, 1.1, { m: 0 });
    k.grass(0, 3.52, 49, 5, 8, 8, { bias: -.12 });
    // fallen drum of a column makes a step up
    k.box(-.4, 4.9, 58.2, 3.4, 60, 3.2, { m: [0, 3], n: .08, sub: 2.5 });
    viaduct(k, 63.2, 76, 5.6, 5.4); k.grass(0, 5.62, 70, 5, 12, 8, { bias: -.1 }); viaduct(k, 79.6, 86, 6, 5.4);
    k.column(3.6, 3, 28.6, .7, 8, { broken: .62 }); k.column(-3.6, 3, 28.6, .7, 8, { broken: .9 }); k.ent({ t: 'title', p: [0, 3, 28.5], r: 5 });
    k.ent({ t: 'hint', p: [0, 0, 2], n: 0, r: 8 }); k.ent({ t: 'hint', p: [0, .6, 15.4], n: 1, r: 5 }); perch(k, 'c0', [[0, .7, 16.4], [1.2, 3.1, 27], [.9, 3.3, 42.7], [-.4, 5, 58.2], [0, 6, 80], [2, 6, 85]]);
    k.ent({ t: 'hand', id: 'h0', p: [-1.6, 3.0, 41.95] }); k.box(0, .7, 40.9, 4, .6, 2.6, { m: [1, 3] });
  });
  k.ent({ t: 'spawn', p: [0, .6, 0], yaw: CRACK });
}
