// THE ORGAN, Duet's second place: the first look at it, the ride up the great pipe, and the last look from its rim
import { DuoGame, v, puppet, sm, lerp, clamp, turn } from '../game.js'; import { Organ, RIDE } from './sim.js'; import { OrganGfx } from './gfx.js'; import { OrganSound } from './sound.js'; const { sin, cos } = Math;
export class OrganGame extends DuoGame {
  static Sim = Organ; static Gfx = OrganGfx; static Sound = OrganSound;
  glow() { const s = this.sim; return s.flags?.tutti ? 1 : clamp(.10 + s.lit * .14, 0, .8); }
  heard(e) { if (e.t === 'tutti') { this.setAwake(); this.ride(); } }
  act(sdt, dt) { super.act(sdt, dt); const h = this.sim.hero, G = this.sim.pipe; this.noAuto = this.sim.inPipe(h.pos) && h.pos.y < G.top - 3; }
  // Hush with the end of the yarn in her hand
  busy(H, wool, o, side) { const s = this.sim; if (!wool || s.flags.bare || !(s.loud ? s.mate.yarn : s.yarnIn) || o.sail > .3) return; const f = v(sin(H.yaw) * .26, .98, cos(H.yaw) * .26); return { L: H.pos.clone().add(f).add(side(-1, .16)) }; }
  // down along the front of it all, to the two on their little deck
  opening(done) { const S = this.stand(), s = this.sim, m = S.mid, y0 = S.yaw; let t = 0, out = false, n = 0; const end = () => { if (out) return; out = true; this.knows(this.seen); this.ui.bars(0); this.ui.skip(0); this.free(); this.snapCam(); this.cam.d = 4.6; this.endCine(1.6); s.hero.lock = false; this.R.fade = 0; done && done(); }; s.hero.lock = true; this.ui.bars(1); this.R.fade = 1; this.ui.place(this.place.name);
    this.scene = (dt, I) => { t += dt; this.R.fade = Math.max(0, 1 - t / 1.4); if (I.jump && t > .8) return end(); const up = m.clone().add(v(30, 22, -26)); S.look = t < 6.6 ? { loud: up, quiet: up } : { loud: S.quiet.pos.clone().add(v(0, 1.1, 0)), quiet: S.loud.pos.clone().add(v(0, 1.1, 0)) }; if (n === 0 && t > 7.2) { n = 1; this.both.quiet.tap(); } if (t > 9) end(); };
    this.cine = { control: false, cam: c => { const k = sm(0, 6.4, t), a = m.clone().add(v(lerp(66, -5.2, k), lerp(46, 2.3, k * k * (3 - 2 * k)), lerp(26, 3.4, k))), b = m.clone().add(v(lerp(52, 5, k), lerp(34, 1.4 + 4 * sin(k * 3.1), k), lerp(-40, -2.5, k))); this.view(c, a, b, this.wide(lerp(58, 46, k))); } }; }
  // Clap stamps, everything blows, and the disc goes up with both of them on it
  ride() { if (this.cine) return; const s = this.sim, G = s.pipe, m = () => G.m.pos; this.deaf = true; this.ui.bars(1); this.cineLock = true; this.cam.shake = .5; const T = RIDE + 1.6; const end = () => { this.scene = null; this.deaf = false; this.ui.bars(0); this.cam.yaw = Math.PI / 2; this.cam.pitch = .22; this.endCine(1.8); };
    this.scene = () => { if (s.dead || !s.flags.tutti) return end(); if (s.ride > T) end(); };
    this.cine = { control: false, cam: c => { const t = s.ride, d = m(), mid = v(d.x, d.y, d.z), sh = Math.max(0, 1 - Math.abs(t - 2.4) / 2) * .03; if (t < 5) { const k = sm(.6, 4.6, t), a = .5 + t * .10; this.view(c, mid.clone().add(v(cos(a) * 3.7, lerp(2.3, .55, k), sin(a) * 3.7)), mid.clone().add(v(-.4 * k, lerp(.9, 5.5, k), 0)), this.wide(lerp(56, 74, k))); c.position.x += sin(t * 60) * sh; c.position.y += cos(t * 53) * sh; } else if (t < 9.4) { const k = (t - 5) / 4.4; this.view(c, v(G.pos.x - lerp(58, 50, k), G.pos.y + lerp(20, 40, k), 46), v(G.pos.x - 12, lerp(48, G.top - 6, k), -4), this.wide(52)); } else { const k = sm(9.4, T, t); this.view(c, v(G.pos.x - lerp(12.5, 9.5, k), G.top + lerp(7.5, 3.6, k), lerp(9, 5.5, k)), v(G.pos.x, G.top + lerp(.2, 1.2, k), 0), this.wide(50)); } } }; }
}
export const make = o => new OrganGame(o);
