// Collision and the hero's movement. No rendering, so it also runs in node for the solver tests.
import * as THREE from 'three'; import { MeshBVH } from 'three-mesh-bvh'; const V3 = THREE.Vector3;
export const K = { run: 5.8, g: 20, gf: 27, v0: 8.95, acc: 40, dec: 46, airAcc: 24, airDec: 5, vmax: 50, r: .3, coyote: .13, buffer: .15, bonus: 4, hangY: 1.52 };
const ray = new THREE.Ray(), tmp = new V3(), tmp2 = new V3(), a = new V3(), DOWN = new V3(0, -1, 0), UP = new V3(0, 1, 0);
export const SAIL = { run: 6.4, sink: 1.9, acc: 13, dec: 1.4 }; // the scarf held open
class Body { constructor(pos, idx, tags, kind) { const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (!idx) { idx = new Uint32Array(pos.length / 3); for (let i = 0; i < idx.length; i++) idx[i] = i; } g.setIndex(new THREE.BufferAttribute(idx, 1)); this.bvh = new MeshBVH(g, { maxLeafSize: 6 }); this.tags = tags; this.kind = kind; } }
export class Mover { // box or cylinder platform that moves. pos = centre of the top
  constructor(id, geo, tag = 0) { const g = geo.index ? geo.toNonIndexed() : geo; this.b = new Body(new Float32Array(g.attributes.position.array), null, null, 'mover'); this.id = id; this.tag = tag; this.pos = new V3(); this.prev = new V3(); this.vel = new V3(); this.on = true; this.yaw = 0; }
  set(x, y, z) { this.pos.set(x, y, z); return this; }
  snap() { this.prev.copy(this.pos); this.vel.set(0, 0, 0); }
}
export const boxMover = (id, sx, h, sz, tag) => new Mover(id, new THREE.BoxGeometry(sx, h, sz).translate(0, -h / 2, 0), tag);
export class Phys {
  constructor(meta, buf) { this.bodies = []; this.tags = meta.tags; this.movers = []; for (const k of ['solid', 'echo', 'hush']) { const c = meta.col[k]; if (!c || !c.p[1]) continue; this.bodies.push(new Body(new Float32Array(buf, c.p[0], c.p[1]).slice(), null, new Uint16Array(buf, c.t[0], c.t[1]).slice(), k)); } this.sound = () => false; }
  ok(kind, p) { return kind === 'echo' ? this.sound(p, .12) : kind === 'hush' ? !this.sound(p, -.12) : true; }
  ray(o, d, far, only) { let best = null; ray.origin.copy(o); ray.direction.copy(d);
    for (const b of this.bodies) { if (only && b.kind !== only) continue; if (b.kind === 'solid') { const h = b.bvh.raycastFirst(ray, THREE.DoubleSide, 0, best ? best.d : far); if (h && (!best || h.distance < best.d)) best = { d: h.distance, p: h.point.clone(), n: h.face.normal.clone(), tag: b.tags[h.face.a], kind: 'solid' }; } else { const hs = b.bvh.raycast(ray, THREE.DoubleSide, 0, best ? best.d : far); for (const h of hs) if ((!best || h.distance < best.d) && this.ok(b.kind, h.point)) best = { d: h.distance, p: h.point.clone(), n: h.face.normal.clone(), tag: b.tags[h.face.a], kind: b.kind }; } }
    if (!only) for (const m of this.movers) { if (!m.on) continue; ray.origin.copy(o).sub(m.pos); const h = m.b.bvh.raycastFirst(ray, THREE.DoubleSide, 0, best ? best.d : far); if (h && (!best || h.distance < best.d)) best = { d: h.distance, p: h.point.clone().add(m.pos), n: h.face.normal.clone(), tag: m.tag, kind: 'mover', mover: m }; }
    if (best && best.n.dot(d) > 0) best.n.negate(); return best; }
  push(c, r) { // moves c out of everything closer than r; returns true if touched
    let hit = false; const box = new THREE.Box3(), sph = new THREE.Sphere(c, r); const go = (b, off, kind) => { if (off) c.sub(off); box.setFromCenterAndSize(c, tmp2.set(2 * r + .4, 2 * r + .4, 2 * r + .4)); b.bvh.shapecast({ intersectsBounds: q => q.intersectsBox(box), intersectsTriangle: t => { t.closestPointToPoint(c, tmp); const d = tmp.distanceTo(c); if (d < r && d > 1e-5) { if (kind !== 'solid' && kind !== 'mover' && !this.ok(kind, tmp)) return false; hit = true; c.addScaledVector(tmp2.copy(c).sub(tmp).divideScalar(d), r - d); } return false; } }); if (off) c.add(off); };
    for (const b of this.bodies) go(b, null, b.kind); for (const m of this.movers) if (m.on) go(m.b, m.pos, 'mover'); return hit; }
}
const RING = [[0, 0]]; for (let i = 0; i < 8; i++) RING.push([Math.sin(i * Math.PI / 4) * .23, Math.cos(i * Math.PI / 4) * .23]);
export class Hero {
  constructor(phys, emit) { this.ph = phys; this.emit = emit; this.pos = new V3(); this.vel = new V3(); this.yaw = 0; this.state = 'air'; this.apex = 0; this.co = 0; this.buf = 0; this.plunge = 0; this.tAir = 0; this.tGround = 0; this.gnd = null; this.lock = false; this.cut = false; this.hang = null; this.land = 0; this.bounce = 0; this.maxSpeed = K.run; this.quiet = false; this.scarf = true; this.sail = 0; }
  put(x, y, z, yaw) { this.pos.set(x, y, z); this.vel.set(0, 0, 0); if (yaw !== undefined) this.yaw = yaw; this.state = 'air'; this.apex = y; this.plunge = 0; this.hang = null; this.gnd = null; this.buf = this.co = 0; this.tAir = 0; this.sail = 0; this.sprung = false; }
  ground(up, down) { let best = null; for (let i = 0; i < 9; i++) { const q = RING[i], u = i ? up : Math.max(up, .4); a.set(this.pos.x + q[0], this.pos.y + u, this.pos.z + q[1]); const h = this.ph.ray(a, DOWN, u + down); if (h && h.n.y > .6 && h.d > .001 && (!best || h.p.y > best.p.y + (i ? .015 : 0))) { best = h; best.i = i; } } return best; }
  step(dt, I) {
    if (this.lock) { if (this.gnd && this.gnd.mover) this.pos.add(this.gnd.mover.vel.clone().multiplyScalar(dt)); return; }
    const p = this.pos, v = this.vel, wl = Math.min(1, Math.hypot(I.x, I.z)), wx = I.x, wz = I.z; if (I.jump) this.buf = K.buffer; else this.buf = Math.max(0, this.buf - dt);
    if (this.state === 'climb') return this.doClimb(dt); if (this.state === 'hang') return this.doHang(dt, I, wl);
    const onG = this.state === 'ground'; this.land = Math.max(0, this.land - dt);
    if (onG && this.gnd.mover) { p.addScaledVector(this.gnd.mover.vel, dt); }
    // horizontal
    const slow = this.land > 0 ? .35 : 1, sp = (this.sail ? SAIL.run : this.maxSpeed) * slow, tx = wx * sp, tz = wz * sp; let ac = onG ? (wl > .05 ? K.acc : K.dec) : (wl > .05 ? K.airAcc : K.airDec); if (this.plunge) ac *= .35; if (this.sail) ac = wl > .05 ? SAIL.acc : SAIL.dec; const dx = tx - v.x, dz = tz - v.z, dl = Math.hypot(dx, dz), st = Math.min(dl, ac * dt); if (dl > 1e-6) { v.x += dx / dl * st; v.z += dz / dl * st; }
    if (wl > .1) { const ty = Math.atan2(wx, wz); let d = ty - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * Math.min(1, dt * (onG ? 13 : 8)); }
    // vertical
    if (onG) { this.co = K.coyote; this.tGround += dt; this.tAir = 0; } else { this.co = Math.max(0, this.co - dt); this.tAir += dt; }
    if (this.buf > 0 && (onG || this.co > 0) && !this.plunge) { const mv = onG && this.gnd.mover ? Math.max(0, this.gnd.mover.vel.y) : 0; v.y = K.v0 + mv; this.state = 'air'; this.co = 0; this.buf = 0; this.apex = p.y; this.cut = false; this.bounce = 0; this.gnd = null; this.land = 0; this.tAir = 0; this.emit({ t: 'jump', run: Math.hypot(v.x, v.z) }); }
    else if (this.quiet) this.wool(I, onG);
    else if (I.jump && !onG && !this.plunge && this.tAir > .12) { // second press: plunge, unless about to touch down
      const near = this.ph.ray(a.set(p.x, p.y + .3, p.z), DOWN, 1.35); const tt = near ? (near.d - .3) / Math.max(1, -v.y) : 9; if (!(v.y < 0 && tt < .13) && !(near && near.d < .8)) { this.plunge = 1e-4; this.buf = 0; v.y = Math.min(2.2, Math.max(v.y * .2, 1)); v.x *= .5; v.z *= .5; this.emit({ t: 'plunge' }); } }
    if (I.plunge && !this.quiet && !onG && !this.plunge && this.tAir > .05) { this.plunge = 1e-4; v.y = Math.min(2.2, Math.max(v.y * .2, 1)); v.x *= .5; v.z *= .5; this.emit({ t: 'plunge' }); }
    if (this.state !== 'ground') {
      if (this.plunge) { const was = this.plunge; this.plunge += dt; if (was < .15) { v.y -= 14 * dt; } else { if (was - dt < .15) v.y = Math.min(v.y, -23); v.y -= 42 * dt; } }
      else if (this.sail) { this.sail += dt; if (v.y < -SAIL.sink) v.y += (-SAIL.sink - v.y) * Math.min(1, dt * 9); else v.y = Math.max(-SAIL.sink, v.y - 13 * dt); this.apex = p.y; }
      else { let g = v.y > 0 ? K.g : K.gf; if (v.y > 0 && !I.held && !this.bounce) g *= 2.1; if (Math.abs(v.y) < 1.4 && I.held) g *= .8; v.y -= g * dt; }
      v.y = Math.max(v.y, -K.vmax);
    }
    const oy = p.y; p.x += v.x * dt; p.z += v.z * dt; if (this.state !== 'ground') p.y += v.y * dt; if (p.y > this.apex) this.apex = p.y;
    // walls
    for (const hh of [.76, 1.08]) { const c = a.clone().set(p.x, p.y + hh, p.z), ox = c.x, oz = c.z, oyy = c.y; if (this.ph.push(c, K.r)) { const nx = c.x - ox, nz = c.z - oz, ny = c.y - oyy; const l = Math.hypot(nx, nz); if (l > 1e-5) { const k = 1; p.x += nx * k; p.z += nz * k; const d = (v.x * nx + v.z * nz) / l; if (d < 0) { v.x -= d * nx / l; v.z -= d * nz / l; } this.wallT = .1; } if (ny < -.02 && v.y > 0 && Math.abs(ny) > l) { v.y = 0; } } }
    if (this.state === 'ground') { const h = this.ground(.44, .42); if (!h) { this.state = 'air'; v.y = this.gnd && this.gnd.mover ? this.gnd.mover.vel.y : 0; this.apex = p.y; this.gnd = null; this.tAir = 0; this.plunge = 0; this.emit({ t: 'walkoff' }); } else { this.gnd = h; const dy = h.p.y - p.y; p.y += Math.abs(dy) < .06 ? dy : dy * Math.min(1, dt * 22); if (h.p.y - p.y > .3) p.y = h.p.y - .3; } }
    else if (v.y <= 0) { const h = this.ground(.32 + Math.max(0, oy - p.y), .015); if (h && h.p.y >= p.y - .02 && h.p.y <= oy + .34) this.touch(h); else if (!this.plunge) this.tryLedge(wx, wz, wl); }
    else if (v.y < 4.2 && this.tAir > .12) this.tryLedge(wx, wz, wl);
  }
  // the quiet one's second press opens the scarf, and the next one closes it
  wool(I, onG) { if (onG || this.tAir < .12 || !(I.jump || I.plunge)) return; if (this.sail) { this.sail = 0; this.buf = 0; this.emit({ t: 'furl' }); return; } if (!I.jump || !this.scarf) return; const near = this.ph.ray(a.set(this.pos.x, this.pos.y + .3, this.pos.z), DOWN, 1.1); if (near && this.vel.y < 0) return; this.sail = 1e-4; this.buf = 0; this.emit({ t: 'sail' }); }
  touch(h) { const p = this.pos, v = this.vel, pl = this.plunge > .15, fall = Math.max(0, this.apex - h.p.y), tag = this.ph.tags[h.tag]; p.y = h.p.y; this.sail = 0; const imp = fall + (pl ? K.bonus : 0);
    if (tag && tag.drum) { const e = this.drumOf(tag.drum), hh = Math.min(e.cap, Math.max(2.6, fall + (pl ? 3.6 : 0))); v.y = Math.sqrt(2 * K.g * hh); this.state = 'air'; this.apex = p.y; this.plunge = 0; this.bounce = hh; this.tAir = 0; this.buf = 0; this.emit({ t: 'drum', id: tag.drum, h: hh, fall, plunge: pl }); return; }
    if (h.mover && h.mover.cloth) return this.onCloth(h.mover.cloth, h, fall, pl);
    v.y = 0; this.state = 'ground'; this.gnd = h; this.tGround = 0; this.sprung = false; this.plunge = 0; this.bounce = 0; this.co = K.coyote; if (imp > 7.5) this.land = pl && fall < 5 ? .16 : .3; this.emit({ t: 'land', h: imp, fall, plunge: pl, kind: h.kind, tag, p: p.clone(), mover: h.mover }); if (tag && tag.bell) this.emit({ t: 'strike', id: tag.bell, h: imp, plunge: pl }); }
  tryLedge(wx, wz, wl) { if (wl < .3) return; const p = this.pos, ph = this.ph, dx = wx / wl, dz = wz / wl; for (const d of [.36, .5, .64]) { a.set(p.x + dx * d, p.y + 2.02, p.z + dz * d); const h = ph.ray(a, DOWN, 1.5); if (!h || h.n.y < .75 || h.d < .02) continue; const up = h.p.y - p.y; if (up < .5) continue; if (ph.ray(tmp2.copy(h.p).setY(h.p.y + .08).clone(), UP, 1.15)) continue; const o = new V3(p.x, h.p.y - .14, p.z), w = ph.ray(o, new V3(dx, 0, dz), d + .4); let nx = -dx, nz = -dz, wp = null; if (w && Math.abs(w.n.y) < .5) { const l = Math.hypot(w.n.x, w.n.z); nx = w.n.x / l; nz = w.n.z / l; wp = w.p; } else wp = h.p.clone().sub(new V3(dx * .1, 0, dz * .1)); if (-(nx * dx + nz * dz) < .35) continue;
      const top = h.p.y, hp = new V3(wp.x + nx * .31, top - K.hangY, wp.z + nz * .31), to = new V3(wp.x - nx * .3, top, wp.z - nz * .3), chk = ph.ray(to.clone().setY(top + .5), DOWN, .8); if (!chk || chk.n.y < .7) continue; to.y = chk.p.y; this.vel.set(0, 0, 0); this.sail = 0; this.hang = { n: new V3(nx, 0, nz), top, p: hp, to, kind: h.kind, t: 0, mover: h.mover, from: p.clone(), low: up < 1.0 }; this.yaw = Math.atan2(-nx, -nz); this.plunge = 0; if (up < 1.0) { this.state = 'climb'; this.hang.dur = .24; this.emit({ t: 'vault' }); } else { this.state = 'hang'; this.emit({ t: 'grab' }); } return; } }
  doHang(dt, I, wl) { const h = this.hang, p = this.pos; h.t += dt; if (h.mover) { for (const q of [h.p, h.to, h.from]) q.addScaledVector(h.mover.vel, dt); h.top += h.mover.vel.y * dt; } p.lerp(h.p, 1 - Math.exp(-dt * 26)); this.apex = p.y; const b = this.ph.ray(new V3(h.to.x, h.top + .4, h.to.z), DOWN, .8); if (!b) { this.state = 'air'; this.hang = null; this.tAir = .2; return; }
    const to = wl > .2 ? -(I.x * h.n.x + I.z * h.n.z) / wl : 0; if (I.plunge || (to < -.6 && h.t > .25 && !I.jump)) { this.state = 'air'; this.hang = null; this.tAir = 1; this.vel.set(0, -1, 0); this.emit({ t: 'drop' }); return; } if (I.jump && to < -.3) { this.vel.set(h.n.x * 5.4, 8.2, h.n.z * 5.4); this.state = 'air'; this.hang = null; this.tAir = 0; this.buf = 0; this.yaw = Math.atan2(h.n.x, h.n.z); this.emit({ t: 'jump', run: 5 }); return; }
    if ((I.jump && h.t > .05) || (to > .3 && h.t > .16)) { this.state = 'climb'; h.t = 0; h.dur = .46; h.from = p.clone(); this.buf = 0; this.emit({ t: 'climb' }); } }
  doClimb(dt) { const h = this.hang, p = this.pos; h.t += dt; if (h.mover) for (const q of [h.p, h.to, h.from]) q.addScaledVector(h.mover.vel, dt); const t = Math.min(1, h.t / h.dur), e = x => x * x * (3 - 2 * x), y = e(Math.min(1, t / .72)), f = e(Math.max(0, (t - .42) / .58)); p.set(h.from.x + (h.to.x - h.from.x) * f, h.from.y + (h.to.y + .02 - h.from.y) * y, h.from.z + (h.to.z - h.from.z) * f); this.vel.set(0, 0, 0); this.apex = p.y; if (t >= 1) { const g = this.ground(.4, .3); this.hang = null; if (g) { this.state = 'ground'; this.gnd = g; p.y = g.p.y; this.co = K.coyote; const f = 2.6; this.vel.set(Math.sin(this.yaw) * f, 0, Math.cos(this.yaw) * f); } else { this.state = 'air'; this.tAir = 0; } } }
}
