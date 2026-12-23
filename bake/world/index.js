import { Kit } from '../kit.js'; import { DRESS } from './dress.js'; import { pier, rib, PI } from '../build.js';
import z0 from './z0.js'; import z1 from './z1.js';
export const H = [0, 6, 34, 66, 102, 134], RAD = 70;
export const frame = (k, zi, fn) => { k.zone = zi; k.push(0, 0, 0, (zi - 1) * PI / 2); k.push(0, H[zi], RAD); fn(k); k.pop(); k.pop(); k.zone = 0; };
const mods = { 0: z0, 1: z1 };
for (const i of [2, 3, 4, 5]) try { mods[i] = (await import(`./z${i}.js`)).default; } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }
export function buildWorld(only) {
  const k = new Kit(), S = 70;
  const has = i => !only || only.includes(i);
  k.zone = 6; // the tower itself, and the stone crown over it
  pier(k, -S, S, 30, -58, 130, { seed: 1, decay: .3 }); pier(k, S, S, 30, -58, 124, { seed: 2 }); pier(k, S, -S, 30, -58, 128, { seed: 3 }); pier(k, -S, -S, 30, -58, 146, { seed: 4 });
  rib(k, S, S, 118, 179.4); rib(k, S, -S, 122, 179.4); rib(k, -S, -S, 140, 179.4); rib(k, -S, S, 124, 179.4, 0, .34); rib(k, -S, S, 124, 179.4, .82, 1);
  k.lathe(0, 183.6, 0, [[3.3, -3], [6.9, -3], [7.1, -2.6], [7.1, -.7], [7.7, -.5], [7.7, -.02], [7.6, 0]], { seg: 56, m: 8, uvs: 1.4 }); k.lathe(0, 183.6, 0, [[7.6, 0], [5.4, 0], [3.35, 0], [3.2, -.1], [3.2, -2.9], [3.3, -3]], { seg: 56, m: 3 });
  k.zone = 0; mods[0](k);
  for (const i of [1, 2, 3, 4, 5]) if (mods[i] && has(i)) frame(k, i, q => { mods[i](q); DRESS[i](q); });
  return k;
}
