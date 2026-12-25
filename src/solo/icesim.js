// The rules of the Singing Ice. A sheet of ice sings when you land on it softly, and the note runs on through all the ice it is joined to. Land on it hard and it breaks. The cold closes every hole again.
import * as THREE from 'three'; import { Mover, Hero, K } from '../phys.js'; import { Sim } from '../sim.js'; const V3 = THREE.Vector3;
export const ICE = { hold: 4.6, run: 5.8, top: 8.6, gain: 2.3, acc: 14, dec: 3.4, carry: 40, heal: 16, bump: .7 };
// a slab with the outline poly (counterclockwise seen from above, x to the right and z towards you), top at 0
export function slab(poly, th) { const p = [], n = poly.length, T = i => [poly[i % n][0], 0, poly[i % n][1]], B = i => [poly[i % n][0] * .985, -th, poly[i % n][1] * .985]; for (let i = 0; i < n; i++) { p.push(0, 0, 0, ...T(i), ...T(i + 1), 0, -th, 0, ...B(i + 1), ...B(i), ...T(i), ...B(i), ...B(i + 1), ...T(i), ...B(i + 1), ...T(i + 1)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g; }
export const inside = (s, p, m = 0) => { const x = p.x - s.pos.x, z = p.z - s.pos.z, P = s.poly; let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; if (c || !m) return c; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const dx = P[i][0] - P[j][0], dz = P[i][1] - P[j][1], t = Math.max(0, Math.min(1, ((x - P[j][0]) * dx + (z - P[j][1]) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - P[j][0] - dx * t, z - P[j][1] - dz * t) < m) return true; } return false; };
const up = new V3(), DOWN = new V3(0, -1, 0);
// beside a thin stone the feet can catch its underside from within: that is no ground, the hands take the edge instead
export class SureHero extends Hero { ground(u, d) { const h = super.ground(u, d); if (h && this.state !== 'ground' && h.i) { const q = RING[h.i], a = this.ph.ray(up.set(this.pos.x + q[0], this.pos.y + 1, this.pos.z + q[1]), DOWN, 1.4); if (a && a.p.y > h.p.y + .12) return null; } return h; } }
const RING = [[0, 0]]; for (let i = 0; i < 8; i++) RING.push([Math.sin(i * Math.PI / 4) * .23, Math.cos(i * Math.PI / 4) * .23]);
export class IceHero extends SureHero {
  step(dt, I) { const s = this.state === 'ground' && this.gnd && this.gnd.mover && this.gnd.mover.sheet, v = Math.hypot(this.vel.x, this.vel.z), a = K.acc, d = K.dec; this.slide = !!s; if (s) { K.acc = ICE.acc; K.dec = ICE.dec; this.maxSpeed = Math.min(ICE.top, Math.max(ICE.run, v + ICE.gain * dt)); } else if (this.state === 'ground') this.maxSpeed = K.run; else if (this.state !== 'air') this.maxSpeed = K.run; super.step(dt, I); K.acc = a; K.dec = d; }
  touch(h) { const s = h.mover && h.mover.sheet; if (s) { const pl = this.plunge > .15, fall = Math.max(0, this.apex - h.p.y), imp = fall + (pl ? K.bonus : 0); if (this.hit(s, imp, h.p)) { this.pos.y = h.p.y - .04; this.vel.y = Math.min(-4, this.vel.y * .8); this.plunge = 0; this.bounce = 0; return; } } super.touch(h); }
}
export class IceSim extends Sim {
  static Hero = IceHero;
  constructor(meta, buf, save) {
    super(meta, buf, save); this.sheets = this.of('sheet'); this.pend = []; this.waters = this.of('water');
    for (const s of this.sheets) { const m = s.m = new Mover(s.id, slab(s.poly, s.th), 0); m.sheet = s; m.opaque = true; m.set(...s.p).snap(); s.on = true; s.crack = 0; s.t = 0; s.sung = -99; s.c = s.c ? new V3(...s.c) : s.pos.clone(); s.pitch = 440 * 2 ** (((s.pitch || 57) - 69) / 12); this.ph.movers.push(m); }
    for (const s of this.sheets) s.links = (s.links || []).map(id => this.byId[id]); for (const s of this.sheets) for (const q of s.links) if (!q.links.includes(s)) q.links.push(s);
    this.hero.hit = (s, imp, p) => this.hit(s, imp, p); this.toStart();
  }
  emit(e) { super.emit(e); if (e.t === 'land' && e.mover && e.mover.sheet) this.carry(e.mover.sheet, e.p); }
  // a chime under a lid of whole ice hears you, but nobody hears it
  stepWaves(dt) { for (const a of this.answers) if (a.lid) { a.off = this.byId[a.lid].on; if (a.off) for (const w of this.waves) if (!w.seen.has(a.id) && w.id !== a.lid) { const d = a.pos.distanceTo(w.pos); if (d <= w.R && w.t * 26 >= d) { w.seen.add(a.id); this.emit({ t: 'muffled', id: a.id, bell: a }); } } } super.stepWaves(dt); }
  // true if it gives way
  hit(s, imp, p) { if (imp < ICE.hold) return false; const n = s.kind === 'thin' ? 1 : 2, lid = s.kind === 'lid'; s.crack = imp >= (s.need ?? 9) ? n : lid ? Math.min(1.8, s.crack + .6) : s.crack + 1; s.ct = 0; s.at = p.clone(); if (s.crack < n) { this.emit({ t: 'crack', id: s.id, s, p: p.clone(), h: imp }); return false; } this.break(s, p, imp); return true; }
  break(s, p, imp = 6) { s.on = s.m.on = false; s.t = 0; s.crack = 0; const near = [s, ...s.links]; this.waves = this.waves.filter(w => !near.some(q => q.id === w.id)); this.pend = this.pend.filter(q => !near.includes(q.s)); /* a crack chokes the ice next to it as well */ this.addWave(p.clone(), 7, 2.2, 'bk' + s.id, ++this.chain); if (s.kind === 'lid') this.deep = 1; this.emit({ t: 'break', id: s.id, s, p: p.clone(), h: imp }); }
  // the note runs from sheet to sheet, as far as the ice is whole
  carry(s, p) { const seen = new Map([[s, 0]]), L = [[s, 0, null]]; const chain = ++this.chain; for (let i = 0; i < L.length; i++) { const [q, d] = L[i]; for (const r of q.links) if (r.on && !seen.has(r)) { const e = d + (i ? q.pos : p).distanceTo(r.pos); seen.set(r, e); L.push([r, e, q]); } } this.pend = this.pend.filter(q => !seen.has(q.s)); for (const [q, d, from] of L) this.pend.push({ s: q, at: this.t + d / ICE.carry, chain, from, p: from ? null : p.clone() }); this.stepPend(); }
  stepPend() { if (!this.pend.length) return; const go = this.pend.filter(q => q.at <= this.t && q.s.on); this.pend = this.pend.filter(q => q.at > this.t); for (const q of go) { const s = q.s; s.sung = this.t; s.from = q.p || s.links.length && q.from && q.from.pos.clone().sub(s.pos).multiplyScalar(.5).add(s.pos) || s.pos; this.addWave(s.c, s.R, s.T, s.id, q.chain); this.emit({ t: 'sing', id: s.id, s, first: !q.from }); } }
  step(dt, I) { this.stepPend(); const p = this.hero.pos; for (const s of this.sheets) { s.t += dt; if (!s.on) { const T = s.heal ?? ICE.heal; s.grow = Math.min(1, s.t / T); if (s.t >= T) { const y = s.pos.y; if (p.y < y + .1 && p.y > y - 3 && inside(s, p, .5)) s.t = T - .3; else { s.on = s.m.on = true; s.grow = 1; this.emit({ t: 'freeze', id: s.id, s }); } } } else if (s.crack) { s.ct += dt; if (s.ct > 26) { s.crack = 0; this.emit({ t: 'freeze', id: s.id, s, soft: 1 }); } } } super.step(dt, I); if (this.hero.state === 'ground' && this.hero.gnd?.mover?.sheet) this.wet = 0; }
  toStart() { super.toStart(); this.deep = 0; if (this.sheets) { this.pend.length = 0; for (const s of this.sheets) { s.on = s.m.on = true; s.crack = 0; s.grow = 1; s.t = 99; } } }
  killY() { const p = this.hero.pos; if (!this.deep && p.z > 296) return 6; for (const w of this.waters || []) if (p.x > w.min[0] && p.x < w.max[0] && p.z > w.min[2] && p.z < w.max[2] && p.y > w.min[1] && p.y < w.max[1]) return w.kill; return super.killY(); }
}
export default IceSim;
