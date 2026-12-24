// What the belfry sounds like: the bell that never rests, the lift and its ball, the great bell
import { DuoSound, midi, clamp, rnd } from '../sound.js';
export class BelfrySound extends DuoSound {
  init() { this.tick = 0; this.q = 0; } PITCH = { b1: 50, r1: 57, n1: 77, n2: 74 };
  bell(e) { const { au } = this;
    if (e.id === 'T') { const v = e.h > 14 ? 1 : .42; for (const [q, a, T] of [[.5, .8, 14], [1, 1, 11], [1.19, .5, 8], [1.5, .4, 7], [2, .7, 6], [2.5, .3, 4], [3, .3, 3], [4.2, .2, 2]]) for (const x of [-.0011, .0013]) au.tone(65.4 * q * (1 + x), T, a * .19 * v, this.gb ||= au.bus({ v: 1.2, wet: 1.2 }), { a: .004 }); const o = au.bus({ v, wet: .8 }); au.hiss(.35, .6, 800, o, { q: .4, type: 'lowpass' }); if (e.h > 14) { au.tone(50, 2, .9, o, { f1: 30 }); au.duckFor(.35, 4); [53, 57, 60, 65, 69, 72, 77].forEach((m, i) => au.ring(midi(m), .2, { k: .9, at: .9 + i * .17, wet: 1.1, soft: 1 })); } return; } }
  own(e, s) { const { au } = this; switch (e.t) {
    case 'stake': { au.from(s.stake.pos, 1, () => { au.fx('thud'); }); au.from(s.of('gear')[0].pos, 1.4, () => { const b = au.bus({ v: 1, wet: .7 }); au.hiss(.16, .9, 420, b, { q: 1.4, at: .14 }); au.tone(96, .5, .8, b, { f1: 58, at: .14 }); au.hiss(1.1, .22, 260, b, { q: 7, at: .24, f1: 120, a: .05 }); }); au.duckFor(.6, 1.6); return true; }
    case 'roll': { au.from(s.weight.pos, 1.3, () => { const b = au.bus({ v: 1, wet: .3 }); au.hiss(1.05, .8, 90, b, { q: .9, a: .4, f1: 190 }); au.tone(46, 1, .4, b, { a: .4, f1: 62 }); }); return true; } case 'rock': { au.from(s.weight.pos, 1, () => { const b = au.bus({ v: .8, wet: .3 }); for (const t of [0, .32, .6]) au.hiss(.2, .4, 130, b, { q: 1.2, at: t, a: .05 }); }); return true; }
    case 'thud': { au.from(s.weight.pos, 1.3, () => { au.fx('thud'); const b = au.bus({ v: .8, wet: .4 }); au.ring(midi(45), .3, { k: .5, n: 5, wet: .6 }); au.hiss(.7, .3, 300, b, { q: 6, at: .1, f1: 200 }); }); return true; } case 'spill': { au.from(s.weight.pos, 1.2, () => { const b = au.bus({ v: .9, wet: .4 }); au.hiss(.9, .7, 170, b, { q: .9, f1: 80, a: .06 }); au.tone(58, .5, .5, b, { f1: 40, at: .5 }); }); return true; }
    case 'great': return true; } return false; }
  // the hammer's wheel ticks until its brake drops, the lift's catch clicks as it turns
  hum(dt, s) { const { au } = this; if (!s.flags.stake) { this.tick -= dt; if (this.tick < 0) { this.tick = .8; const p = s.of('gear')[0].pos; if (p.distanceTo(s.hero.pos) < 44) au.from(p, .8, () => { const b = au.bus({ v: .8, wet: .35 }); au.hiss(.05, .5, 800, b, { q: 3 }); au.tone(240, .06, .3, b, { f1: 160 }); }); } }
    const q = Math.floor(s.lift.q * 14); if (q !== this.q) { this.q = q; if (s.lift.pos.distanceTo(s.hero.pos) < 40) au.from(s.lift.pos, .7, () => { const b = au.bus({ v: .7, wet: .3 }); au.hiss(.05, .45, 1000 + rnd() * 300, b, { q: 4 }); au.hiss(.5, .10, 230, b, { q: 5, a: .1, f1: 300 }); }); } }
}
