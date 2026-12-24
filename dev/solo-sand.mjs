// Scripted solutions for The Dancing Sand. Angles round a plate: 0 = +z, 90 = +x
const D = Math.PI / 180, at = (P, a, d) => [P.x + Math.sin(a * D) * d, P.z + Math.cos(a * D) * d], pl = (b, id) => b.s.plate[id], P = (b, id) => b.s.plate[id].pos, chk = (b, id) => { const c = b.s.byId[id]; return b.at(c.pos.x, c.pos.y - .3, c.pos.z, 5); };
// off a landing on to a plate; to a spot and strike; wait for the sand
const drop = (b, id, da = 0, d = 7.4) => { const p = P(b, id); if (id === 'p1') b.go(3, 0); b.jump(...at(p, pl(b, id).e.in + da, pl(b, id).R - d + 3)); b.run(1.8); }, strike = (b, id, a, d) => { b.go(...at(P(b, id), a, d)); b.slam(); b.run(1.8); };
const up = (b, id, a) => { const R = pl(b, id).R; b.go(...at(P(b, id), a, R - 2.4)); b.jump(...at(P(b, id), a, R + 2.2)); }, ride = (b, i, id) => { const l = b.s.lifts[i], p = P(b, id), a = Math.atan2(l.pos.x - p.x, l.pos.z - p.z) / D, R = pl(b, id).R; b.go(...at(p, a, R - 2.5)); b.go(l.pos.x, l.pos.z, .5); b.wait(() => l.s >= 1, 50); b.go(...at(p, a, R + 6.4), 1); };
// strike until a still line runs at `want` degrees: among the places that would draw it, the barest one; if all lie under sand, whatever brings the lines closer
const off = (a, w, m) => { const p = 180 / m; return ((a - w) % p + p * 1.5) % p - p / 2; }, turn = (b, id, want, tol = 8) => { const q = pl(b, id); for (let n = 0; n < 4; n++) { if (q.B.m > 0 && Math.abs(off(q.B.a / D, want, q.B.m)) < tol) return n; let best = null; const h = b.s.hero.pos, a0 = Math.atan2(h.x - q.pos.x, h.z - q.pos.z) / D; for (let a = 0; a < 360; a += 3) { const [x, z] = at(q.pos, a, q.R - 2.4); if (q.h(x, z) > .8) continue; const e = Math.abs(off(a + 45, want, 2)) + Math.abs(((a - a0) % 360 + 540) % 360 - 180) * .04; if (!best || e < best[0]) best = [e, a]; } b.go(...at(q.pos, (a0 + best[1]) / 2 + (Math.abs(a0 - best[1]) > 180 ? 180 : 0), 3)); strike(b, id, best[1], q.R - 2.4); } b.fail = 'could not turn ' + id; };
// right after a gust
const lull = b => { b.wait(() => b.s.gale > .8 || b.s.push > .5, 9); b.wait(() => b.s.gale < .05, 9); };
export const TESTS = [
  ['1 drop, ridge, ledge', 's0', b => { drop(b, 'p1'); up(b, 'p1', 45); }, b => chk(b, 's1')],
  ['1 from the bare plate: no', 's0', b => { drop(b, 'p1'); b.go(...at(P(b, 'p1'), 90, 7)); b.go(...at(P(b, 'p1'), 68, 9.6)); b.jump(...at(P(b, 'p1'), 47, 12.6)); }, b => chk(b, 's1'), false],
  ['2 turn the star', 's1', b => { drop(b, 'p2'); turn(b, 'p2', 95); up(b, 'p2', 95); }, b => chk(b, 's2')],
  ['2 natural star: no', 's1', b => { drop(b, 'p2'); b.go(...at(P(b, 'p2'), 120, 9)); b.jump(...at(P(b, 'p2'), 100, 13.6)); }, b => chk(b, 's2'), false],
  ['2 bell on the other line', 's1', b => { drop(b, 'p2'); up(b, 'p2', 30); }, b => b.s.got.has('h0')],
  ['3 fill the pail, ride up', 's2', b => { drop(b, 'p3'); if (b.s.drains[0].flow) return 'flows already'; turn(b, 'p3', 75, 12); if (!b.s.drains[0].flow) return 'dry'; ride(b, 0, 'p3'); }, b => chk(b, 's3')],
  ['4 six lines from the tower', 's3', b => { drop(b, 'p4', 24, 8); if (b.s.drains[1].flow + b.s.drains[2].flow < 2) return 'dry ' + b.lp(); ride(b, 1, 'p4'); }, b => chk(b, 's4')],
  ['4 straight down: no', 's3', b => { drop(b, 'p4', 0, 8); return b.s.drains[1].flow + b.s.drains[2].flow > 0 ? 'flows' : 'no'; }, null, false],
  ['4 back up the blocks', 's3', b => { drop(b, 'p4', 0, 8); const l3 = b.s.byId.s3.pos; const c = [b.s.lifts[0].pos.x, b.s.lifts[0].pos.z]; const L = b.s.of('marks')[0].L3; b.go(...at(P(b, 'p4'), 262, 12)); for (const a of [162, 198, 234]) b.jump(...at({ x: L[0], z: L[2] }, a, 5.7)); b.jump(L[0], L[2]); }, b => chk(b, 's3')],
  ['5 the ring', 's4', b => { drop(b, 'p5'); strike(b, 'p5', 0, .1); ride(b, 2, 'p5'); }, b => chk(b, 's5')],
  ['6 the ball', 's5', b => { drop(b, 'p6'); strike(b, 'p6', 112, 9.8); b.wait(() => b.s.balls[0].st === 2, 14); b.run(2); if (b.s.drains[6].flow + b.s.drains[7].flow < 2) return 'dry'; ride(b, 3, 'p6'); }, b => chk(b, 's6')],
  ['6 ball again after a spoilt strike', 's5', b => { drop(b, 'p6'); strike(b, 'p6', 112, 9.8); b.wait(() => b.s.balls[0].st === 2, 14); b.run(2); b.go(...at(P(b, 'p6'), 140, 12)); b.jump(...at(P(b, 'p7'), 320, 6)); b.run(3); for (let i = 0; i < 6 && b.s.balls[0].st === 2; i++) { b.go(...at(P(b, 'p7'), 95 + i * 45, 9)); b.slam(); b.run(1); } b.wait(() => b.s.balls[0].st === 0 || b.s.balls[0].st === 1, 14); }, null],
  ['7 through the wind', 's6', b => { lull(b); drop(b, 'p8'); lull(b); turn(b, 'p8', 65); lull(b); up(b, 'p8', 65); b.go(b.s.byId.s7.pos.x, b.s.byId.s7.pos.z, 1); }, b => chk(b, 's7')],
  ['8 with the gust', 's7', b => { drop(b, 'p9'); turn(b, 'p9', 105, 5); b.go(...at(P(b, 'p9'), 105, 6)); b.wait(() => b.s.gale > .6); b.jump(...at(P(b, 'p9'), 105, 26), { run: 3 }); b.go(b.s.byId.s8.pos.x, b.s.byId.s8.pos.z, .6); }, b => chk(b, 's8')],
  ['8 without the gust: no', 's7', b => { drop(b, 'p9'); turn(b, 'p9', 105, 5); b.go(...at(P(b, 'p9'), 105, 6)); b.wait(() => b.s.gale > .6); b.wait(() => b.s.gale < .05); b.jump(...at(P(b, 'p9'), 105, 26), { run: 3 }); }, b => chk(b, 's8'), false],
  ['9 the twin', 's8', b => { drop(b, 'p10'); turn(b, 'p10', 235, 12); b.run(1.5); if (!b.s.drains[8].flow) return 'dry'; ride(b, 4, 'p10'); }, b => chk(b, 's9')],
  ['10 gold stones', 's9', b => { drop(b, 'p12'); b.go(...at(P(b, 'p12'), 160, 3)); strike(b, 'p12', 70, 7.8); up(b, 'p12', 25); const g = b.s.of('marks')[0].G; b.jump(g[1][0], g[1][2]); b.jump(g[2][0], g[2][2]); b.jump(...at(P(b, 'p13'), 242, 6)); }, b => Math.abs(b.s.hero.pos.y - P(b, 'p13').y) < 1],
  ['11 the long lift', 's9', b => { const p = P(b, 'p13'); b.s.hero.put(p.x - 6, p.y + .1, p.z); b.run(.5); b.slam(); b.run(1.8); ride(b, 5, 'p13'); }, b => chk(b, 's10')],
  ['12 the great plate', 's10', b => { b.jump(...at(P(b, 'gp'), 260, 28), { run: 3 }); b.run(2); }, b => Math.abs(b.s.hero.pos.y - P(b, 'gp').y) < 5 && b.s.great],
];
