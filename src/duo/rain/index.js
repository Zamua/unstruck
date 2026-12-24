// THE RAIN, Duet's fourth place: down with the drops to the two of them under a roof, the umbrella that ends it, and the last look at a clear night
import { DuoGame, v, puppet, sm, lerp, clamp, turn } from '../game.js'; import { Rain, OPEN } from './sim.js'; import { RainGfx } from './gfx.js'; import { RainSound } from './sound.js'; const { sin, cos } = Math;
export class RainGame extends DuoGame {
  static Sim = Rain; static Gfx = RainGfx; static Sound = RainSound;
  glow() { const s = this.sim; return s.flags?.open ? 1 : clamp(.10 + s.lit * .14, 0, .8); }
  heard(e) { if (e.t === 'open') { this.setAwake(); this.unfold(); } if (e.mate) return; if (e.t === 'bump') this.cam.shake = Math.max(this.cam.shake, .16 + .05 * (e.k || 1)); }
  wants(k) { const p = this.sim.hero.pos; return k === 'plunge' ? false : k === 'sail' ? p.x > 72 : true; }
  // her scarf goes up by itself wherever rain would fall on her
  shelter(H) { const s = this.sim; if (this.stood) return false; return H === s.wool && s.cover && !(s.flags.open && s.opened > 1.2); }
  // from a dripping umbrella down to the one the two of them stand under
  opening(done) { const S = this.stand(), s = this.sim, m = S.mid; let t = 0, out = false, n = 0; const end = () => { if (out) return; out = true; this.knows(this.seen); this.ui.bars(0); this.ui.skip(0); this.free(); this.snapCam(); this.cam.d = 4.8; this.endCine(1.6); s.hero.lock = false; this.R.fade = 0; done && done(); }; s.hero.lock = true; this.ui.bars(1); this.R.fade = 1; this.ui.place(this.place.name);
    this.scene = (dt, I) => { t += dt; this.R.fade = Math.max(0, 1 - t / 1.8); if (I.jump && t > .8) return end(); const up = v(m.x + 7, m.y + 7, m.z + 1.5); S.look = t < 6.4 ? { loud: up, quiet: up } : { loud: S.quiet.pos.clone().add(v(0, 1.1, 0)), quiet: S.loud.pos.clone().add(v(0, 1.1, 0)) }; if (n === 0 && t > 7.4) { n = 1; this.both.quiet.tap(); } if (t > 9.6) end(); };
    this.cine = { control: false, cam: c => { const k = sm(.2, 7.6, t); this.view(c, v(lerp(m.x + 34, m.x + 5.2, k), lerp(m.y + 11, m.y + 1.25, sm(0, .92, k)), lerp(17, m.z + 2.2, k)), v(lerp(m.x + 4, m.x, k), lerp(m.y + 3.4, m.y + .95, k), lerp(0, m.z, k)), this.wide(lerp(56, 42, k))); } }; }
  // both ribbons: the great umbrella opens over everything, and the rain is over
  unfold() { if (this.cine) return; const s = this.sim, U = s.brolly.pos, T = OPEN + .9; this.deaf = true; this.ui.bars(1); this.cineLock = true; const y = U.y - 28.6; const end = () => { this.scene = null; this.deaf = false; this.ui.bars(0); this.cam.yaw = Math.PI / 2; this.cam.pitch = .12; this.endCine(1.8); }; let sh = 0;
    this.scene = () => { if (s.dead || !s.flags.open) return end(); if (!sh && s.opened > 1.15) { sh = 1; this.cam.shake = .5; } if (s.opened > T) end(); };
    this.cine = { control: false, cam: c => { const t = s.opened; if (t < 4.0) { const k = sm(0, 4.0, t); this.view(c, v(U.x - lerp(15, 21, k), y + lerp(3.4, 6.4, k), lerp(17, 23, k)), v(U.x, y + lerp(6, 13, k), 0), this.wide(lerp(54, 62, k))); } else { const k = sm(4.0, T, t); this.view(c, v(U.x - lerp(11, 9, k), y + lerp(3.0, 2.7, k), lerp(5.4, 4.4, k)), v(U.x + 14, y + lerp(6, 2.4, k), -2), this.wide(56)); } } }; }
}
export const make = o => new RainGame(o);
