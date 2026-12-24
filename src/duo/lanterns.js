// The lanterns of all of Duet's places in one row, and which place comes after which
import { camp } from '../places/index.js';
export const DUET = camp('duet'), LANTERNS = DUET.flatMap(p => p.lanterns), homeOf = id => DUET.find(p => p.lanterns.includes(id)), nextOf = p => DUET[DUET.indexOf(p) + 1], lastOf = p => p.lanterns[p.lanterns.length - 1], at = id => Math.max(0, LANTERNS.indexOf(id));
const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'];
export const which = id => { const p = homeOf(id), i = p.lanterns.indexOf(id); return !i ? '' : id === lastOf(p) ? 'last' : ORD[i]; };
const cap = t => t[0].toUpperCase() + t.slice(1);
// a lantern in words: 'the organ, third lantern'
export const say = id => { if (!id) return 'the start'; const p = homeOf(id), w = which(id); return p.name.toLowerCase() + (w ? `, ${w} lantern` : ''); }, Say = id => cap(say(id));
// where a save goes on: at its lantern, or in the next place once the last lantern of one is lit. '': everything is done, or nothing yet
export const goOn = save => { const c = save?.check, p = c && homeOf(c); if (!p) return ''; if (c !== lastOf(p)) return c === LANTERNS[0] ? '' : c; const n = nextOf(p); return n ? n.lanterns[0] : ''; };
// a save on the list: where it goes on, or that all of it is done
export const stand = save => save?.check === LANTERNS[LANTERNS.length - 1] ? 'Finished' : Say(goOn(save) || save?.check && homeOf(save.check)?.lanterns[0]);
// how long ago, as one says it
export const ago = (t, now = Date.now()) => { const m = Math.floor((now - t) / 6e4), D = x => new Date(x).setHours(0, 0, 0, 0), d = Math.round((D(now) - D(t)) / 864e5), f = o => new Date(t).toLocaleDateString('en-US', o); return m < 2 ? 'Just now' : m < 60 ? m + ' min ago' : d < 1 ? 'Today' : d < 2 ? 'Yesterday' : d < 7 ? f({ weekday: 'long' }) : f({ month: 'short', day: 'numeric', ...(new Date(t).getFullYear() === new Date(now).getFullYear() ? {} : { year: 'numeric' }) }); };
