// node dev/float.mjs <place> [gap] : parts of a baked place that touch nothing (hang in the air) and don't reach down out of sight
import { Kit, TILE } from '../bake/kit.js'; import { place } from '../src/places/index.js';
const id = process.argv[2], gap = +(process.argv[3] || .3), P = place(id); (P.tiles || []).forEach((t, i) => { TILE[13 + i] = t; });
const k = new Kit(); k.zone = +Object.keys(P.zones)[0]; (await import(`../bake/places/${id}.js`)).build(k);
const par = []; const find = a => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }, join = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; }, box = [];
// which cell holds which part: an open hash in flat arrays, because a place has tens of millions of cells
let cap = 1 << 22, kA = new Int32Array(cap), kB = new Int32Array(cap), val = new Int32Array(cap), full = 0;
const slot = (a, b) => { let h = (Math.imul(a, 0x9E3779B1) ^ Math.imul(b, 0x85EBCA6B)) >>> 0; h = (h ^ (h >>> 15)) & (cap - 1); while (val[h] && (kA[h] !== a || kB[h] !== b)) h = (h + 1) & (cap - 1); return h; };
const grow = () => { const [A, B, V] = [kA, kB, val]; cap *= 2; kA = new Int32Array(cap); kB = new Int32Array(cap); val = new Int32Array(cap); for (let i = 0; i < V.length; i++) if (V[i]) { const h = slot(A[i], B[i]); kA[h] = A[i]; kB[h] = B[i]; val[h] = V[i]; } };
const put = (g, x, y, z, part) => { const a = (Math.floor(x) + 32768) << 16 | (Math.floor(z) + 32768) & 65535, b = (Math.floor(y) + 32768) * 2 + g, h = slot(a, b); if (val[h]) { if (val[h] - 1 !== part) join(val[h] - 1, part); return; } kA[h] = a; kB[h] = b; val[h] = part + 1; if (++full > cap * .6) grow(); };
for (const kind of ['solid', 'echo', 'hush']) {
  const m = k.vis[kind], n = m.count, at = new Map(), base = par.length, id = new Int32Array(n);
  for (let v = 0; v < n; v++) { const q = [0, 1, 2].map(c => Math.round(m.p[v * 3 + c] * 500)).join(); let j = at.get(q); if (j === undefined) { j = par.length; par.push(j); at.set(q, j); box.push([m.p[v * 3], m.p[v * 3 + 1], m.p[v * 3 + 2]]); } id[v] = j; }
  for (let t = 0; t < m.i.length; t += 3) { join(id[m.i[t]], id[m.i[t + 1]]); join(id[m.i[t]], id[m.i[t + 2]]); }
  for (let t = 0; t < m.i.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map(q => { const v = m.i[t + q] * 3; return [m.p[v], m.p[v + 1], m.p[v + 2]]; }), e = Math.max(...[[a, b], [b, c], [c, a]].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))), N = Math.min(400, Math.ceil(e / gap * 1.4));
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) { const u = i / N, w = j / N, s = 1 - u - w, x = (a[0] * s + b[0] * u + c[0] * w) / gap, y = (a[1] * s + b[1] * u + c[1] * w) / gap, z = (a[2] * s + b[2] * u + c[2] * w) / gap;
for (let g = 0; g < 2; g++) put(g, x + g / 2, y + g / 2, z + g / 2, id[m.i[t]]); } } }
const G = new Map(); box.forEach((p, i) => { const r = find(i), g = G.get(r) || { n: 0, a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9] }; g.n++; for (let c = 0; c < 3; c++) { g.a[c] = Math.min(g.a[c], p[c]); g.b[c] = Math.max(g.b[c], p[c]); } G.set(r, g); });
const L = [...G.values()].sort((p, q) => q.n - p.n); console.log(id, L.length, 'groups; lowest', Math.min(...L.map(g => g.a[1])).toFixed(1)); const f = v => v.map(x => x.toFixed(1)).join(' ');
for (const g of L) if (g.a[1] > +(process.argv[4] || -25)) console.log(String(g.n).padStart(6), f(g.a), ' > ', f(g.b));
