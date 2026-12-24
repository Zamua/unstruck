// THE ORGAN's own things: chests of wind, bellows to tread, keys, horns that blow and flutes that sing, and the great pipe in its cosy
import { DuoSim, TELL, only, v, r2, clamp } from '../sim.js'; import { boxMover, Mover } from '../../phys.js'; import * as THREE from 'three'; const { min, max, hypot, abs, floor } = Math;
Object.assign(TELL, { pump: only('id', 'k'), yarn: only('n'), slip: only(), tutti: only() });
const RIDE = 12; // seconds from the bottom of the great pipe to its rim
export class Organ extends DuoSim {
  get FLAGS() { return ['bare', 'tutti', 'end']; }
  build() { const V = a => v(...a);
    // chest: v seconds of wind, cap at most. The stone on its lid stands as high as it is full
    this.chests = this.of('chest'); for (const c of this.chests) { c.v = 0; c.m = this.add(boxMover('c:' + c.id, c.s[0], .7, c.s[1], 0)); }
    this.treads = this.of('tread'); for (const b of this.treads) { b.m = this.add(boxMover('b:' + b.id, b.s, .3, b.s, 0)); b.chest = this.byId[b.c]; b.k = 0; }
    this.keys = this.of('key'); for (const q of this.keys) { this.pad(q, q.sx, q.sz, { dip: q.dip ?? .26, h: q.h ?? .5 }); q.pipes = q.o.map(id => this.byId[id]); }
    this.horns = this.of('horn'); this.flutes = this.of('flute'); this.pipes = [...this.horns, ...this.flutes];
    for (const h of this.pipes) { h.chest = this.byId[h.c]; h.tone = this.tone(h.id, h.pos.clone(), h.R); h.open = false; h.shut = 0; if (h.t === 'horn') h.draft = this.draft(h.pos, h.r, h.h, { up: 7.5 }); else h.lid = V(h.top); }
    const g = this.pipe = this.of('great')[0]; g.m = this.add(new Mover('disc', new THREE.CylinderGeometry(g.r, g.r, .5, 28).translate(0, -.25, 0))); g.wool = this.add(new Mover('cosy', new THREE.CylinderGeometry(g.ro + .42, g.ro + .42, g.cosy[1] - g.cosy[0], 30).translate(0, -(g.cosy[1] - g.cosy[0]) / 2, 0))); this.hooks = this.of('hook').sort((a, b) => a.n - b.n); this.end = this.of('seat')[0]; }
  begin(at) { for (const c of this.chests) { c.v = c.full ? c.cap : 0; c.flow = 0; } for (const b of this.treads) b.k = 0; for (const h of this.pipes) { h.open = false; h.shut = 0; if (h.draft) { h.draft.on = false; h.draft.k = 0; } } this.flags.bare = this.flags.tutti = at >= 5; this.yarn = at >= 5 ? 3 : 0; this.yarnIn = false; this.pipe.bare = this.yarn; this.ride = at >= 5 ? RIDE : 0; this.hats(0); }
  // Clap's landing on a bellows presses its wind into the chest; it comes up again when he is off it
  hit(e) { if (!this.loud) return; const b = this.treads.find(b => b.m === e.mover); if (b) { const k = clamp(1.05 + .52 * e.h, 1.4, 4.4); b.chest.v = min(b.chest.cap, b.chest.v + k * (b.k < .55 ? 1 : .35)); b.k = 1; this.emit({ t: 'pump', id: b.id, k }); } if (e.plunge && e.mover === this.pipe.m && this.flags.bare && !this.flags.tutti && this.bothIn()) { this.flags.tutti = true; this.emit({ t: 'tutti' }); } }
  heard(e) { if (e.t === 'pump') { const b = this.byId[e.id]; if (b) { b.k = 1; b.chest.v = min(b.chest.cap, b.chest.v + clamp(+e.k || 0, 0, 5)); } } if (e.t === 'yarn' && this.loud) this.yarn = max(this.yarn, clamp(+e.n || 0, 0, 3)); }
  inPipe(p) { const g = this.pipe; return hypot(p.x - g.pos.x, p.z - g.pos.z) < g.r - .1 && p.y > g.pos.y - 1 && p.y < g.pos.y + 6; }
  bothIn() { return this.mate.here && this.inPipe(this.hero.pos) && this.inPipe(this.mate.pos); }
  // Hush on the open top of a flute is its lid
  lidded(h) { const Q = this.loud ? this.mate : this.hero, p = Q.pos; return (!this.loud || this.mate.here) && Q.state === 'ground' && !Q.dead && hypot(p.x - h.lid.x, p.z - h.lid.z) < h.r && abs(p.y - h.lid.y) < .35; }
  things(dt) { const M = this.mate;
    for (const b of this.treads) { const [a, q] = this.on2(b.m); b.k += clamp((a ? 1 : q ? .15 : 0) - b.k, -dt * 2.6, dt * 9); b.m.set(b.pos.x, b.pos.y + .35 + (b.h - .35) * (1 - b.k), b.pos.z); }
    for (const h of this.pipes) h.open = h.free || false; for (const q of this.keys) if (q.down) for (const h of q.pipes) h.open = true; if (this.flags.tutti) for (const h of this.pipes) h.open = this.ride < RIDE + 6;
    for (const c of this.chests) { let n = 0; for (const h of this.pipes) if (h.open && h.chest === c) n++; if (this.flags.tutti || c.full) c.v = max(c.v, c.cap); else if (n && c.v > 0) c.v = max(0, c.v - dt * (n > 1 ? 1.4 : 1)); if (!this.loud && M.wind) { const w = M.wind[c.i], d = w - c.v; if (abs(d) > .5) c.v += clamp(d, -6 * dt, 9 * dt); } c.flow = n && c.v > 0 ? 1 : 0; }
    for (const h of this.pipes) { const on = h.open && h.chest.v > 0, was = h.tone.on; h.tone.on = on; if (h.draft) h.draft.on = on; if (h.lid) { h.shut = clamp(h.shut + (this.lidded(h) ? dt * 9 : -dt * 9), 0, 1); h.tone.R = h.shut > .5 && h.R2 ? h.R2 : h.R; } if (on !== was) for (const f of this.on) f({ t: on ? 'blow' : 'die', id: h.id, h }); }
    if (this.flags.tutti) this.ride += dt; this.hats(dt); }
  hats(dt) { for (const c of this.chests) c.m.set(c.pos.x, c.pos.y + c.h0 + (c.h1 - c.h0) * c.v / c.cap, c.pos.z); const g = this.pipe, C = g.cosy; g.bare = clamp((g.bare ?? 0) + clamp((this.flags.bare ? 3 : this.yarn) - (g.bare ?? 0), -9, dt * .45), 0, 3); { const y = C[1] + .4 - (C[1] - C[0]) * min(1, g.bare / 3) ; g.wool.on = g.bare < 2.6; g.wool.set(g.pos.x, y, g.pos.z); } const t = clamp((this.ride - 1.6) / (RIDE - 1.6), 0, 1), k = t * t * (3 - 2 * t); g.m.set(g.pos.x, g.pos.y + (g.top - g.pos.y) * k, g.pos.z); g.k = k; }
  // the loose end of the cosy: she takes it as she passes, and every bracket she reaches with it undoes another third
  quietDoes(dt) { if (this.flags.bare) { this.yarnIn = false; return; } const h = this.hero, p = h.pos, at = q => hypot(p.x - q.pos.x, p.z - q.pos.z) < q.r && abs(p.y - q.pos.y) < 1.6; if (!this.yarnIn) { if (at(this.hooks[0])) { this.yarnIn = true; this.emit({ t: 'yarn', n: this.yarn }); } return; } const q = this.hooks[this.yarn + 1]; if (q && h.state === 'ground' && at(q)) { this.yarn++; this.emit({ t: 'yarn', n: this.yarn }); if (this.yarn === 3) { this.flags.bare = true; this.yarnIn = false; } } }
  drop() { super.drop(); if (!this.loud && this.yarnIn) { this.yarnIn = false; this.emit({ t: 'slip' }); } }
  tell(s) { if (this.loud) s.w = this.chests.map(c => Math.round(c.v * 10) / 10); else { if (this.yarn) s.q = this.yarn; if (this.yarnIn) s.i = 1; } }
  mind(l) { const M = this.mate; if (this.loud) { this.yarn = max(this.yarn, l.q || 0); M.yarn = !!l.i; } else if (Array.isArray(l.w)) M.wind = l.w; }
}
export { RIDE };
