// node dev/z.mjs name WxH "zone|cx,cy,cz|lx,ly,lz[|extra query]" ... : contact sheet of shots given in a zone's own coordinates
import { frameOf } from './frames.mjs'; import { spawn } from 'child_process'; import fs from 'fs'; const [, , name, sz, ...L] = process.argv; const [w, h] = sz.split('x').map(Number);
const args = L.map((q, i) => { const [z, c, l, x] = q.split('|'), f = frameOf(+z), W = s => f.out(...s.split(',').map(Number)).map(v => v.toFixed(2)).join(','); const env = z === '0' ? 0 : z; return `c=${W(c)}&l=${W(l)}&e=${env}&h=${W(l)}${x ? '&' + x.replace(/@([\-\d.,]+)/, (_, s) => { const [a, b, d, r] = s.split(','); return W(`${a},${b},${d}`) + ',' + r; }) : ''}::out/_${name}${i}.jpg::${sz}`; });
const p = spawn('node', ['dev/shot.mjs', ...args], { stdio: ['ignore', 'pipe', 'pipe'] }); let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); p.on('close', () => { console.log(o.split('\n').filter(l => /ERR|rror|warn/i.test(l) && !/404/.test(l)).slice(0, 5).join('\n')); const cols = L.length > 4 ? 3 : 2; spawn('python3', ['-c', `
from PIL import Image
n=${L.length};c=${cols};w,h=${w},${h}
S=Image.new('RGB',(c*w,-(-n//c)*h))
for i in range(n): S.paste(Image.open(f'out/_${name}{i}.jpg'),((i%c)*w,(i//c)*h))
S.save('out/${name}.jpg',quality=86)`], { stdio: 'inherit' }).on('close', () => { for (let i = 0; i < L.length; i++) fs.rmSync(`out/_${name}${i}.jpg`); console.log('out/' + name + '.jpg'); }); });
