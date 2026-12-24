// What the two of them sound like, in every place: the friend is heard from where they stand, bronze rings, wool only sighs
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = Math.random, midi = m => 440 * 2 ** ((m - 69) / 12);
export class DuoSound {
  constructor(g) { this.g = g; this.au = g.au; this.init(); }
  // what a place fills in: the pitch of each bell, what its own bells and things sound like (true: that was all of it), and what it hums by itself
  init() { } PITCH = {}; bell(e, b, w, d, k) { } own(e, s) { return false; } hum(dt, s) { }
  // one of the two moves
  event(e) { const { au, g } = this, s = g.sim; if (!au.ready) { au.g = g; return; } au.g = g; const m = e.mate, who = m ? s.mate : s.hero, wool = who.quiet;
    if (e.t === 'ring') return this.ring(e); if (['check', 'respawn'].includes(e.t) && m) return; if (['check', 'respawn', 'fall'].includes(e.t) && !m) return au.event(e, g);
    const f = () => { if (this.thing(e, s)) return; wool ? this.wool(e) : au.event(e, g); }; m ? au.from(who.pos, wool ? .6 : .5, f) : f(); }
  // bells of any size: near ones fill the air, far ones are only a shimmer
  ring(e) { const { au, g } = this, b = e.bell, w = au.where(b.pos), d = b.pos.distanceTo(g.sim.hero.pos), k = clamp(e.h / 9, .2, 1.3), near = d < e.R ? 1 : Math.max(0, 1 - (d - e.R) / 26); if (this.bell(e, b, w, d, k, near)) return;
    const f = midi(this.PITCH[e.id] || 62), v = b.t === 'restless' ? .34 * near : (.34 + .6 * k) * Math.max(.10, near); if (v < .02) return; au.ring(f, v, { k: e.id[0] === 'n' ? .75 : .6 + .8 * k, br: .4 + k * .8, wet: .5 + .5 * k, pan: w.pan }); if (b.t === 'bell' && e.h > 6) { au.tone(f * .5, 1.6, .4 * k, au.bus({ v: .6 }), { a: .004 }); au.duckFor(.75, 1.4); } }
  // the quiet one: cloth, breath, and nothing else
  wool(e) { const { au } = this; if (e.t === 'jump') { const b = au.bus({ v: 1.1 }); au.hiss(.2, .13, 500, b, { f1: 1200, a: .05, q: .6 }); } if (e.t === 'land') { const k = clamp(e.h / 9, .1, 1), b = au.bus({ v: .5 + .3 * k }); au.hiss(.12 + .1 * k, .30, 320, b, { q: .4, type: 'lowpass', a: .012 }); au.tone(88, .1, .16, b, { f1: 58, a: .01 }); } if (e.t === 'grab' || e.t === 'climb' || e.t === 'vault') { const b = au.bus({ v: .5 }); au.hiss(.2, .16, 480, b, { f1: 900, a: .05, q: .6 }); }
    if (e.t === 'sail') { const b = au.bus({ v: 1.25, wet: .15 }); au.hiss(.09, .5, 900, b, { q: .6, a: .004 }); au.hiss(.5, .22, 420, b, { q: .7, a: .06, f1: 800, at: .03 }); au.tone(96, .16, .28, b, { f1: 70, at: .02, a: .008 }); } if (e.t === 'furl') { const b = au.bus({ v: .9 }); au.hiss(.24, .28, 1300, b, { f1: 380, q: .7, a: .02 }); } if (e.t === 'fall') { const b = au.bus({ v: .5, wet: .5 }); au.hiss(1, .2, 1000, b, { f1: 240, a: .1, q: .6 }); } }
  // things the two of them work
  thing(e, s) { const { au } = this; if (this.own(e, s)) return true; switch (e.t) {
    case 'knock': return true; // heard when the hand meets the head
    case 'hush': { const b = au.bus({ v: .8 }); au.hiss(.16, .5, 300, b, { q: .5, type: 'lowpass', a: .008 }); au.tone(midi(57), .22, .12, b, { f1: midi(56), a: .004 }); return true; }
    case 'take': { const b = au.bus({ v: .9, wet: .2 }); au.hiss(.12, .24, 1100, b, { q: 1.5 }); au.ring(midi(89), .05, { k: .12, n: 3, soft: 1 }); return true; } case 'hangup': { const b = au.bus({ v: 1, wet: .3 }); au.hiss(.1, .3, 700, b, { q: 1.2 }); au.tone(210, .1, .3, b, { f1: 120 }); au.ring(midi(77), .08, { k: .25, n: 5, soft: 1, wet: .7, at: .06 }); return true; }
    case 'tie': { const b = au.bus({ v: 1.1, wet: .15 }); au.hiss(.34, .26, 500, b, { q: .7, f1: 1100, a: .1 }); au.hiss(.12, .5, 800, b, { q: 1, at: .36 }); au.tone(130, .16, .4, b, { f1: 84, at: .38 }); return true; } case 'untie': { const b = au.bus({ v: 1 }); au.hiss(.3, .28, 1200, b, { q: .8, f1: 420, a: .02 }); return true; }
    case 'cloth': { const k = clamp((e.h || e.fall || 2) / 9, .25, 1.2), b = au.bus({ v: .8 + .4 * k }); au.tone(118, .34, .6, b, { f1: 60, ft: .16, a: .01 }); au.hiss(.22, .3 * k, 420, b, { q: .5, type: 'lowpass', a: .015 }); if (e.h) for (let i = 0; i < 5; i++) au.hiss(.07, .14, 380 + i * 60, b, { q: 9, at: .03 + i * .05 }); return true; }
    case 'fling': { const k = clamp(e.h / 10, .3, 1.3), b = au.bus({ v: 1, wet: .3 }); au.tone(96, .42, .5, b, { f1: 260 + 90 * k, a: .008, type: 'triangle' }); au.hiss(.6, .3 * k, 500, b, { f1: 2300, a: .1, q: .8 }); [65, 69, 72].forEach((m, i) => au.ring(midi(m + 12), .09, { k: .3, n: 4, soft: 1, wet: .7, at: .08 + i * .06 })); return true; }
    case 'five': { const b = au.bus({ v: 1.2, wet: .4 }); au.hiss(.05, .7, 1500, b, { q: .5 }); au.tone(190, .09, .5, b, { f1: 110 }); [77, 81, 84, 89].forEach((m, i) => au.ring(midi(m), .2, { k: .35, n: 5, soft: 1, wet: .9, at: .03 + i * .05 })); return true; } case 'joined': { [65, 69, 72, 77].forEach((m, i) => au.ring(midi(m), .16, { k: .45, n: 5, soft: 1, wet: 1, at: i * .09 })); return true; } case 'great': case 'end': return true; } return false; }
  // a plate that goes down, and one that comes up again
  plate(e) { const { au } = this, q = e.q; if (e.t === 'lift') return au.from(q.pos, .6, () => { const b = au.bus({ v: .6, wet: .2 }); au.hiss(.05, .3, 700, b, { q: 1.4 }); au.tone(120, .08, .25, b, { f1: 160 }); }); au.from(q.pos, 1, () => { const b = au.bus({ v: 1.8, wet: .25 }); au.hiss(.05, .6, q.red ? 420 : 900, b, { q: 1.2 }); au.tone(q.red ? 88 : 150, .16, .5, b, { f1: q.red ? 56 : 100 }); }); }
  // a hand on a head: bronze clonks, wool goes puff
  knock(mate) { const { au, g } = this, w = mate ? g.sim.mate : g.sim.hero; if (!au.ready) return; const f = () => { if (!w.quiet) return au.ring(784, .95, { k: .16, br: .9, wet: .35 }); const b = au.bus({ v: 1.5, wet: .2 }); au.hiss(.09, .5, 420, b, { q: .6, type: 'lowpass', a: .006 }); au.tone(196, .13, .34, b, { f1: 150, a: .006 }); }; au.g = g; mate ? au.from(w.pos, 1.1, f) : f(); }
  step(mate, k) { const { au, g } = this, w = mate ? g.sim.mate : g.sim.hero; if (!au.ready) return; au.g = g; const f = () => { if (!w.quiet) return au.fx('step', { k, kind: w.gnd?.kind, tag: g.sim.ph.tags[w.gnd?.tag] }); const b = au.bus({ v: .14 + .22 * k }); au.hiss(.07, .4, 300 + rnd() * 120, b, { q: .5, type: 'lowpass', a: .01 }); au.tone(92 + rnd() * 12, .05, .16, b, { f1: 60, a: .006 }); }; mate ? au.from(w.pos, .55, f) : f(); }
  // machines that run by themselves
  update(dt) { const { au, g } = this, s = g.sim; if (!au.ready || g.paused) return; this.hum(dt, s); }
}
