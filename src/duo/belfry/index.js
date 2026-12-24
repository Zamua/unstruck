// THE BELFRY, Duet's first place: how it begins, how it ends, and what is only here
import { DuoGame, v, sm, turn } from '../game.js'; import { Belfry } from './sim.js'; import { BelfryGfx } from './gfx.js'; import { BelfrySound } from './sound.js';
export class BelfryGame extends DuoGame {
  get seen() { return 'open'; }
  static Sim = Belfry; static Gfx = BelfryGfx; static Sound = BelfrySound;
  heard(e) { if (e.t === 'great' || e.t === 'stake') this.setAwake(); if (e.mate) return; if (e.t === 'great') { this.R.white = .25; this.cam.shake = .7; } if (e.t === 'stake') this.cam.shake = Math.max(this.cam.shake, .35); }
  wants(k) { const s = this.sim, p = s.hero.pos; return k === 'plunge' ? p.distanceTo(s.byId.b1.pos) < 6 : k === 'sail' ? p.x > -1 : true; }
  // Hush's arms round the bell that never rests
  busy(H, wool) { const s = this.sim; if (!wool || !s.restless.hugged || s.flags.stake) return; let L, R; { const p = s.restless.pos, dx = p.x - H.pos.x, dz = p.z - H.pos.z, l = Math.hypot(dx, dz) || 1, nx = dx / l, nz = dz / l, r = s.restless.r * .84, y = Math.min(p.y - s.restless.r * 1.1, H.pos.y + 1.28), a = .75, P = k => v(p.x - (nx * Math.cos(a) - nz * Math.sin(a) * k) * r, y, p.z - (nz * Math.cos(a) + nx * Math.sin(a) * k) * r); L = P(-1); R = P(1); } return { L, R }; }
  // the first look: two of them, a clonk and a puff, and off you go
  opening(done) { const S = this.stand(), s = this.sim, L = S.loud, Q = S.quiet; let t = 0, n = 0, out = false; const end = () => { if (out) return; out = true; this.knows(this.seen); this.ui.bars(0); this.ui.skip(0); this.free(); this.snapCam(); this.cam.pitch = .2; this.cam.d = 4.4; this.endCine(1.5); s.hero.lock = false; done && done(); }; s.hero.lock = true; this.ui.bars(1); const y0 = S.yaw, face = (P, O) => Math.atan2(O.pos.x - P.pos.x, O.pos.z - P.pos.z);
    this.scene = (dt, I) => { t += dt; if (I.jump && t > .5) return end(); const k = sm(.5, 1.2, t) * (1 - sm(4.9, 5.6, t)); L.yaw = y0 + turn(y0, face(L, Q)) * k * .8; Q.yaw = y0 + turn(y0, face(Q, L)) * k * .8; if (n === 0 && t > 1.5) { n = 1; this.both.loud.tap(); } if (n === 1 && t > 3.1) { n = 2; this.both.quiet.tap(); } S.look = t > .8 && t < 5 ? { loud: Q.pos.clone().add(v(0, 1.1, 0)), quiet: L.pos.clone().add(v(0, 1.1, 0)) } : null; if (t > 6.2) end(); };
    this.cine = { control: false, cam: (c, dt) => { const a = y0 + .30 - t * .035, r = 3.3 + t * .10, f = v(Math.sin(y0), 0, Math.cos(y0)); if (t < 5.1) this.view(c, S.mid.clone().add(v(Math.sin(a) * r, 1.0, Math.cos(a) * r)), S.mid.clone().add(v(0, .84, 0)), c.aspect < 1 ? 52 : 38); else { const r = v(f.z, 0, -f.x); this.view(c, S.mid.clone().addScaledVector(f, -4.6 + (t - 5.1) * .4).addScaledVector(r, 1.6).add(v(0, 2.4, 0)), S.mid.clone().addScaledVector(f, 14).addScaledVector(r, -1.5).add(v(0, 1.7, 0)), c.aspect < 1 ? 64 : 52); } } }; }
}
export const make = o => new BelfryGame(o);
