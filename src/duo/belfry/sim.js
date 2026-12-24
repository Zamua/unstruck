// THE BELFRY's own things: a bell that never rests, the stake that stops its hammer, the lift and its ball, the great bell
import * as THREE from 'three'; import { DuoSim, TELL, only, v, r2, clamp, HEAD } from '../sim.js'; import { boxMover, Mover } from '../../phys.js'; const { min, max, hypot, abs } = Math;
const RAIL = { x: 4.75, z: 2.25 }; // from the ball's cradle to the end of its rails
Object.assign(TELL, { stake: only(), roll: only(), rock: only(), push: only(), thud: only(), spill: only(), great: only() });
export class Belfry extends DuoSim {
  get FLAGS() { return ['stake', 'great', 'end']; }
  build() { const one = t => this.of(t)[0], add = m => this.add(m); this.restless = one('restless'); this.stake = one('stake'); this.lift = one('lift'); this.weight = one('weight'); this.great = one('great'); this.end = one('seat');
    { const b = this.restless, g = new THREE.CylinderGeometry(b.r * .55, b.r * .98, b.r * 1.7, 14).translate(0, -b.r * .85, 0); b.m = add(new Mover('r1', g)).set(b.pos.x, b.pos.y - .15, b.pos.z); b.m.snap(); }
    { const s = this.stake; s.m = add(new Mover('k1', new THREE.CylinderGeometry(.62, .62, 1.6, 14).translate(0, -.8, 0))); }
    { const l = this.lift; l.pans = [0, 1].map(i => { const m = add(boxMover('l1:' + i, l.s, .5, l.s, 0)); m.pan = i; return m; }); const w = this.weight; w.m = add(new Mover('w1', new THREE.IcosahedronGeometry(w.r, 3))); } }
  begin(at) { this.flags.stake = at >= 2; this.rise = this.flags.stake ? 0 : 1; this.hugging = null; Object.assign(this.lift, { q: 0, goal: 0, ball: -1, roll: 0, idle: 0, speed: 0, T: 0, ready: true }); this.liftAt(); this.great.t0 = 0; this.restless.t0 = -9; this.stakeAt(); }
  passed(i) { if (i >= 2) this.flags.stake = true; }
  hit(e) { if (this.loud && e.plunge && !this.flags.stake && e.mover === this.stake.m) { this.flags.stake = true; this.emit({ t: 'stake' }); } }
  heard(e) { if (e.t === 'push' && !this.loud) this.push(); }
  drop() { super.drop(); if (!this.loud) this.hugging = null; }
  moved(dt) { this.aside(dt); }
  // whoever is in the way of the rolling ball is pushed out of its lane, to the side they are on
  aside(dt) { const l = this.lift, w = this.weight, h = this.hero, p = h.pos; if (!l.roll || h.lock || p.y > w.pos.y + w.r || p.y + HEAD < w.pos.y - w.r) return; const x = p.x - w.pos.x, z = p.z - w.pos.z, R = w.r + .36; if (hypot(x, z) > R) return; const s = l.to ? 1 : -1, L = hypot(RAIL.x, RAIL.z), dx = -RAIL.x / L, dz = s * RAIL.z / L; let nx = -dz, nz = dx, a = x * dx + z * dz, b = x * nx + z * nz; if (b < 0) { nx = -nx; nz = -nz; b = -b; } const k = min(Math.sqrt(max(0, R * R - a * a)) - b, 9 * dt); if (k <= 0) return; p.x += nx * k; p.z += nz * k; const out = h.vel.x * nx + h.vel.z * nz; if (out < 3) { h.vel.x += nx * (3 - out); h.vel.z += nz * (3 - out); } }
  loudDoes(dt) { const h = this.hero, p = h.pos;
    if (this.atBall() && !(this.weight.rock > this.t)) { this.weight.rock = this.t + 1; this.emit({ t: 'push' }); }
    const g = this.great, y = p.y + HEAD; if (h.vel.y > 2 && y > g.pos.y - .15 && y < g.pos.y + 1.6 && abs(hypot(p.x - g.pos.x, p.z - g.pos.z) - g.r * .97) < 1.0) { h.vel.y = -1.5; h.bounce = 0; const first = !this.flags.great; this.flags.great = true; this.great.t0 = this.t; this.ring(g, g.R, 10.5, { h: 16 }); if (first) this.emit({ t: 'great' }); }
    else if (this.flags.great && this.t - g.t0 > 8.8) { g.t0 = this.t; this.ring(g, g.R, 10.5, { h: 11 }); } }
  quietDoes(dt) { const h = this.hero, p = h.pos, r = this.restless; const hug = !this.flags.stake && hypot(p.x - r.pos.x, p.z - r.pos.z) < r.r + .72 && p.y > r.pos.y - 2.9 && p.y < r.pos.y ? r.id : null; if (hug !== this.hugging) { this.hugging = hug; if (hug) { this.emit({ t: 'hush', id: hug }); r.t0 = this.t; } }
    if (!hug && !this.flags.stake && this.t - r.t0 > 3.2) { r.t0 = this.t; this.ring(r, r.R, 8, { h: 4 }); }
    if (this.atBall()) this.push(); }
  // the ball at the top of the lift goes at the first touch, onto the pan that hangs higher, however far down that is
  atBall() { const w = this.weight, l = this.lift, p = this.hero.pos; return l.ball < 0 && !l.roll && l.ready !== false && hypot(p.x - w.pos.x, p.z - w.pos.z) < w.r + .62 && p.y < w.pos.y + w.r + .3 && p.y > w.pos.y - 2.6; }
  push() { const w = this.weight, l = this.lift, up = l.q >= 0 ? 1 : 0; if (l.ball >= 0 || l.roll || l.ready === false) return; if (this.mate.on !== 'l1:' + up && this.hero.gnd?.mover !== l.pans[up]) { l.roll = 1e-4; l.to = up; l.T = 0; this.emit({ t: 'roll' }); } else if (!(w.rock > this.t)) { w.rock = this.t + 1.2; this.emit({ t: 'rock' }); } }
  things(dt) { const hug = this.loud ? this.mate.hug : this.hugging; if (hug) this.hushWave(hug); this.restless.hugged = !!hug;
    const want = this.flags.stake ? 0 : 1; if (this.rise !== want) this.rise = max(0, this.rise - dt * 7); this.stakeAt(); this.loud ? this.liftFollow(dt) : this.liftStep(dt); this.liftAt(); }
  stakeAt() { const s = this.stake; s.m.set(s.pos.x, s.pos.y + .22 + this.rise * (s.h - .22), s.pos.z); }
  // two pans on one rope. q: how far pan 1 is up (+1 = all the way, and pan 0 all the way down). The wheel has a catch: from the level it lets go only when both pans carry something.
  // Once it runs, whoever is alone on it goes down: the lower one all the way, so the empty pan still comes up to the ledge, the upper one back to the level. Empty, it rocks in the wind, one up, one down.
  load(i) { const l = this.lift, id = 'l1:' + i, me = this.hero.state === 'ground' && this.hero.gnd?.mover === l.pans[i] && !this.dead ? (this.loud ? 3 : 1) : 0, him = this.mate.here && this.mate.on === id ? (this.loud ? 1 : 3) : 0; return me + him + (l.ball === i ? 9 : 0); }
  liftStep(dt) { const l = this.lift, a = this.load(0), b = this.load(1); let goal = 0, sp = .16; if (a && b) { goal = a > b ? 1 : a < b ? -1 : l.q; sp = a > 8 || b > 8 ? .40 : .27; } else if (a || b) { const down = a ? l.q : -l.q; goal = (a ? 1 : -1) * (down > .2 ? 1 : .15); sp = down > .2 ? .24 : .16; } else if (l.ball < 0 && abs(l.q) < .08) goal = .06 * Math.sin(this.t * 1.1); l.speed += (sp - l.speed) * min(1, dt * 1.6); if (goal === l.q) l.speed = 0; l.q += clamp(goal - l.q, -l.speed * dt, l.speed * dt); l.load = [a, b];
    if (l.roll) { l.roll += dt / (l.T || 1); if (l.roll >= 1) { l.roll = 0; l.ball = l.to; l.idle = 0; this.emit({ t: 'thud' }); } } if (l.ball >= 0) { const o = l.ball ? a : b; l.idle = o ? 0 : l.idle + dt; if (l.idle > 3) { l.ball = -1; l.idle = 0; l.ready = false; l.wait = this.t + 2; this.emit({ t: 'spill' }); } } if (l.ready === false && this.t > l.wait) l.ready = true; }
  liftFollow(dt) { const l = this.lift, m = this.mate; if (m.lift) { l.ball = m.lift[1]; l.to = m.lift[3]; l.roll = m.lift[2]; l.ready = !!m.lift[4]; l.q += clamp(m.lift[0] - l.q, -.62 * dt, .62 * dt); } l.load = [this.load(0), this.load(1)]; }
  liftAt() { const l = this.lift; l.pans.forEach((m, i) => m.set(l.pos.x, l.pos.y + .1 + (i ? 1 : -1) * l.q * l.d, l.pos.z + (i ? 1 : -1) * l.z)); const w = this.weight, P = l.pans[l.ball >= 0 ? l.ball : l.to || 0].pos, m = w.m; w.gone = l.ready === false; if (l.roll) this.rollAt(P); else { l.T = 0; if (l.ball >= 0) w.pos.set(P.x, P.y + w.r, P.z); else w.pos.set(...w.p); }
    const on = !l.roll && !w.gone; if (on !== m.on || w.pos.distanceTo(m.pos) > 1) { m.on = on; m.set(w.pos.x, w.pos.y, w.pos.z).snap(); } else m.set(w.pos.x, w.pos.y, w.pos.z); }
  // down the rails, then off their end and onto the pan
  rollAt(P) { const l = this.lift, w = this.weight, s = l.to ? 1 : -1, [x, y, z] = w.p, X = x - RAIL.x, Y = y - .33, Z = z + s * RAIL.z, top = P.y + w.r, Tr = .8; if (!l.T) l.T = Tr + max(.2, Math.sqrt(2 * max(0, Y - top) / 20)); const t = min(1, l.roll) * l.T; if (t < Tr) { const u = (t / Tr) ** 2; w.pos.set(x + (X - x) * u, y - .13 * min(1, u * 6) - .2 * u, z + (Z - z) * u); } else { const f = (t - Tr) / (l.T - Tr); w.pos.set(X + (P.x - X) * f * (1.6 - .6 * f), Y + (top - Y) * f * f, Z + (P.z - Z) * f * (1.6 - .6 * f)); } }
  tell(s) { if (this.loud) return; const l = this.lift; if (this.hugging) s.u = this.hugging; if (l.q || l.ball >= 0 || l.roll || l.ready === false) s.l = [Math.round(l.q * 1e4) / 1e4, l.ball, r2(l.roll), l.to || 0, l.ready === false ? 0 : 1]; }
  mind(l) { const M = this.mate; M.hug = l.u; if (M.quiet) M.lift = l.l || [0, -1, 0, 0, 1]; }
}
