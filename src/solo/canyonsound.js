// How the canyon answers: the note of a bell again, softer every time it is thrown on; bronze that turns; and a second bell where there should be only one
const midi = m => 440 * 2 ** ((m - 69) / 12), rnd = Math.random;
export class CanyonSound {
  constructor(au, sim) { this.au = au; const P = [50, 53, 55, 57, 60, 62, 65, 67, 69, 72, 74, 77, 79, 81]; for (const b of sim.bells) { const m = /^([bt])([678])x?(\d*)/.exec(b.id); if (m) { const i = +(m[3] || 0), lo = m[2] === '7' ? 3 : m[2] === '8' ? 7 : 5; b.pitch = midi(P[Math.min(13, lo + i + (m[1] === 't' ? 2 : 0))]); } } }
  far(p, v, f) { this.au.from(p, v, f); }
  event(e, g) { const a = this.au; if (!a.ready) return; const S = g.sim, src = id => S.byId[id];
    if (e.t === 'ring' && !e.bell.tw && !S.two && e.h > 4) this.wait = { at: g.t + 6.2, f: a.note(e.bell) * 2 };
    if (e.t === 'dish') { const w = a.where(e.d.pos), b = src(S.wait.find(q => q.d === e.d)?.from) || S.bells[0], f = a.note(b), k = .8 ** e.n; a.ring(f, (.42 * w.v + .10) * k, { k: .8, br: .35, soft: 1, wet: 1.9, a: .012, pan: w.pan }); a.ring(f * 2, .10 * k * w.v, { k: .4, n: 4, soft: 1, wet: 2, a: .02, at: .05, pan: w.pan }); const q = a.bus({ v: .8 * w.v * k, pan: w.pan, wet: .9 }); a.tone(f * .5, 1.1, .32, q, { a: .02, f1: f * .49 }); a.hiss(.5, .18, 300, q, { q: 1.2, a: .06, f1: 900 }); }
    if (e.t === 'echo') { const w = a.where(e.p), b = src(e.id.slice(2).match(/^[a-z]\d[a-z]?/)?.[0]) || S.bells[0], f = a.note(b); [1, 1.5, 2].forEach((m, i) => a.ring(f * m, (.26 - .06 * i) * w.v + .04, { k: .55, n: 5, soft: 1, wet: 1.6, a: .03, at: i * .06, pan: w.pan })); }
    if (e.t === 'turn') { const b = a.bus({ v: .9, wet: .3 }), w = a.where(e.d.pos), c = a.bus({ v: .9 * w.v + .15, pan: w.pan, wet: .9 }); a.hiss(.08, .5, 700, b, { q: 1.5 }); a.tone(170, .16, .5, b, { f1: 88 }); for (let i = 0; i < 9; i++) { a.hiss(.035, .5, 1500 + rnd() * 500, c, { q: 6, at: .05 + i * .055 }); a.tone(310 + rnd() * 40, .05, .16, c, { at: .05 + i * .055, f1: 220 }); } a.hiss(.6, .22, 240, c, { q: 3, a: .08, f1: 340 }); [62, 69, 74].forEach((m, i) => i === e.d.aim && a.ring(midi(m), .20 * w.v + .06, { at: .55, k: .5, br: .4, wet: 1.2, pan: w.pan })); }
    if (e.t === 'bump') { a.ring(1180, .10, { k: .16, n: 5, wet: .5, br: .6 }); a.ring(1330, .07, { k: .16, n: 5, wet: .5, br: .6, at: .03 }); const b = a.bus({ v: .6 }); a.tone(210, .09, .4, b, { f1: 120 }); }
    if (e.t === 'too') { const s = { t: e.what === 'climb' ? 'climb' : e.what, h: e.h || 0, tag: null, kind: 'solid' }; this.far(e.p, .8, () => a.event(s, g)); }
    if (e.t === 'twin') { [74, 81, 86].forEach((m, i) => a.ring(midi(m), .12, { k: .6, soft: 1, br: .4, wet: 1.8, at: .3 + i * .16 })); } }
  update(dt, g) { const a = this.au; if (!a.ready) return; if (this.wait && g.t > this.wait.at) { const p = g.sim.tw.pos, w = a.where(p); a.ring(this.wait.f, .055, { k: .7, br: .5, n: 6, wet: 2.4, pan: w.pan }); this.wait = null; if (!g.cine) g.gfx.shine(.8); } }
}
