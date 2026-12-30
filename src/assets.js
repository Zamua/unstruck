// Heavy files have names made from what is in them, so an update only brings what is new. build.mjs writes the lists. Small ones travel together (packs.mjs): FILES[n] is then [which pack, from, length].
/* global __FILES, __SIZES, __PACKS, __PARTS */
export const FILES = typeof __FILES !== 'undefined' ? __FILES : {}, SIZES = typeof __SIZES !== 'undefined' ? __SIZES : {}, PACKS = typeof __PACKS !== 'undefined' ? __PACKS : []; const url = f => new URL('../a/' + f, import.meta.url).href, type = n => n.endsWith('.webp') ? 'image/webp' : n.endsWith('.png') ? 'image/png' : 'audio/mpeg';
// the address of a file that is not in a pack
export const asset = n => url(FILES[n] || n);
// the addresses of a file that may come in parts
const PARTS = typeof __PARTS !== 'undefined' ? __PARTS : {}; export const assets = n => (PARTS[FILES[n]] || [FILES[n] || n]).map(url);
// a pack stays at hand for half a minute after the last piece was taken out of it
const open = new Map(), bring = async (f, n) => { const r = await fetch(url(f)); if (!r.ok) throw new Error(f + ' ' + r.status); const b = await r.blob(); if (n && b.size !== n) throw new Error(f + ' is cut short'); return b; };
const pack = i => { let e = open.get(i); if (!e) { e = { q: bring(...PACKS[i]) }; open.set(i, e); e.q.catch(() => open.delete(i)); } const rest = () => { clearTimeout(e.t); e.t = setTimeout(() => open.delete(i), 3e4); }; e.q.then(rest, () => { }); return e.q; };
// any file as a blob, wherever it lies
export const grab = async n => { const a = FILES[n]; return Array.isArray(a) ? (await pack(a[0])).slice(a[1], a[1] + a[2], type(n)) : bring(a || n); };
// and as a picture for the page or for a texture
export const picture = async (n, im = new Image()) => { const u = URL.createObjectURL(await grab(n)); try { await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(new Error(n)); im.src = u; }); } finally { URL.revokeObjectURL(u); } return im; };
