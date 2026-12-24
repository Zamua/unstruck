// Rules of the world: bells, sound, answers, drums, checkpoints. Pure logic with events for the renderer and the audio.
import * as THREE from 'three'; import { Phys, Hero, K, boxMover } from './phys.js'; import { NW } from './gl.js'; const V3 = THREE.Vector3;
export const reach = h => 4 + 2.6 * h, lasts = R => 4 + .35 * R, SPEED = 26;
// A place with other rules extends this; `static Hero` is the hero's own class when it moves differently there
export class Sim {
  constructor(meta, buf, save = {}) {
    this.meta = meta; this.ph = new Phys(meta, buf); this.ev = []; this.on = []; this.t = 0; this.waves = []; this.ents = meta.ents.map(e => ({ ...e, pos: new V3(...e.p) })); this.byId = Object.fromEntries(this.ents.filter(e => e.id).map(e => [e.id, e])); this.of = t => this.ents.filter(e => e.t === t); this.bells = this.of('bell'); this.answers = this.of('answer'); this.checks = this.of('check'); this.hands = this.of('hand'); this.chain = 0; this.deaths = save.deaths || 0; this.play = save.play || 0; this.rung = save.rung || 0; this.fallen = save.fallen || 0; this.got = new Set(save.got || []); this.done = new Set(save.done || []); this.check = this.byId[save.check] || null; this.dead = 0; this.state = {}; this.ropes = this.of('rope'); this.swings = this.of('swing');
    this.ph.sound = (p, m) => { if (this.sing && p.y > 150.6 || this.all) return true; for (const w of this.waves) if (w.r > 0 && w.pos.distanceTo(p) <= w.r + m) return true; return false; };
    this.hero = new (this.constructor.Hero || Hero)(this.ph, e => this.emit(e)); this.hero.drumOf = id => this.byId[id]; const sp = this.of('spawn')[0]; this.spawn = { pos: new V3(...sp.p), yaw: sp.yaw };
    for (const r of this.ropes) this.initRope(r); this.sing = this.done.has('m5'); for (const s of this.swings) { s.m = boxMover(s.id, s.sx, .6, s.sz, 0); s.ph0 = s.ph0 || 0; this.ph.movers.push(s.m); this.swingAt(s, 0); s.m.snap(); }
    this.toStart();
  }
  emit(e) { this.ev.push(e); if (this.ev.length > 400) this.ev.splice(0, 200); if (e.t === 'land') this.fallen += e.fall; if (e.t === 'ring') this.rung++; if (e.t === 'strike') this.strike(e.id, e.h, e.plunge); if (e.t === 'drum') { const d = this.byId[e.id]; d.hit = 1; d.hv = e.h; } if (e.t === 'land' && e.mover && e.mover.rope) this.panHit(e.mover, e.h); for (const f of this.on) f(e); }
  toStart() { const c = this.check, q = c ? { pos: c.pos, yaw: c.yaw } : this.spawn; this.hero.put(q.pos.x, q.pos.y + .05, q.pos.z, q.yaw); this.waves.length = 0; this.foot = q.pos.y; }
  // Below this you have fallen. It goes down with you when you climb down, so nothing you can stand on is ever under it
  killY() { const c = this.check, y = c ? c.pos.y : 0, line = c ? (c.kill ?? y - 24) : -8; return Math.min(line, line + this.foot - y); }
  // --- sound
  strike(id, h, plunge) { const b = this.byId[id], R = Math.min(b.max ?? 75, reach(h) * (b.k ?? 1)); b.hit = 1; b.hv = h; const ok = b.master && h >= b.need && !this.done.has(id); this.addWave(b.pos.clone().add(new V3(0, .3, 0)), R, b.T ?? lasts(R), id, ++this.chain); this.emit({ t: 'ring', id, h, R, bell: b, plunge }); if (b.master) this.emit({ t: ok ? 'master' : 'masterWeak', id, h, bell: b }); }
  addWave(pos, R, T, id, chain) { let w = this.waves.find(w => w.id === id), r0 = 0; if (w) { r0 = Math.min(w.r, R); this.waves.splice(this.waves.indexOf(w), 1); } if (this.waves.length >= NW) this.waves.shift(); w = { id, pos, R, T, t: r0 / SPEED, r: r0, f: r0, f0: r0, chain, seen: new Set([id]) }; this.waves.push(w); return w; }
  stepWaves(dt) { for (const w of this.waves) { const f0 = w.f; w.t += dt; w.f = w.t * SPEED; const hold = w.T * .5; w.r = w.t < hold ? Math.min(w.R, w.f) : Math.max(0, w.R * (1 - (w.t - hold) / (w.T - hold)));
      if (f0 <= w.R) for (const a of this.answers) { if (w.seen.has(a.id) || a.off) continue; const d = a.pos.distanceTo(w.pos); if (d <= w.R + .3 && d >= f0 - .01 && d <= w.f) { w.seen.add(a.id); a.hit = 1; a.hv = 5; const n = this.addWave(a.pos.clone(), a.R, a.T ?? 6 + .4 * a.R, a.id, w.chain); for (const s of w.seen) n.seen.add(s); this.emit({ t: 'answer', id: a.id, bell: a, R: a.R }); } } }
    this.waves = this.waves.filter(w => w.t < w.T); }
  // --- rope with a pan at one end and bells that rise and sink
  initRope(r) { r.s = r.start ?? 0; r.goal = r.s; r.pans.forEach((p, i) => { p.m = boxMover(r.id + i, p.sx ?? 2.6, .5, p.sz ?? 2.6, 0); p.m.rope = r; p.m.pan = p; p.pos = new V3(...p.p); this.ph.movers.push(p.m); }); this.ropeAt(r); r.pans.forEach(p => p.m.snap()); }
  ropeAt(r) { for (const p of r.pans) { const s = p.inv ? 1 - r.s : r.s; p.m.set(p.pos.x, p.pos.y - s * p.d, p.pos.z); } for (const q of r.bells || []) { const a = this.byId[q.id]; a.p0 ??= a.pos.clone(); const s = q.inv ? 1 - r.s : r.s; a.pos.y = a.p0.y + s * q.d; a.off = q.need ? s < .9 : false; } }
  panHit(m, h) { const r = m.rope, g = m.pan.inv ? 0 : 1; if (h < 4.2) { this.emit({ t: 'panSoft' }); r.nudge = 1; return; } if (r.goal !== g) { r.goal = g; this.emit({ t: 'pan', id: r.id, p: m.pos }); } }
  swingAt(s, t) { const a = Math.sin(t * s.w + s.ph0) * s.a, dx = Math.sin(a) * s.L, dy = s.L - Math.cos(a) * s.L, cy = Math.cos(s.yaw), sy = Math.sin(s.yaw); s.ang = a; s.m.set(s.pos.x + sy * dx, s.pos.y + dy, s.pos.z + cy * dx); }
  step(dt, I) {
    this.t += dt; this.play += dt; this.stepWaves(dt); for (const r of this.ropes) if (r.s !== r.goal) { r.s += Math.sign(r.goal - r.s) * Math.min(Math.abs(r.goal - r.s), dt / (r.dur ?? 1.1)); this.ropeAt(r); } for (const s of this.swings) this.swingAt(s, this.t);
    for (const m of this.ph.movers) { m.vel.copy(m.pos).sub(m.prev).divideScalar(dt); m.prev.copy(m.pos); }
    if (this.dead > 0) { this.dead -= dt; if (this.dead <= .45 && !this.back) { this.back = true; this.toStart(); this.emit({ t: 'respawn' }); } if (this.dead <= 0) { this.dead = 0; } if (!this.back) { this.hero.pos.y += this.hero.vel.y * dt; } return; }
    this.hero.step(dt, I); const p = this.hero.pos; if (this.hero.state === 'ground') this.foot = p.y;
    if (!this.hero.lock && !this.noKill && p.y < this.killY()) { this.dead = 1.0; this.back = false; this.deaths++; this.hero.vel.set(0, Math.max(-20, this.hero.vel.y), 0); this.emit({ t: 'fall' }); return; }
    if (this.hero.state === 'ground') for (const c of this.checks) if (c !== this.check && c.pos.distanceTo(p) < 2.3) { const fresh = !this.done.has(c.id); this.check = c; this.done.add(c.id); this.emit({ t: 'check', id: c.id, fresh, c }); }
    for (const h of this.hands) if (!this.got.has(h.id) && Math.abs(h.pos.y - p.y - .8) < 1.5 && Math.hypot(h.pos.x - p.x, h.pos.z - p.z) < 1.1) { this.got.add(h.id); this.emit({ t: 'hand', id: h.id, h }); }
  }
  save() { return { check: this.check?.id, got: [...this.got], done: [...this.done], deaths: this.deaths, rung: this.rung, fallen: Math.round(this.fallen), play: Math.round(this.play) }; }
}
