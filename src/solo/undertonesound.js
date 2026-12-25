// What Undertone sounds like: mist that is pushed away and creeps back, rafts and chains, and a voice deeper than any bell
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = Math.random, midi = m => 440 * 2 ** ((m - 69) / 12);
export class MistSound {
  constructor(au) { this.au = au; }
  // the undertone: a long line of notes that slide into each other. L: [midi, seconds]…
  voice(L, v, p, o = {}) { const au = this.au; if (!au.ready) return; const c = au.c, w = p ? au.where(p) : { v: 1, pan: 0 }, b = au.bus({ v: v * (o.near ? 1 : .35 + .65 * w.v), pan: w.pan, wet: o.wet ?? 1.7 }), T = L.reduce((s, q) => s + q[1], 0), t0 = c.currentTime + .05 + (o.at || 0); for (const [q, a, d] of [[1, .62, 0], [2, .34, .003], [3, .15, -.004], [4.02, .07, .006], [.5, .4, 0]]) { const s = c.createOscillator(), g = c.createGain(), vb = c.createOscillator(), vg = c.createGain(); s.type = q > 2 ? 'triangle' : 'sine'; let t = t0; s.frequency.setValueAtTime(midi(L[0][0]) * q * (1 + d), t); g.gain.setValueAtTime(0, t); L.forEach(([m, l], i) => { const f = midi(m) * q * (1 + d); if (i) s.frequency.exponentialRampToValueAtTime(f, t + Math.min(l * .5, 1.1)); g.gain.linearRampToValueAtTime(a * .5 * (i === L.length - 1 ? .7 : 1), t + l * .45); t += l; g.gain.linearRampToValueAtTime(a * .5 * (i === L.length - 1 ? .001 : .45), t); }); vb.frequency.value = 4.3; vg.gain.value = midi(L[0][0]) * q * .006; vb.connect(vg).connect(s.frequency); s.connect(g).connect(b); s.start(t0); vb.start(t0); s.stop(t0 + T + .1); vb.stop(t0 + T + .1); } au.hiss(T * .8, .05, 180, b, { a: T * .3, q: 1.4, at: o.at }); }
  breath(p) { const au = this.au; if (!au.ready) return; const w = au.where(p), b = au.bus({ v: .5 * w.v, pan: w.pan, wet: .8 }); au.hiss(1.3, .30, 1300, b, { q: .5, a: .10, f1: 420 }); au.hiss(1.5, .12, 340, b, { q: .8, a: .7, at: 1.7, f1: 520 }); }
  event(e) { const au = this.au; if (!au.ready) return; const w = au.where(e.p);
    switch (e.t) {
      case 'puff': { if (e.R < 6) break; const k = clamp(e.R / 24, .2, 1), b = au.bus({ v: .55 * k * w.v, wet: .7 }); au.hiss(.9 + k, .34, 520, b, { q: .4, a: .05, f1: 160 }); au.hiss(2.6 + 2 * k, .07, 900, b, { q: .5, a: 1.4, at: 1.2 + k, f1: 300 }); au.tone(70, .8, .28 * k, b, { f1: 38 }); break; }
      case 'raftSink': { const b = au.bus({ v: .8 * w.v, pan: w.pan, wet: .5 }); au.hiss(1.5, .3, 420, b, { q: .8, a: .1, f1: 130 }); for (let i = 0; i < 4; i++) au.hiss(.18, .20, 240 + rnd() * 160, b, { q: 7, at: .1 + i * .3 + rnd() * .1, f1: 180 }); break; }
      case 'raftDown': { const b = au.bus({ v: .9 * w.v, pan: w.pan, wet: .5 }); au.tone(92, .4, .8, b, { f1: 44 }); au.hiss(.16, .4, 520, b, { q: .7 }); break; }
      case 'raftUp': { const b = au.bus({ v: .6 * w.v, pan: w.pan, wet: .5 }); au.hiss(1.1, .18, 300, b, { q: .9, a: .3, f1: 520 }); au.tone(196, .5, .12, b, { a: .06, f1: 220 }); break; }
      case 'gateUp': case 'gateDown': { const b = au.bus({ v: 1.0 * w.v, pan: w.pan, wet: .7 }); for (let i = 0; i < 5; i++) au.hiss(.05, .3, 1100 + rnd() * 700, b, { q: 5, at: i * .05 }); au.ring(118, .4 * w.v, { k: .5, n: 6, br: .5, pan: w.pan, wet: .9 }); au.tone(70, .4, .7, b, { f1: 42 }); break; }
      case 'chime': au.ring(midi(e.c.hi ? 93 : 81), .55 * (.4 + .6 * w.v), { k: .75, br: .8, pan: w.pan, wet: 1.5, a: .004 }); break;
      case 'swingEnd': au.ring(midi(e.id === 'w1' ? 62 : 57), .16 * w.v, { k: .3, n: 5, soft: 1, pan: w.pan, wet: 1 }); { const b = au.bus({ v: .5 * w.v, pan: w.pan, wet: .6 }); au.hiss(.7, .16, 330, b, { q: 9, a: .15, f1: 260 }); } break;
      case 'whaleCall': this.voice([[33, 1.6], [38, 2.2], [36, 1.5], [33, 2.6]], 1.0, e.p); break;
      case 'whaleUp': { const b = au.bus({ v: 1 * w.v, wet: .8 }); au.hiss(3, .5, 260, b, { q: .5, a: .5, f1: 120 }); au.hiss(1.4, .34, 1500, b, { q: .5, a: .12, f1: 420, at: .8 }); this.voice([[45, 1.1], [50, 1.9]], .55, e.p); break; }
      case 'whaleGo': this.voice([[38, 1.4], [45, 1.4], [43, 1.2], [41, 2.6]], .8, e.p, { near: 1 }); break;
      case 'whaleDive': { const b = au.bus({ v: 1.1 * w.v, wet: .7 }); au.hiss(2.6, .6, 300, b, { q: .5, a: .1, f1: 90 }); this.voice([[50, .5], [38, 1.6]], .7, e.p, { near: 1 }); break; }
      case 'whaleBerth': this.voice([[41, 1.2], [45, 1.2], [50, 2.8]], .7, e.p, { near: 1 }); break; } }
}
