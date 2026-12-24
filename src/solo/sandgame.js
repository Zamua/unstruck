// The Dancing Sand on stage: what is seen and heard of the rules, the morning you arrive, and the stroke that the whole desert dances to
import * as THREE from 'three'; import { SoloStage } from './solo.js'; import { SandSim } from './sand.js'; import { SandGfx, D } from './sandgfx.js'; import { SandSound } from './sandsound.js';
const v = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, dir = a => v(Math.sin(a * Math.PI / 180), 0, Math.cos(a * Math.PI / 180));
export class SandStage extends SoloStage {
  constructor(o) { super(o, SandSim); this.sand = new SandGfx(this); this.snd = new SandSound(this.au); this.gp = this.sim.plates.find(p => p.great); this.last = this.sim.of('road')[0]; }
  hear(e) { super.hear(e); this.snd && this.snd.event(e); }
  step() { const g = this.sim.hero.gnd; if (g?.kind === 'sand') this.snd.step(Math.hypot(this.sim.hero.vel.x, this.sim.hero.vel.z) / 5.8); else super.step(); }
  event(e) { super.event(e); if (this.sand) this.sand.event(e); if (e.t === 'plate') { this.shock(e.p, .35 + Math.min(e.h, 24) * .05); this.cam.shake = Math.max(this.cam.shake, Math.min(.55, .15 + e.h * .025)); } if (e.t === 'plateAnswer') this.shock(e.plate.pos, .4); }
  told(e) { if (e.t === 'great' && !this.seen.has('great')) this.dance(e); if (e.t === 'check' && e.id === 's10') this.onNear && this.onNear(); }
  after(dt) { this.sand.update(dt, this.sim.hero); }
  glow() { return 1; }
  act(sdt, dt) { super.act(sdt, dt); const h = this.sim.hero; if (this.last && this.sim.great && !this.reel && !this.over && h.state === 'ground' && Math.hypot(h.pos.x - this.last.to[0], h.pos.z - this.last.to[2]) < 16) this.leave(); this.camAdd = this.sim.push > .1 ? 1 : 0; }
  // --- a morning at the end of the river. The ring from the tower runs ahead, and the sand jumps wherever it passes
  arrive() { const h = this.sim.hero; for (let i = 0; i < 20; i++) this.sim.step(1 / 60, { x: 0, z: 0 }); const p = h.pos.clone(), P = this.sim.plates.filter(q => !q.great), A = v(-34, 17, -17), B = v(-19, 10.5, -6.5), L = v(40, 1, 7); h.yaw = Math.PI / 2; let k = 0; const order = P.map(q => ({ q, t: .7 + q.pos.distanceTo(p) / 62 })).sort((a, b) => a.t - b.t);
    this.film([
      { d: 6, on: () => { this.sim.addWave(p.clone(), 30, 9, 'far', 0); this.farRing(90, 6.5, 2.6); }, tick: t => { while (order[k] && order[k].t < t) { const q = order[k++].q; q.dance = 1.8; this.sand.jump(q); this.snd.au.ready && this.snd.touch(q, 0); } }, cam: (t, c) => { const e = sm(0, 1, t); this.view(c, A.clone().lerp(B, e), L.clone().lerp(v(30, 2, 4), e), this.wide(50)); } },
      { d: 3.4, on: () => this.card(), cam: (t, c) => { const e = sm(0, 1, t); this.view(c, p.clone().add(v(3.4 - e * .8, .9 + e * .35, 2.6 - e * .3)), p.clone().add(v(0, 1.05, 0)), this.wide(38)); } },
      { d: 1.8, cam: (t, c) => { const e = sm(0, 1, t); this.view(c, p.clone().add(v(-4.6 - e * .6, 2.4, -1.6 + e * 1.6)), p.clone().add(v(5, .7, .4)), this.wide(50)); } }]); }
  // --- the whole desert is one plate
  dance(e) { const h = this.sim.hero, p = e.p.clone(), q = this.gp, out = q.e.out, f = dir(out), s = dir(out + 90), C = q.pos, R = D.uRoad.value; this.seen.add('great'); const back = C.clone().addScaledVector(f, -44).addScaledVector(s, 48).add(v(0, 46, 0)); let hit = 0; const ride = () => { h.pos.y = C.y + q.h(h.pos.x, h.pos.z); h.state = 'ground'; };
    this.film([
      { d: 2.1, on: () => { this.slowT = .4; R.x = 1; this.au.ready && this.au.cue('sandend', 1.1); }, tick: ride, cam: (t, c) => { const a = p.clone().addScaledVector(s, 7 + t * 1.5).addScaledVector(f, 5).add(v(0, 5.6 + t * 2, 0)); this.view(c, a, p.clone().add(v(0, .8, 0)), this.wide(48)); } },
      { d: 7.5, on: () => { this.slowT = 1; this.farRing(out, 9, 2.2); }, tick: t => { ride(); R.x = 1 + 620 * Math.pow(clamp(t / 6.8, 0, 1), 1.35); if (t > .5 + hit * .7 && hit < 9) { const o = this.sim.plates[hit++]; if (o !== q) { o.dance = 2; this.sand.jump(o); } } }, cam: (t, c) => { const e = sm(0, .55, t), a = p.clone().addScaledVector(f, 1).addScaledVector(s, 9).add(v(0, 8, 0)).lerp(back, e); a.addScaledVector(s, -30 * sm(.45, 1, t)).add(v(0, 10 * sm(.45, 1, t), 0)); this.view(c, a, C.clone().addScaledVector(f, 20 + 90 * e).add(v(0, -6 * e, 0)), this.wide(56)); } },
      { d: 4.6, on: () => { R.x = 2000; const o = p; h.put(o.x, C.y + this.gp.h(o.x, o.z) + .02, o.z, out * Math.PI / 180); }, cam: (t, c) => { const e = sm(0, 1, t); this.view(c, C.clone().addScaledVector(f, 30 + 26 * e).addScaledVector(s, 5 - 4 * e).add(v(0, 3.6 + 1.2 * e, 0)), C.clone().addScaledVector(f, 150).add(v(0, 7, 0)), this.wide(44)); } },
      { d: 2.2, cam: (t, c) => { const e = sm(0, 1, t); this.view(c, h.pos.clone().addScaledVector(f, -5.4).add(v(0, 2.6, 0)), h.pos.clone().addScaledVector(f, 8 + e).add(v(0, 1.6, 0)), this.wide(50)); } }], () => { this.saveNow(); this.sand.lead(); }); }
  // --- through the gap
  leave() { const h = this.sim.hero, f = dir(this.gp.e.out), s = dir(this.gp.e.out + 90), p = h.pos.clone(), cam = p.clone().addScaledVector(f, -6).addScaledVector(s, 1.6).add(v(0, 2.2, 0)); this.auto = () => ({ x: f.x * .8, z: f.z * .8, jump: false, held: false, plunge: false }); this.film([{ d: 6.4, free: 1, noskip: 1, cam: (t, c, T) => { this.deaf = true; this.view(c, cam.clone().add(v(0, sm(0, 1, t) * 1.6, 0)), h.pos.clone().add(v(0, 1.4 + 2 * t, 0)), this.wide(46)); this.R.fade = sm(.62, .97, t); } }], () => { this.auto = null; this.deaf = false; this.R.fade = 1; this.onward(); }); }
  theEnd() { return ['THE DANCING SAND', this.tally() + '. The road goes on.']; }
}
export const make = o => new SandStage(o);
