// In the page, for dev/s/solo.mjs: the scripted solutions of a solo map played in the real game
import * as THREE from 'three'; import { U } from '../src/gl.js'; import { Bot } from './bot.mjs'; import { TESTS as sand } from './solo-sand.mjs'; import { TESTS as ice } from './solo-ice.mjs'; import { TESTS as undertone } from './solo-undertone.mjs';
const T = { sand, ice, undertone }; window.THREE = THREE; window.U = U; window.v3 = (...a) => new THREE.Vector3(...a);
window.look = (c, l, f = 52) => { const C = R.cam; C.position.set(...c); C.fov = f; C.updateProjectionMatrix(); C.up.set(0, 1, 0); C.lookAt(...l); U.uCam.value.copy(C.position); R.frame(v3(...l)); return document.querySelector('#c').toDataURL('image/jpeg', .92); };
window.snap = () => { shot(); return document.querySelector('#c').toDataURL('image/jpeg', .92); };
// f(k, sim) is called after every sixtieth of a second
window.act = (name, f) => { const [, st, run] = T[__g.place.id].find(t => t[0].startsWith(name)), g = __g; if (typeof st === 'string') g.goto(st); const b = new Bot(-1, st, g.sim); g.snapCam(); let J = null, k = 0; g.auto = () => J || {}; b.tick = (x = 0, z = 0, jump = false, held = false, plunge = false) => { if (b.fell) return; J = { x, z, jump, held, plunge }; g.update(1 / 60); f && f(k++, g.sim); if (k > 9000) throw new Error('long'); }; b.run(.3); let r; try { r = run(b); } catch (e) { r = e.message; } g.auto = null; return [b.fell ? 'FELL' : '', b.fail || '', typeof r === 'string' ? r : '', b.lp()].join(' '); };
window.ready2 = 1;
