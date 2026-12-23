// The world of the Duet campaign. Its first place is the belfry
import { Kit } from '../kit.js'; import { belfry } from './belfry.js';
export function buildWorld() { const k = new Kit(); k.zone = 7; belfry(k); return k; }
