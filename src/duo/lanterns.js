// The lanterns of all of Duet's places in one row, and which place comes after which
import { camp } from '../places/index.js';
export const DUET = camp('duet'), LANTERNS = DUET.flatMap(p => p.lanterns), homeOf = id => DUET.find(p => p.lanterns.includes(id)), nextOf = p => DUET[DUET.indexOf(p) + 1], lastOf = p => p.lanterns[p.lanterns.length - 1], at = id => Math.max(0, LANTERNS.indexOf(id));
const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'];
export const which = id => { const p = homeOf(id), i = p.lanterns.indexOf(id); return !i ? '' : id === lastOf(p) ? 'last' : ORD[i]; };
// where a save goes on: at its lantern, or in the next place once the last lantern of one is lit. '': everything is done, or nothing yet
export const goOn = save => { const c = save?.check, p = c && homeOf(c); if (!p) return ''; if (c !== lastOf(p)) return c === LANTERNS[0] ? '' : c; const n = nextOf(p); return n ? n.lanterns[0] : ''; };
// the places somebody has been to, or could walk into
export const reached = save => { const d = new Set([...(save?.done || []), save?.check]); return DUET.filter((p, i) => !i || d.has(lastOf(DUET[i - 1])) || p.lanterns.some(l => d.has(l))); };
