// THE ORGAN's own things: chests of wind, bellows to tread, keys, horns that blow and flutes that sing, and the great pipe in its cosy
import { DuoSim, TELL, LAG, only, v, r2, clamp } from '../sim.js'; import { boxMover, Mover } from '../../phys.js'; import * as THREE from 'three'; const { min, max, hypot, abs, floor } = Math;
Object.assign(TELL, { pump: only('id', 'k', 'at'), yarn: only('n'), slip: only(), tutti: only() });
const RIDE = 12; // seconds from the bottom of the great pipe to its rim
const PRESS = 24, RISE = 9, FILL = 7, STROKE = .2, LIFT = 2.4; // how quickly a bellows goes down and comes up again and a lid follows its wind; how long one landing presses; the fastest a lid moves, in m/s: whoever jumps off it takes its speed along
// q[k] moves to `to` like something with weight: it starts and stops gently and never goes past it
const ease = (q, k, vk, to, w, dt, most = 99) => { const n = Math.ceil(dt * 120) || 1, h = dt / n; for (let i = 0; i < n; i++) { q[vk] += ((to - q[k]) * w * w - 2 * w * q[vk]) * h; q[vk] = clamp(q[vk], -most, most); q[k] += q[vk] * h; } };
export class Organ extends DuoSim {
  get FLAGS() { return ['bare', 'tutti', 'end']; }
  build() { const V = a => v(...a);
    // chest: v seconds of wind, cap at most. The stone on its lid stands as high as it is full
    this.chests = this.of('chest'); for (const c of this.chests) { c.v = 0; c.m = this.add(boxMover('c:' + c.id, c.s[0], c.h1, c.s[1], 0)); c.m.opaque = true; } // the folds under the lid are as solid as the lid
    this.treads = this.of('tread'); for (const b of this.treads) { b.m = this.add(boxMover('b:' + b.id, b.s, b.h, b.s, 0)); b.chest = this.byId[b.c]; b.k = 0; }
    this.keys = this.of('key'); for (const q of this.keys) { this.pad(q, q.sx, q.sz, { dip: q.dip ?? .26, h: q.h ?? .5 }); q.pipes = q.o.map(id => this.byId[id]); }
    this.horns = this.of('horn'); this.flutes = this.of('flute'); this.pipes = [...this.horns, ...this.flutes];
    for (const h of this.pipes) { h.chest = this.byId[h.c]; h.tone = this.tone(h.id, h.pos.clone(), h.R); h.open = false; h.shut = 0; if (h.t === 'horn') h.draft = this.draft(h.pos, h.r, h.h, { up: 7.5 }); else h.lid = V(h.top); }
    const g = this.pipe = this.of('great')[0]; g.m = this.add(new Mover('disc', new THREE.CylinderGeometry(g.r, g.r, .5, 28).translate(0, -.25, 0))); g.wool = this.add(new Mover('cosy', new THREE.CylinderGeometry(g.ro + .42, g.ro + .42, g.cosy[1] - g.cosy[0], 30).translate(0, -(g.cosy[1] - g.cosy[0]) / 2, 0))); this.hooks = this.of('hook').sort((a, b) => a.n - b.n); this.end = this.of('seat')[0]; }
  begin(at) { this.told2 = []; for (const c of this.chests) { c.v = c.lid = c.full ? c.cap : 0; c.lv = 0; c.flow = 0; } for (const b of this.treads) b.k = b.kv = b.push = 0; for (const h of this.pipes) { h.open = false; h.shut = 0; if (h.draft) { h.draft.on = false; h.draft.k = 0; } } this.flags.bare = this.flags.tutti = at >= 5; this.yarn = at >= 5 ? 3 : 0; this.yarnIn = false; this.pipe.bare = this.yarn; this.ride = at >= 5 ? RIDE : 0; this.hats(0); }
  // Clap's landing on a bellows presses its wind into the chest; it comes up again when he is off it
  hit(e) { if (!this.loud) return; const b = this.treads.find(b => b.m === e.mover); if (b) { const k = clamp(1.05 + .52 * e.h, 1.4, 4.4); b.chest.v = min(b.chest.cap, b.chest.v + k * (b.k < .55 ? 1 : .35)); this.press(b); this.emit({ t: 'pump', id: b.id, k, at: this.t }); } if (e.plunge && e.mover === this.pipe.m && this.flags.bare && !this.flags.tutti && this.bothIn()) { this.flags.tutti = true; this.emit({ t: 'tutti' }); } }
  press(b) { b.push = STROKE; b.kv = max(b.kv, 9); }
  // the friend is shown a moment behind: their bellows goes down when they are seen to land on it, not when the news arrives
  told(e) { if (e.t === 'pump' && !e.due) { this.told2.push({ ...e, due: min(this.t + .5, (+e.at || this.t) + (this.mate.off || 0) + LAG) }); return; } super.told(e); }
  // the wind as it was at the moment the friend is shown at
  windThen(i) { const B = this.mate.buf; if (!this.mate.here || !B.length) return; const T = this.t - this.mate.off - LAG; let n = B.length - 1; while (n > 0 && B[n - 1].at > T) n--; const b = B[n], a = B[max(0, n - 1)], x = a.w?.[i], y = b.w?.[i]; return typeof y !== 'number' ? undefined : typeof x !== 'number' || b.at <= a.at ? y : x + (y - x) * clamp((T - a.at) / (b.at - a.at), 0, 1); }
  heard(e) { if (e.t === 'yarn' && this.loud) this.yarn = max(this.yarn, clamp(+e.n || 0, 0, 3)); }
  inPipe(p) { const g = this.pipe; return hypot(p.x - g.pos.x, p.z - g.pos.z) < g.r - .1 && p.y > g.pos.y - 1 && p.y < g.pos.y + 6; }
  bothIn() { return this.mate.here && this.inPipe(this.hero.pos) && this.inPipe(this.mate.pos); }
  // Hush on the open top of a flute is its lid
  lidded(h) { const Q = this.loud ? this.mate : this.hero, p = Q.pos; return (!this.loud || this.mate.here) && Q.state === 'ground' && !Q.dead && hypot(p.x - h.lid.x, p.z - h.lid.z) < h.r && abs(p.y - h.lid.y) < .35; }
  things(dt) {
    if (this.told2.length) { const L = this.told2.filter(e => e.due <= this.t); if (L.length) { this.told2 = this.told2.filter(e => e.due > this.t); for (const e of L) { const b = this.byId[e.id]; if (b?.t === 'tread') { this.press(b); super.told(e); } } } }
    for (const b of this.treads) { const [a, q] = this.on2(b.m); b.push = max(0, b.push - dt); const down = a || b.push > 0; ease(b, 'k', 'kv', down ? 1 : q ? .15 : 0, down ? PRESS : RISE, dt); b.m.set(b.pos.x, b.pos.y + .35 + (b.h - .35) * (1 - b.k), b.pos.z); }
    for (const h of this.pipes) h.open = h.free || false; for (const q of this.keys) if (q.down) for (const h of q.pipes) h.open = true; if (this.flags.tutti) for (const h of this.pipes) h.open = this.ride < RIDE + 6;
    for (const c of this.chests) { let n = 0; for (const h of this.pipes) if (h.open && h.chest === c) n++; if (this.flags.tutti || c.full) c.v = max(c.v, c.cap); else if (n && c.v > 0) c.v = max(0, c.v - dt * (n > 1 ? 1.4 : 1)); if (!this.loud && !this.flags.tutti && !c.full) c.v = clamp(this.windThen(c.i) ?? c.v, 0, c.cap); c.flow = n && c.v > 0 ? 1 : 0; }
    for (const h of this.pipes) { const on = h.open && h.chest.v > 0, was = h.tone.on; h.tone.on = on; if (h.draft) h.draft.on = on; if (h.lid) { h.shut = clamp(h.shut + (this.lidded(h) ? dt * 9 : -dt * 9), 0, 1); h.tone.R = h.shut > .5 && h.R2 ? h.R2 : h.R; } if (on !== was) for (const f of this.on) f({ t: on ? 'blow' : 'die', id: h.id, h }); }
    if (this.flags.tutti) this.ride += dt; this.hats(dt); }
  hats(dt) { for (const c of this.chests) { if (dt) ease(c, 'lid', 'lv', c.v, FILL, dt, LIFT * c.cap / (c.h1 - c.h0)); c.m.set(c.pos.x, c.pos.y + c.h0 + (c.h1 - c.h0) * c.lid / c.cap, c.pos.z); } const g = this.pipe, C = g.cosy; g.bare = clamp((g.bare ?? 0) + clamp((this.flags.bare ? 3 : this.yarn) - (g.bare ?? 0), -9, dt * .45), 0, 3); { const y = C[1] + .4 - (C[1] - C[0]) * min(1, g.bare / 3) ; g.wool.on = g.bare < 2.6; g.wool.set(g.pos.x, y, g.pos.z); } const t = clamp((this.ride - 1.6) / (RIDE - 1.6), 0, 1), k = t * t * (3 - 2 * t); g.m.set(g.pos.x, g.pos.y + (g.top - g.pos.y) * k, g.pos.z); g.k = k; }
  // the loose end of the cosy: she takes it as she passes, and every bracket she reaches with it undoes another third
  quietDoes(dt) { if (this.flags.bare) { this.yarnIn = false; return; } const h = this.hero, p = h.pos, at = q => hypot(p.x - q.pos.x, p.z - q.pos.z) < q.r && abs(p.y - q.pos.y) < 1.6; if (!this.yarnIn) { if (at(this.hooks[0])) { this.yarnIn = true; this.emit({ t: 'yarn', n: this.yarn }); } return; } const q = this.hooks[this.yarn + 1]; if (q && h.state === 'ground' && at(q)) { this.yarn++; this.emit({ t: 'yarn', n: this.yarn }); if (this.yarn === 3) { this.flags.bare = true; this.yarnIn = false; } } }
  drop() { super.drop(); if (!this.loud && this.yarnIn) { this.yarnIn = false; this.emit({ t: 'slip' }); } }
  tell(s) { if (this.loud) s.w = this.chests.map(c => r2(c.v)); else { if (this.yarn) s.q = this.yarn; if (this.yarnIn) s.i = 1; } }
  mind(l) { const M = this.mate; if (this.loud) { this.yarn = max(this.yarn, l.q || 0); M.yarn = !!l.i; } }
}
export { RIDE };
