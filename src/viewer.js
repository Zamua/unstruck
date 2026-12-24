// dev viewer: ?place=id&c=x,y,z&l=x,y,z&e=zone&w=x,y,z,r
import * as THREE from 'three'; import { Render, QUALITY } from './render.js'; import { U } from './gl.js'; import { bring } from './load.js'; import { place } from './places/index.js';
const Q = new URLSearchParams(location.search), v = (k, d) => (Q.get(k) || d).split(',').map(Number);
const cv = document.querySelector('canvas'), R = new Render(cv, { ...QUALITY.high, ...(Q.get('lo') ? QUALITY.mid : {}) }); 
const [, got] = await Promise.all([R.load(), bring(R, place(Q.get('place') || 'tower'))]), { meta, buf } = got; R.enter(got.place, meta, buf, got.slots); window.R = R; window.U = U;
try { const m = await import('./extras.js'); m.addExtras && await m.addExtras(R, meta, buf); } catch (e) { console.warn(e.stack); }
R.size(innerWidth, innerHeight, 1); const [e, e2, t] = v('e', Object.keys(got.place.zones)[0] || '1'); R.setEnv(e, e2 ?? e, t || 0); U.uTime.value = +(Q.get('t') || 10); R.cam.position.set(...v('c', '0,30,120')); R.cam.fov = +(Q.get('f') || 52); R.cam.updateProjectionMatrix(); R.cam.lookAt(...v('l', '0,20,0')); if (Q.get('w')) { const w = v('w', ''); U.uWave.value[0].set(...w); } if (Q.get('h')) U.uHero.value.set(...v('h', ''), 0); if (Q.get('aw')) U.uAwake.value.fill(+Q.get('aw'));
const F = Q.get('fo') ? new THREE.Vector3(...v('fo')) : R.cam.position.clone().add(R.cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(26)); R.frame(F); console.log('info', JSON.stringify(R.r.info.render), R.r.info.programs.length); document.title = 'ready';
