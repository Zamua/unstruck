// Undertone, the rules. A sea of mist as thick as wool: sound pushes holes into it, and it creeps back. Rafts float on it, gates hang on the rafts, and something big swims in it. Pure logic, runs in node too
import * as THREE from 'three'; import { Sim, reach, lasts, SPEED } from '../sim.js'; import { Mover, boxMover } from '../phys.js';
const V3 = THREE.Vector3, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const NC = 8, hole = h => 2.2 + 2.3 * h, LOUD = 10.8; // how wide a landing from this high opens the mist; a hole wider than LOUD drives the swimmer off
// The swimmer's back: u from the nose (0) to the root of the tail (1) -> [x, half its width, top, bottom]. Its highest point is at y 0
export const hull = u => { const q = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, .56))), .78), w = 3.5 * q; return [11 - 25 * u, w, 2.5 * Math.pow(q, .8) - 2.5, -2.5 - 2.9 * Math.pow(q, .9)]; };
const backGeo = () => { const p = [], ix = [], nu = 30, nv = 12; for (let i = 0; i <= nu; i++) { const [x, w, t] = hull(.004 + .95 * i / nu); for (let j = 0; j <= nv; j++) { const a = (j / nv - .5) * Math.PI * 1.1; p.push(x, -2.5 + (t + 2.5) * Math.cos(a), w * Math.sin(a)); } } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; };
export class MistSim extends Sim {
  constructor(meta, buf, save) { super(meta, buf, save); this.clears = []; this.late = []; const tag = o => { meta.tags.push(o); return meta.tags.length - 1; };
    this.floats = this.of('float').map(e => { const r = e.r, m = new Mover(e.id, new THREE.CylinderGeometry(r, r * .92, .7, 14).translate(0, -.35, 0), tag({ raft: e.id })); this.ph.movers.push(m); const f = { ...e, m, y: e.p[1], v: 0, top: e.p[1], down: 0 }; m.raft = f; m.set(e.p[0], f.y, e.p[2]); m.snap(); return f; }); this.raft = Object.fromEntries(this.floats.map(f => [f.id, f]));
    this.gates = this.of('gate').map(e => { const c = Math.abs(Math.cos(e.yaw)), s = Math.abs(Math.sin(e.yaw)), m = boxMover(e.id, e.w * c + .5 * s, e.h, e.w * s + .5 * c, 0); this.ph.movers.push(m); const g = { ...e, m, open: 0 }; m.set(e.p[0], e.p[1] + e.h, e.p[2]); m.snap(); return g; });
    this.chimes = this.of('chime').map(e => ({ ...e, hit: 0 }));
    const w = this.of('whale')[0]; if (w) { const m = new Mover(w.id, backGeo(), tag({ whale: 1 })); m.on = false; m.whale = 1; this.ph.movers.push(m); this.whale = { ...w, m, st: 0, t: 0, x: w.p[0], y: w.p[1] - 16, v: 0, dip: 0 }; m.set(w.p[0], w.p[1] - 16, w.p[2]); m.snap(); }
    this.on.push(e => { if (e.t === 'respawn') this.settle(); if (e.t === 'ring' && this.whale && e.id === this.whale.by) this.call(); }); }
  emit(e) { super.emit(e); if (!this.clears) return;
    if (e.t === 'land' && !(e.tag && e.tag.bell)) { const R = Math.min(24, hole(e.h)); if (e.h > .9) { const h = this.clear(e.p.clone().add(new V3(0, .4, 0)), R, 3 + .24 * R, null, e.mover); this.emit({ t: 'puff', p: h.pos, R, h: e.h }); if (e.h > 3.4) this.chime(h.pos, R * 1.5); } } }
  addWave(pos, R, T, id, chain) { const w = super.addWave(pos, R, T, id, chain); if (this.clears && R > 1) { this.clear(pos, R * 1.06, T, id); this.chime(pos, R * 1.06); } return w; }
  // a hole. One raft or place keeps at most one, so that hopping about does not pile them up
  clear(pos, R, T, id, on) { let r0 = 0; const L = this.clears, i = L.findIndex(c => id ? c.id === id : !c.id && c.pos.distanceTo(pos) < 1.6 && c.R <= R * 1.3); if (i >= 0) { r0 = Math.min(L[i].r, R); L.splice(i, 1); } if (L.length >= NC) L.splice(L.reduce((b, c, k) => c.r < L[b].r ? k : b, 0), 1); const c = { pos, R, T, id, t: r0 / SPEED, r: r0, on }; L.push(c); const w = this.whale; if (w && (w.st === 2 || w.st === 3) && R > LOUD && pos.distanceTo(w.m.pos) < R + 2) this.dive(); return c; }
  stepClears(dt) { for (const c of this.clears) { c.t += dt; const h = c.T * .5; c.r = c.t < h ? Math.min(c.R, c.t * SPEED) : c.R * Math.max(0, 1 - ((c.t - h) / (c.T - h)) ** 1.15); if (c.on && c.on.raft) c.pos.y = c.on.pos.y + .4; } this.clears = this.clears.filter(c => c.t < c.T); }
  // where the mist would carry something floating here: on its surface, or at the bottom of a hole that is open above
  surface(x, z, top, lo) { let y = top; for (let k = 0; k < 2; k++) for (const c of this.clears) { const d = Math.hypot(x - c.pos.x, z - c.pos.z); if (d >= c.r) continue; const s = Math.sqrt(c.r * c.r - d * d); if (c.pos.y + s > y - .8 && c.pos.y - s < y) y = c.pos.y - s; } return Math.max(lo, y); }
  stepRaft(f, dt) { const want = this.surface(f.pos.x, f.pos.z, f.top, f.lo), was = f.y; if (want < f.y - .01) { f.v = Math.max(-5.5, f.v - 11 * dt); f.y = Math.max(want, f.y + f.v * dt); } else { const up = Math.min(2.6, (f.top - f.y) * 1.6 + .25); f.v += (up - f.v) * Math.min(1, dt * 3); f.y = Math.min(f.top, Math.min(Math.max(want, was), f.y + Math.max(0, f.v) * dt)); if (f.y >= f.top) f.v = 0; }
    if (f.y <= f.lo + .001 && was > f.lo + .001) this.emit({ t: 'raftDown', id: f.id, p: f.m.pos }); if (f.y < f.top - .5 && !f.down) { f.down = 1; this.emit({ t: 'raftSink', id: f.id, p: f.m.pos }); } if (f.down && f.y > f.top - .05) { f.down = 0; this.emit({ t: 'raftUp', id: f.id, p: f.m.pos }); } f.low = clamp((f.top - f.y) / (f.top - f.lo - .4), 0, 1); f.m.set(f.pos.x, f.y, f.pos.z); }
  stepGate(g, dt) { let want = 0; for (const id of g.on) want += this.raft[id].low / g.on.length; const o = g.open; g.open += clamp(want - o, -dt * .9, dt * 1.6); if (want > .97 && o < .97 && g.open >= .97) this.emit({ t: 'gateUp', id: g.id, p: g.pos }); if (o > .02 && g.open <= .02) this.emit({ t: 'gateDown', id: g.id, p: g.pos }); g.m.set(g.pos.x, g.pos.y + g.h + g.open * (g.h - .15), g.pos.z); }
  // small bronze that answers a sound as soon as it gets there
  chime(p, R) { for (const c of this.chimes) { const d = c.pos.distanceTo(p); if (d < R && !this.late.some(l => l.c === c)) this.late.push({ c, t: d / SPEED + .12, d }); } }
  // --- the swimmer
  get calls() { return !!this.whale && this.whale.st > 0; }
  call() { const w = this.whale; if (!w || w.st) return; w.st = 1; w.t = -w.wait; w.x = w.p[0]; w.v = 0; this.emit({ t: 'whaleCall', p: new V3(w.p[0] - 30, w.p[1] - 14, w.p[2] + 30) }); }
  dive() { const w = this.whale; w.st = 5; w.t = 0; w.vy = 0; this.emit({ t: 'whaleDive', p: w.m.pos }); }
  settle() { const w = this.whale; if (w && this.check?.id === w.at) { w.st = 0; w.m.on = false; w.y = w.p[1] - 16; w.m.set(w.p[0], w.y, w.p[2]); w.m.snap(); } this.clears.length = 0; }
  stepWhale(dt) { const w = this.whale, h = this.hero, Y = w.p[1], on = h.gnd?.mover === w.m && h.state === 'ground'; w.t += dt; w.dip += ((on && h.tGround < .35 ? .45 : 0) - w.dip) * Math.min(1, dt * 4); const bob = Math.sin(this.t * .8) * .16 - w.dip;
    if (w.st === 0) return; if (w.st === 1) { const k = clamp(w.t / 6, 0, 1); w.x = w.p[0] - 26 * (1 - sm(0, 1, k)); w.y = Y - 15 * (1 - sm(.25, 1, k)) + bob * k; if (k >= 1) { w.st = 2; w.t = 0; this.emit({ t: 'whaleUp', p: w.m.pos }); } }
    else if (w.st === 2) { w.y = Y + bob; w.sat = on ? (w.sat || 0) + dt : 0; if (w.sat > .7) { w.st = 3; w.t = 0; this.emit({ t: 'whaleGo', p: w.m.pos }); } }
    else if (w.st === 3) { const left = w.to[0] - w.x; w.v += (Math.min(5.6, left * .9 + .25) - w.v) * Math.min(1, dt * .9); w.x = Math.min(w.to[0], w.x + w.v * dt); w.y = Y + bob; if (left < .06) { w.st = 4; w.t = 0; this.emit({ t: 'whaleBerth', p: w.m.pos }); } }
    else if (w.st === 4) { w.y = Y + bob; if (!on && h.state === 'ground' && h.pos.x > w.to[0] + 14.5 && w.t > 3) { w.st = 6; w.t = 0; } }
    else if (w.st === 5) { w.vy = Math.max(-7, w.vy - 5 * dt); w.y += w.vy * dt; w.x += w.v * dt; if (w.t > 3) { w.st = 0; w.m.on = false; w.y = Y - 16; } } else if (w.st === 6) { w.y = Y + bob - 15 * sm(.5, 6, w.t); if (w.t > 6) w.m.on = false; }
    if (w.st < 5 || w.st === 5 && w.t < .8) w.m.on = w.y > Y - 5; else if (w.st === 5) w.m.on = false; w.m.set(w.x, w.y, w.p[2]); }
  step(dt, I) { this.stepClears(dt); for (const f of this.floats) this.stepRaft(f, dt); for (const g of this.gates) this.stepGate(g, dt); if (this.whale && !this.free) this.stepWhale(dt);
    for (let i = this.late.length; i--;) { const l = this.late[i]; if ((l.t -= dt) <= 0) { this.late.splice(i, 1); l.c.hit = 1; this.emit({ t: 'chime', id: l.c.id, c: l.c, p: l.c.pos, d: l.d }); } }
    for (const s of this.swings) { const v = Math.cos(this.t * s.w + s.ph0); if (s.lv !== undefined && v * s.lv < 0) this.emit({ t: 'swingEnd', id: s.id, p: s.m.pos, s }); s.lv = v; }
    super.step(dt, I); }
}
export default MistSim;
