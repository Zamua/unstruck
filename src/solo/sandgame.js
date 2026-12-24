// The Dancing Sand on stage
import { SoloStage } from './solo.js'; import { SandSim } from './sand.js'; import { SandGfx } from './sandgfx.js';
export class SandStage extends SoloStage {
  constructor(o) { super(o, SandSim); this.sand = new SandGfx(this); }
  event(e) { super.event(e); if (this.sand) this.sand.event(e); if (e.t === 'plate') { this.shock(e.p, .35 + Math.min(e.h, 24) * .05); this.cam.shake = Math.max(this.cam.shake, Math.min(.55, .15 + e.h * .025)); } if (e.t === 'plateAnswer') this.shock(e.plate.pos, .4); }
  after(dt) { this.sand.update(dt, this.sim.hero); }
  glow() { return 1; }
}
export const make = o => new SandStage(o);
