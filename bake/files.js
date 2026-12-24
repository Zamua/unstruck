// where the baked world of a place is kept, and how it travels: one file with the length of the list of things, the list itself, and then all the numbers
import fs from 'fs'; import zlib from 'zlib';
export const baked = id => id === 'tower' ? { meta: 'src/world.json', bin: 'public/world.bin.gz' } : { meta: `public/w/${id}.json`, bin: `public/w/${id}.bin.gz` };
export function pack(id) { const f = baked(id), m = Buffer.from(JSON.stringify(JSON.parse(fs.readFileSync(f.meta)))), n = Buffer.alloc(4), pad = Buffer.alloc((4 - m.length % 4) % 4, 32); n.writeUInt32LE(m.length + pad.length); return zlib.gzipSync(Buffer.concat([n, m, pad, zlib.gunzipSync(fs.readFileSync(f.bin))]), { level: 9 }); }
