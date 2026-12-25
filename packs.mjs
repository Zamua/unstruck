// Which small files travel together (build.mjs). hostthis stores files up to 1 MiB again with every release and larger ones only once, so nothing small stays by itself: what a place wants at the same time lies in one file, and src/assets.js takes the pieces out.
const GROUPS = {
  start: 'tex/noise.png maps/* snd/title snd/wake snd/fall snd/sing', low: 'tex/a512 tex/c512', lowsolo: 'tex/ice512 tex/canyon512',
  tower: 'snd/z0 snd/z2', towerend: 'snd/lift snd/end snd/credits', undertone: 'snd/z16 snd/z17', undertoneend: 'snd/z18 snd/z19 snd/undertoneend', ice: 'snd/z26 snd/iceend', sand: 'snd/z32 snd/z33', sandend: 'snd/z34 snd/z35 snd/sandend', canyon: 'snd/canyonend end/*',
  organ: 'tex/organ1024 tex/organ512 snd/z8', strings: 'tex/strings1024 tex/strings512 snd/z9', rain: 'tex/rain1024 tex/rain512 snd/z11', moon: 'tex/moon1024 tex/moon512 snd/z10 snd/goodnight',
}, MIN = 1048576 + 4096;
export function plan(files) {
  const packs = [], taken = new Set(); for (const g in GROUPS) { const L = GROUPS[g].split(' ').flatMap(q => Object.keys(files).filter(k => q.endsWith('*') ? k.startsWith(q.slice(0, -1)) : k === q || k.replace(/\.\w+$/, '') === q)).filter(k => !taken.has(k)); if (!L.length) continue; for (const k of L) taken.add(k); packs.push([g, L]); const n = L.reduce((a, k) => a + files[k].length, 0); if (n < MIN) console.log(`packs.mjs: ${g} has only ${n} bytes, hostthis will store it again with every release`); }
  for (const k in files) if (!taken.has(k) && files[k].length <= 1048576) console.log(`packs.mjs: ${k} is small and has no group, hostthis will store it again with every release`); return packs;
}
