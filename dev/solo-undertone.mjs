// Scripted solutions for Undertone, and ways that must not work
const chk = (b, id, r = 5) => { const c = b.s.byId[id]; return b.at(c.pos.x, c.pos.y - .3, c.pos.z, r); }, F = (b, id) => b.s.raft[id], m = b => b.s.of('marks')[0];
const down = (b, id, t = 9) => b.wait(() => F(b, id).y < F(b, id).lo + .3, t), up = (b, id, t = 30) => b.wait(() => F(b, id).y > F(b, id).top - .06, t), quiet = b => b.wait(() => !b.s.clears.length, 40);
const over = (b, id, o) => { const p = F(b, id).pos; b.jump(p.x, p.z, o); };
// slip on to a raft at the same height without a jump, over a crack
const pump = (b, need) => { for (let i = 0; i < 2; i++) b.slam(); };
export const TESTS = [
  ['1 stepping stones', 'u0', b => { b.go(40, 0, .6, 14); b.go(43.4, 1, .4); for (const [x, z] of [[49.5, 1.5], [54.6, 4.6], [60.4, 3.6], [64.6, -.8], [70, -1]]) b.jump(x, z); }, b => chk(b, 'u1')],
  ['1 the bell under the stairs', 'u0', b => { b.go(33, 0, .6, 14); b.go(36, 4.4); b.go(28, 4.4); b.go(19.4, 0, .5); }, b => b.s.got.has('h0')],
  ['1 the bell on the wrong branch', 'u0', b => { b.go(40, 0, .6, 14); b.go(43.4, 1, .4); for (const [x, z] of [[49.5, 1.5], [50.6, 7.2], [55, 11.2]]) b.jump(x, z); b.go(55, 11.2); }, b => b.s.got.has('h1')],
  ['2 a bowl and gold stones', 'u1', b => { b.go(74.6, -5); b.slam(); b.go(76.4, -3.4); for (const [x, z] of [[81.9, -3.4], [87, -.8], [92.4, -3], [97.4, -.3], [102.6, -1]]) b.jump(x, z); }, b => chk(b, 'u2')],
  ['2 without a sound: no', 'u1', b => { b.go(76.4, -3.4); b.jump(81.9, -3.4); b.jump(87, -.8); }, null, false],
  ['3 the mist lifts you', 'u2', b => { b.go(106, 3.4); b.slam(); down(b, 'f1'); b.go(111, 0); b.go(114.2, 0); up(b, 'f1'); b.jump(119, 0); }, b => chk(b, 'u3')],
  ['4 down with a dive, the first gate', 'u3', b => { b.go(124.6, -2.4); over(b, 'f2', { plunge: true }); down(b, 'f2'); b.go(131, 0); b.go(134.5, 4.6); b.slam(); b.go(141, 0); b.go(148, 0); b.wait(() => b.s.gates[0].open > .9, 5); b.go(156, 0, .4); b.go(177, 0, .8, 12); }, b => chk(b, 'u4')],
  ['4 the bowl from the gate: shut again', 'u3', b => { b.go(124.6, -2.4); over(b, 'f2', { plunge: true }); down(b, 'f2'); b.go(134.5, 4.6); b.slam(); b.run(16); return b.s.gates[0].open; }, b => b.s.gates[0].open < .05],
  ['5 quietly over three rafts', 'u4', b => { b.go(181.4, 0); b.go(185.2, 0, .5); b.jump(189.6, 3.2); b.jump(194.9, 1.2); up(b, 'f6'); b.go(196, 1, .3); b.jump(200, 0); }, b => chk(b, 'u5')],
  ['5 the bell on the chimney', 'u4', b => { b.go(181.4, 0); b.go(185.2, 0, .5); b.go(185.9, -.9); b.jump(188.2, -4.4); b.run(.5); }, b => b.s.got.has('h2')],
  ['6 under the wall', 'u5', b => { b.go(206.4, 0); over(b, 'f7', { plunge: true }); down(b, 'f7'); b.go(213.6, 0); b.go(233.6, 0, .4); b.slam(); down(b, 'f8'); b.go(236.8, 0, .4); up(b, 'f8'); b.jump(242, 0); }, b => chk(b, 'u6')],
  ['7 the great bowl', 'u6', b => { b.go(244.4, -5); for (const [x, z] of [[244.4, -9.2], [249.4, -10.8], [254.2, -9], [254.8, -4]]) { b.jump(x, z); b.go(x, z, .5); } b.go(255, -3.9); b.go(262.2, -.35, .3); b.jump(262.8, 0, { plunge: true, pv: 9 }); b.run(1); b.go(270, 0); b.go(283, 0); b.wait(() => b.s.gates[1].open > .9, 6); b.go(290, 0); }, b => chk(b, 'u7')],
  ['7 only a hop on it: no', 'u6', b => { b.go(248.6, 3.6); over(b, 'f9', { plunge: true }); down(b, 'f9'); b.go(256, 1); b.go(262.8, 0); b.slam(); b.run(4); return b.s.gates[1].open > .5; }, null, false],
  ['8 by ear through the pit', 'u7', b => { b.go(319, 0, .6, 12); b.go(321.6, .4); for (const [x, z] of [[326.8, .6], [331.4, -3.4], [337, -1.6], [340.8, 3], [346, 2]]) b.jump(x, z); }, b => chk(b, 'u8')],
  ['9 the true door', 'u8', b => { b.go(364, 2); b.go(376, -9, .5); b.go(386.6, -9, .5); }, b => chk(b, 'u9')],
  ['9 the bell in the corner', 'u8', b => { b.go(357, 2); b.go(364.6, 15.8); b.go(363.6, 15.8, .2, 2); b.fail = ''; b.jump(361.6, 15.8); b.jump(357.2, 16.4); b.go(357, 16.2); }, b => b.s.got.has('h3')],
  ['10 swings in the dark', 'u9', b => { b.go(389.4, -9); swing(b, 0, 406.4); b.go(407.2, -9); swing(b, 1, 428); b.go(436, -9, 1, 9); }, b => chk(b, 'u10')],
  ['11 the swimmer', 'u10', b => { b.go(443.4, -12.6); b.slam(); b.go(440, -2.5); b.wait(() => b.s.whale.st === 2, 14); const w = b.s.whale; b.go(440, -1.6, .3); b.jump(440, 3.4); hold(b, () => w.st === 4); b.go(561, 2, .5); b.jump(562, -2.6); b.go(557, -4, 1); }, b => chk(b, 'u11')],
  ['11 the bell on the beam', 'u10', b => { b.go(443.4, -12.6); b.slam(); b.go(440, -2.5); b.wait(() => b.s.whale.st === 2, 14); b.go(440, -1.6, .3); b.jump(440, 3.4); hold(b, () => b.s.got.has('h4') || b.s.whale.st === 4, [480, 497.6, 514]); }, b => b.s.got.has('h4')],
  ['11 a loud landing drives it off, it comes again', 'u10', b => { b.go(443.4, -12.6); b.slam(); b.wait(() => b.s.whale.st === 2, 14); b.go(443.4, -12.6); b.slam(); b.run(.3); if (b.s.whale.st !== 5) return 'it stayed'; b.run(5); b.slam(); b.wait(() => b.s.whale.st === 2, 14); }, null],
  ['12 the spiral, and her', 'u11', b => { const k = m(b), G = k.G; b.go(566, -4); b.go(572, 3.4, 1); b.go(...k.b7, .3, 9); b.slam(); b.go(G[0][0] + 2.6, G[0][2] + 1.6, .4); for (const g of G.slice(0, 3)) hop(b, g[0], g[2]); hop(b, k.S1[0], k.S1[2]); b.slam(); for (const g of G.slice(3)) hop(b, g[0], g[2]); b.jump(k.S2[0], k.S2[2]); b.go(k.end[0], k.end[2], .2); b.jump(584, 3.4, { plunge: true, pv: 9 }); }, b => b.s.ev.some(e => e.t === 'master')],
  ['12 a hop on her: too weak', 'u11', b => { b.go(566, -4); b.go(572, 3.4, 1); b.go(584, 3.4); b.slam(); }, b => b.s.ev.some(e => e.t === 'masterWeak')],
];
function hop(b, x, z) { b.jump(x, z); b.go(x, z, .4); }
// over a raft-less gap on a swinging bell: on when it is near and still, off at the far end
function swing(b, i, x) { const s = b.s.swings[i]; b.wait(() => s.m.pos.x < s.pos.x - 3.6 && Math.cos(b.s.t * s.w + s.ph0) < .1, 14); b.jump(s.m.pos.x, -9); for (let n = 0; n < 900 && !b.fell; n++) { const p = b.s.hero.pos; if (s.m.pos.x > s.pos.x + 3.4) break; const [a, c, l] = b.dir(s.m.pos.x + .5, -9); b.tick(a * Math.min(1, l), c * Math.min(1, l)); } b.jump(x, -9); }
// stay on its back and hop over what comes
function hold(b, end, B = [480, 514]) { const w = b.s.whale; for (let i = 0; i < 3600 && !b.fell; i++) { if (end()) return; const h = b.s.hero, d = B.map(x => x - h.pos.x).filter(d => d > -.6).sort((a, c) => a - c)[0] ?? 99, [a, c, l] = b.dir(w.m.pos.x + 1, w.m.pos.z), k = l < .15 ? 0 : Math.min(1, l * .8); const j = h.state === 'ground' && d < 1.5 + .2 * w.v; b.tick(a * k, c * k, j, true); } b.fail = 'never came'; }
