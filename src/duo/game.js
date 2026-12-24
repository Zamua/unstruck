// The campaign for two: one place, two heroes, one of them steered from somewhere else. A place extends DuoGame and gives it
//   static Sim, Gfx, Sound   its rules, its moving things, its sounds
//   glow()                   how awake it is, from 0 to 1;  heard(e): something happened (e.mate: the friend did it)
//   busy(H, wool, o, side)   what the hands hold besides bells and cloth: { L, R };  wants(k): whether the prompt k makes sense here yet
//   opening(done), ending(done)   the first look at it, and the last
import * as THREE from 'three'; import { U } from '../gl.js'; import { Stage } from '../game.js'; import { HeroGfx } from '../herogfx.js'; import { FeltGfx } from './felt.js'; import { other } from './sim.js';
export const V3 = THREE.Vector3, v = (x, y, z) => new V3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const NAME = { loud: 'Clap', quiet: 'Hush' };
// a figure that only stands there: in the lobby, the opening and at the end, when nobody steers
export const puppet = (p, yaw) => ({ pos: p.clone(), vel: v(0, 0, 0), yaw, state: 'ground', gnd: { kind: 'solid', i: 0, n: v(0, 1, 0), p: p.clone() }, tGround: 9, tAir: 0, land: 0, plunge: 0, sail: 0, hang: null, apex: p.y });
export class DuoGame extends Stage {
  constructor({ R, meta, buf, in: input, ui, au: audio, role = 'loud', check, save = {}, send = () => { } }) {
    const C = new.target, sim = new C.Sim(meta, buf, { role, check, save: save || {}, send }), both = { loud: new HeroGfx(R), quiet: new FeltGfx(R) }; super(R, sim, both[role], meta, buf, input, ui, audio); this.duo = true; this.first = this.place.lanterns[0]; this.both = both; this.mg = both[other(role)]; this.wool = both.quiet; this.fx = new C.Gfx(this); this.snd = new C.Sound(this); this.told_ = new Set(save?.story || []); this.on = {}; this.mine = {}; this.theirs = {}; this.mg.show(false); this.occ = 0; }
  get zone() { return +Object.keys(this.R.place.zones)[0]; } zoneNow() { return this.zone; } save() { return { ...this.sim.save(), story: [...this.told_] }; }
  // what the story remembers of having been here
  get seen() { return 'open:' + this.place.id; }
  glow() { const s = this.sim; return s.flags?.great ? 1 : clamp(.06 + s.lit * .13, 0, .8); } heard(e) { } busy() { } wants(k) { return true; }
  // who I am, and from which lantern the two of us go on
  as(role, check) { this.sim.setRole(role); this.hg = this.both[role]; this.mg = this.both[other(role)]; this.sim.reset(check || this.sim.check.id); this.mine = {}; this.theirs = {}; this.mg.show(false); this.setAwake(true); this.R.scene.updateMatrixWorld(); this.snapCam(); this.mg.reset(); this.pick = null; }
  event(e) { if (e.mate && e.t !== 'ring') return this.theyDid(e); if (e.t === 'ring') { const self = e.bell?.t === 'restless'; if (self) { this.fx.event(e); this.hear(e); return; } (e.mate ? this.mg : this.hg)?.event({ t: 'strike', h: e.h }); }
    super.event(e); this.fx && this.fx.event(e); const s = this.sim; if (e.t === 'check') this.setAwake(); if (e.t === 'joined') { this.mg.reset(); this.mg.show(true); this.puff(s.mate.pos); this.on.joined && this.on.joined(); } if (e.t === 'end') this.on.end && this.on.end(); if (e.t === 'sail') this.sailed = (this.sailed || 0) + 1; if (e.t === 'plunge') this.knows('plunge'); if (e.t === 'knock') { this.hg.tap(); this.knows('knock'); } if (e.t === 'five') { this.mine.five = this.theirs.five = .75; } this.fx && this.heard(e); }
  // the friend's doing: the same traces in the world, nothing that moves my camera
  theyDid(e) { const s = this.sim, p = s.mate.pos, w = this.wg; if (!this.mg) return; this.mg.event(e); this.fx.event(e); this.hear(e); if (e.t === 'land' && e.h > 3 && s.loud === false) w.emit(p, { n: Math.round(6 + e.h * 1.4), r: .25, v: 1.2 + e.h * .12, up: .5, T: .8, s: .4 + e.h * .02, puff: 1, a: .28, d: 3.5 }); if (e.t === 'jump') w.emit(p, { n: 5, r: .15, v: .8, up: .3, T: .5, s: .28, puff: 1, a: .2, d: 3 }); if (e.t === 'knock') { this.mg.tap(); this.called = 2.4; } if (e.t === 'respawn') { this.theirs.fresh = 3; } this.heard(e); }
  hear(e) { this.snd ? this.snd.event(e) : 0; } step() { const h = this.sim.hero; this.snd.step(false, Math.hypot(h.vel.x, h.vel.z) / 5.8); }
  puff(p) { this.wg.emit(p, { n: 34, r: .5, v: 1.4, up: 2, h: 1.2, T: 1.2, s: .045, c: [1.6, 1.05, .45], g: 1, d: 1.2, a: 1 }); }
  gone() { this.sim.leave(); if (this.mg.vis !== false && !this.stood) this.puff(this.sim.mate.pos); this.mg.show(!!this.stood); }
  knows(k) { if (!this.told_.has(k)) { this.told_.add(k); } }
  // --- every frame
  act(sdt, dt) { const I = this.I, s = this.sim; if (this.scene) this.scene(dt, I); else if (!this.cine && I.knock && !s.dead) s.knock(); }
  after(dt) { const s = this.sim, M = this.stood ? this.stood[s.loud ? 'quiet' : 'loud'] : s.mate, q = this.theirs, w = U.uWind.value; if (this.stood ? !M.away : s.mate.here) { if (!this.stood) { const d = s.mate.dead; this.mg.show(!d); if (q.fresh) { this.mg.reset(); q.fresh--; } if (d) q.fresh = 2; } else this.mg.show(!this.hideBoth); this.mg.update(dt, M, { wind: v(w.x * w.z * 3, 0, w.y * w.z * 3), look: this.eyes(M, this.stood ? this.stood[s.role] : s.hero, q, dt), onKnock: () => this.snd.knock(true), ...this.hold(M, s.mate.quiet, q, dt) }); this.theirSteps(M); } else this.mg.show(false);
    if (this.called > 0) this.called -= dt; this.fx.update(dt); this.snd.update(dt); this.mark(dt); }
  theirSteps(M) { const sp = Math.hypot(M.vel.x, M.vel.z); if (M.state === 'ground' && sp > .6) { const f = Math.floor(this.mg.ph * 2); if (f !== this.mf) { this.mf = f; this.snd.step(true, sp / 5.8); } } }
  pose(dt) { const s = this.sim, H = this.body || s.hero; if (this.stood && this.hideBoth) this.hg.show(false); return { onKnock: () => this.snd.knock(false), ...this.hold(H, s.hero.quiet, this.mine, dt) }; }
  autoLook() { const s = this.sim, H = this.body || s.hero; return this.eyes(H, this.stood ? this.stood[other(s.role)] : s.mate.here ? s.mate : null, this.mine, 1 / 60); }
  // where a head turns: to the friend when they are close or have just knocked, else to what matters nearby
  eyes(H, O, q, dt) { if (this.stood) { const T = this.stood.look?.[H === this.stood.loud ? 'loud' : 'quiet']; if (T) return T; } if (!O || O.away) return null; const d = H.pos.distanceTo(O.pos), sp = Math.hypot(H.vel.x, H.vel.z), call = this.called > 0; q.eye = damp(q.eye || 0, d < 6.5 && sp < 1.5 || call && d < 30 ? 1 : 0, 5, dt); return q.eye > .4 ? O.pos.clone().add(v(0, 1.15, 0)) : null; }
  // what the hands are busy with
  hold(H, wool, q, dt) { const s = this.sim, o = { bare: false }, fx = Math.sin(H.yaw), fz = Math.cos(H.yaw), side = (k, r) => v(fz * k * r, 0, -fx * k * r); if (this.stood) { if (this.stood.sit) o.sit = 1; if (!wool) return o; o.sail = 0; return o; }
    if (!wool) { const x = this.busy(H, wool, o, side); if (x) o.hands = x; }
    if (wool) { const vf = H.vel.x * fx + H.vel.z * fz, dy = turn(q.yaw ?? H.yaw, H.yaw) / Math.max(dt, .004); q.yaw = H.yaw; q.lean = damp(q.lean || 0, clamp(-dy * .07, -.3, .3), 6, dt); q.sail = damp(q.sail || 0, H.sail ? 1 : 0, H.sail ? 15 : 11, dt); o.sail = q.sail; o.tilt = { x: clamp(vf / 6.4, -1, 1) * .15, z: q.lean }; o.dip = 0; o.bare = !!s.tie;
      const b = s.handbells.find(b => b.where === 'held'), c = s.cloths.find(c => c.id === s.tie && c.k < 1); let L = null, R = null;
      if (b && b.A && H.state !== 'hang' && H.state !== 'climb' && !(q.sail > .3)) { R = b.A.clone().add(v(0, .02, 0)).add(side(1, .02)); if ((b.lean || 0) > .3) L = b.A.clone().add(v(0, .09, 0)).add(side(-1, .02)); }
      { const x = this.busy(H, wool, o, side); if (x) { L = x.L || L; R = x.R || R; } }
      if (c) { const u = H.pos.clone().add(v(0, 1.14, 0)).add(v(fx * .24, 0, fz * .24)); L = u.clone().add(side(-1, .07)); R = u.clone().add(side(1, .07)); } if (L || R) o.hands = { ...(L ? { L } : {}), ...(R ? { R } : {}) }; }
    if (q.five > 0) { q.five -= dt; const O = H === s.hero ? s.mate : s.hero, m = H.pos.clone().lerp(O.pos, .5), k = sm(0, .16, .75 - q.five) * sm(0, .25, q.five), sgn = (O.pos.x - H.pos.x) * fz - (O.pos.z - H.pos.z) * fx > 0 ? 1 : -1, n = sgn > 0 ? 'R' : 'L', rest = H.pos.clone().add(side(sgn, .22)).add(v(0, .75, 0)); o.hands = { ...(o.hands || {}), [n]: rest.lerp(m.add(v(0, 1.30, 0)), k) }; }
    return o; }
  // --- a small mark for the friend when a wall or the edge of the picture hides them
  mark(dt) { const s = this.sim, M = s.mate, cam = this.R.cam; if (!M.here || this.stood || this.cine) return this.ui.mate(null); const p = M.pos.clone().add(v(0, 1.0, 0)), d = p.distanceTo(cam.position), c = p.clone().applyMatrix4(cam.matrixWorldInverse), n = p.clone().project(cam); this.occ -= dt; if (this.occ < 0) { this.occ = .2; const dir = p.clone().sub(cam.position), l = dir.length(); this.hid = !!s.ph.ray(cam.position.clone(), dir.divideScalar(l), l - .4, 'solid'); } const front = c.z < 0, inn = front && Math.abs(n.x) < .96 && Math.abs(n.y) < .92, want = !inn || this.hid || d > 22 || this.called > 0; let x = n.x, y = n.y; if (!front) { x = -x; y = -y; const l = Math.max(Math.abs(x), Math.abs(y), .001); x /= l; y /= l; y = Math.min(y, -.2); } this.ui.mate(want ? { x, y, off: !inn, wool: M.quiet, call: this.called > 0, waits: !!s.mateWaits, far: d } : null); }
  // --- prompts: each only until it has been done once
  hint(dt) { const s = this.sim, h = s.hero, K = this.told_, sp = Math.hypot(h.vel.x, h.vel.z); this.hT = (this.hT || 0) + dt; if (sp > 3) this.ran = (this.ran || 0) + dt; if (h.state === 'air' && this.I.held) this.leapt = 1; if (h.sail > .5) this.knows('sail'); let n = null;
    if (!this.cine && !this.deaf) { if (!K.has('walk')) { if (this.ran > 1.6) this.knows('walk'); else n = 'walk'; } else if (!K.has('jump')) { if (this.leapt) this.knows('jump'); else n = 'jump'; } else if (s.loud && !K.has('plunge') && (s.lit > 0 || this.wants('plunge'))) n = 'plunge'; else if (!s.loud && !K.has('sail') && (s.lit > 0 || this.wants('sail'))) n = 'sail'; else if (s.waitAt && this.waited > 1.2) n = s.mate.here ? 'wait' : 'alone'; else if (s.lit >= 1 && !K.has('knock') && s.mate.here) n = 'knock'; }
    this.waited = s.waitAt ? (this.waited || 0) + dt : 0; if (n !== this.hN || this.hk !== this.in.k0) { if (n !== this.hN && this.hN && this.hT < .6) return; this.hN = n; this.hk = this.in.k0; this.hT = 0; this.ui.duoHint(n); } }
  // --- scenes
  // both of them standing at the start, for the lobby and the first look
  stand() { const s = this.sim, g = x => { const h = s.ph.ray(v(x.x, x.y + 1.2, x.z), v(0, -1, 0), 4, 'solid'); return h ? v(x.x, h.p.y, x.z) : x; }, c = s.check, A = s.spawn; let P, Y; if (c.id === this.first) { P = k => g(v(A.pos.x + Math.cos(A.yaw) * k * .62, A.pos.y, A.pos.z - Math.sin(A.yaw) * k * .62)); Y = A.yaw; } else { P = k => g(v(c.pos.x + Math.cos(c.yaw) * k * .62, c.pos.y, c.pos.z - Math.sin(c.yaw) * k * .62)); Y = c.yaw; } this.stood = { loud: puppet(P(1), Y), quiet: puppet(P(-1), Y), mid: P(1).lerp(P(-1), .5), yaw: Y }; this.body = this.stood[s.role]; this.both.loud.reset(); this.both.quiet.reset(); return this.stood; }
  free() { this.stood = this.body = null; this.scene = null; this.hideBoth = false; this.both.loud.reset(); this.both.quiet.reset(); if (!this.sim.mate.here) this.mg.show(false); }
  // a slow walk round the two of them; `shift` moves them off the middle to make room for the panel
  lobbyCam(shift) { let t = 0, far = 0; this.stand(); this.cine = { control: false, cam: (c, dt) => { t += dt; const S = this.stood, a = S.yaw + .42 + Math.sin(t * .07) * .34, wide = c.aspect > 1.1, [sx, sy, back = 1] = shift(), r = wide ? 4.9 : 5.0 * (far = far ? damp(far, back, 4, dt) : back), p = S.mid.clone().add(v(Math.sin(a) * r, 1.02 + Math.sin(t * .09) * .16, Math.cos(a) * r)); this.view(c, p, S.mid.clone().add(v(0, .86, 0)), wide ? 40 : 46); const h = Math.tan(c.fov * Math.PI / 360); c.rotateY(Math.atan(sx * h * c.aspect)); c.rotateX(-Math.atan(sy * h)); } }; }
  // the first look at a place; the picture comes up behind the two of them, and its name with it
  opening(done) { this.knows(this.seen); this.free(); this.cine = null; this.snapCam(); this.R.fade = 1; this.fadeIn = 1; this.ui.place(this.place.name); done && done(); }
  ending(done) { done && done(); }
  // after the end the two of them may stay
  stay() { const s = this.sim; this.over = false; this.free(); this.cine = null; this.cineLock = false; this.ui.bars(0); this.R.fade = 0; s.hero.lock = false; s.toStart(); this.snapCam(); this.fadeIn = 1; }
}
export { other };
