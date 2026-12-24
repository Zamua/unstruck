// What the solo maps share on top of the stage: arriving, cutscenes, waking up, and going on to the next map
import * as THREE from 'three'; import { Stage } from '../game.js'; import { HeroGfx } from '../herogfx.js'; const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export class SoloStage extends Stage {
  constructor({ R, meta, buf, in: input, ui, au, save }, Rules) { super(R, new Rules(meta, buf, save || {}), new HeroGfx(R), meta, buf, input, ui, au); this.hg.bells = this.sim.got.size; this.seen = new Set(save?.story || []); }
  save() { return { ...this.sim.save(), story: [...this.seen] }; }
  // the first time here: arrive() plays, then the map is yours. 'open' in the story tells the menus that it has begun
  opening() { this.seen.add('open'); this.snapCam(); this.R.fade = 1; this.fadeIn = 1; this.saveNow(); if (this.arrive) this.arrive(); else this.card(); }
  // the map is over: that is kept, and the way leads into the next one, or, after the last one there is, to a word at the end
  onward() { if (this.over) return; this.over = true; this.sim.done.add('end'); this.saveNow(); if (this.onNext) this.onNext(); else this.onFin(this.sim); }
  // --- cutscenes: a list of { d: seconds, cam(t01, camera, t, dt), on, tick(t, dt), off, free: the player keeps the hero, noskip }. Holding the button skips to the end
  film(steps, done) { this.reel = steps; this.ri = -1; this.reelDone = done; this.holdT = 0; this.sim.hero.lock = !steps[0].free; this.ui.bars(1); this.cut(); }
  cut() { const was = this.reel[this.ri]; if (was?.off) was.off(); const s = this.reel[++this.ri]; this.rt = 0; if (!s) { const d = this.reelDone; this.reel = this.reelDone = null; this.sim.hero.lock = false; this.ui.skip(0); this.ui.bars(0); this.snapView(); this.endCine(1.6); d && d(); return; } this.sim.hero.lock = !s.free; this.cineLock = !s.free; if (s.on) s.on(); if (this.reel) this.cine = { control: !!s.free, cam: s.cam ? (c, dt) => s.cam(clamp(this.rt / s.d, 0, 1), c, this.rt, dt) : null }; }
  // the camera of the game takes over from where the last shot stood
  snapView() { const f = new THREE.Vector3(); this.R.cam.getWorldDirection(f); this.cam.yaw = Math.atan2(f.x, f.z); this.cam.pitch = clamp(-Math.asin(f.y), -.2, .6); }
  skipFilm() { this.R.fade = 1; for (let k = 0; k < 60 && this.reel; k++) { const s = this.reel[this.ri]; if (s.tick) s.tick(s.d, 0); this.cut(); } this.slowT = 1; this.blend = 0; this.snapCam(); this.fadeIn = 1; }
  act(sdt, dt) { super.act(sdt, dt); if (!this.reel) return; const s = this.reel[this.ri]; this.rt += sdt; if (s.tick) s.tick(Math.min(this.rt, s.d), sdt); if (!s.free && !s.noskip) { this.holdT = this.in.held ? this.holdT + dt : 0; this.ui.skip(this.holdT > .25 ? clamp((this.holdT - .25) / .9, 0, 1) : 0); if (this.holdT > 1.15) { this.holdT = 0; this.ui.skip(0); return this.skipFilm(); } } if (this.reel && this.reel[this.ri] === s && this.rt >= s.d) this.cut(); }
  goto(id) { if (this.reel) { this.reel = null; this.ui.bars(0); this.ui.skip(0); } super.goto(id); }
}
