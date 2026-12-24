// What the sand sounds like: gongs as wide as houses, grains that run, ropes, and a storm. Built from the blocks in audio.js
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = Math.random, midi = m => 440 * 2 ** ((m - 69) / 12);
const PLATE = [[1, 1, 1], [1.52, .62, .8], [2.31, .5, .62], [2.88, .38, .5], [3.94, .3, .36], [5.12, .22, .26], [6.63, .15, .18]]; // a round plate held in its middle
export class SandSound {
  constructor(au) { this.au = au; this.notes = {}; }
  note(p) { return this.notes[p.id] ||= midi([38, 41, 43, 45, 48, 50, 53, 55][Math.round(clamp((14 - p.R) * 1.6, 0, 5)) + [...p.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 3]) * (p.great ? .5 : 1); }
  gong(f, v, T, o = {}) { const au = this.au, b = au.bus({ v, pan: o.pan, wet: o.wet ?? .9 }); for (const [q, a, d] of PLATE) for (const s of [-.0016, .0019]) au.tone(f * q * (1 + s), T * d, a * .16 * (q > 2 ? o.br ?? 1 : 1), b, { a: o.a ?? .004 + q * .004, at: o.at }); if (!o.soft) { au.tone(f * .5, .5, .5, b, { f1: f * .3, at: o.at }); au.hiss(.05, .28, 1400, b, { q: .5, at: o.at }); } }
  // grains that run over bronze
  run(T, v, p, at = 0, f = 4200) { const au = this.au, w = au.where(p), b = au.bus({ v: v * w.v, pan: w.pan, wet: .15 }); au.hiss(T, .34, f, b, { a: T * .25, q: .45, f1: f * .55, at }); au.hiss(T * .8, .16, 8200, b, { a: T * .2, q: .6, at }); }
  event(e) { const au = this.au; if (!au.ready) return; const w = au.where(e.p || e.plate?.pos);
    switch (e.t) {
      case 'plate': { const k = clamp(e.h / 14, .2, 1.4); this.gong(this.note(e.plate), (.45 + .55 * k) * (e.by ? .5 + .5 * w.v : 1), 3.2 + 3.4 * k, { br: .5 + k * .6, pan: e.by ? w.pan : 0 }); this.run(1.9, .55 + .3 * k, e.plate.pos, .05); au.duckFor(.7, 1.2 * k + .4); break; }
      case 'plateAnswer': this.gong(this.note(e.plate), .30 + .25 * w.v, 4, { a: .05, soft: 1, br: .5, pan: w.pan, wet: 1.3 }); this.run(1.9, .8, e.plate.pos); break;
      case 'muffled': { const b = au.bus({ v: .9, wet: .1 }); au.tone(95, .22, .7, b, { f1: 46 }); au.hiss(.5, .5, 1500, b, { q: .4, f1: 500, a: .01 }); break; }
      case 'patter': this.run(.4, .4, e.p); this.gong(this.note(e.plate) * 2, .06, .8, { soft: 1 }); break;
      case 'drain': if (e.on) { this.run(4.2, 1.1, e.p, .1, 3000); const b = au.bus({ v: .5 * w.v, pan: w.pan, wet: .3 }); for (let i = 0; i < 10; i++) au.ring(1500 + rnd() * 1800, .03 * w.v, { k: .07, n: 3, soft: 1, at: .5 + i * .06 + rnd() * .05, pan: w.pan }); au.tone(150, .3, .3, b, { at: .6, f1: 110 }); } break;
      case 'liftGo': { const b = au.bus({ v: .9 * w.v, pan: w.pan, wet: .4 }); au.hiss(1.4, .16, 260, b, { q: 5, a: .1, f1: 420 }); for (let i = 0; i < 16; i++) au.hiss(.05, .26, 900 + rnd() * 500, b, { q: 5, at: .15 + i * .42 + rnd() * .04 }); au.tone(74, .4, .5, b, { f1: 46 }); break; }
      case 'liftUp': case 'liftDown': { const b = au.bus({ v: .8 * w.v, pan: w.pan, wet: .5 }); au.tone(88, .35, .8, b, { f1: 48 }); au.hiss(.14, .4, 600, b, { q: .7 }); break; }
      case 'ballOut': { const b = au.bus({ v: .8 * w.v, pan: w.pan, wet: .4 }); au.hiss(.6, .3, 240, b, { q: 1.2, f1: 160 }); break; } case 'ballHop': this.gong(150, .22 * w.v, .7, { soft: 1, pan: w.pan }); break;
      case 'ballNext': { const b = au.bus({ v: .9 * w.v, pan: w.pan, wet: .5 }); for (let i = 0; i < 5; i++) au.hiss(.12, .5, 180 + i * 20, b, { q: 1.5, at: i * .16 }); break; } case 'ballIn': { const b = au.bus({ v: 1 * w.v, pan: w.pan }); au.tone(80, .4, 1, b, { f1: 38 }); au.hiss(.7, .5, 1200, b, { q: .4, f1: 400 }); break; }
      case 'gust': { const b = au.bus({ v: 1.1, wet: .1 }); au.hiss(3.6, .5, 340, b, { q: .8, a: .7, f1: 520 }); au.hiss(3.4, .22, 1500, b, { q: .7, a: .9, f1: 900 }); au.hiss(3, .10, 6500, b, { q: .5, a: .6 }); break; }
      case 'great': for (const [at, q] of [[0, 1], [.9, 1.5], [1.8, 2]]) this.gong(36.7 * q, 1.2 - at * .3, 13, { at, br: 1, wet: 1.4 }); { const b = au.bus({ v: 1.1 }); au.tone(44, 3, 1, b, { f1: 27 }); au.hiss(9, .5, 900, b, { q: .4, a: 2.5, f1: 260 }); au.hiss(8, .2, 5200, b, { q: .4, a: 2 }); } break; } }
  // a voice of each plate as the ring passes over it
  touch(p, at) { this.gong(this.note(p) * 2, .12, 2.6, { soft: 1, a: .12, at, wet: 1.4, br: .3 }); }
  step(k) { const au = this.au; if (!au.ready) return; const b = au.bus({ v: .30 + .45 * k }); au.hiss(.11, .42, 1900 + rnd() * 500, b, { q: .5, a: .012, f1: 900 }); au.hiss(.05, .2, 420, b, { q: .7, type: 'lowpass' }); if (au.g?.sim.got.size && rnd() < .35) au.jingle(.3); }
}
