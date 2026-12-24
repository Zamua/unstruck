// Light and air of every zone of every place, by number. Plain data: used by the light baker, the renderer and the audio.
import { PLACES } from './places/index.js';
const dir = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return { x: Math.sin(a) * Math.cos(e), y: Math.sin(e), z: Math.cos(a) * Math.cos(e), isVector3: true }; };
export const ZONES = [], SUNS = []; for (const p of PLACES) for (const z in p.zones) { ZONES[z] = p.zones[z]; SUNS[z] = dir(p.zones[z].az, p.zones[z].el); }
