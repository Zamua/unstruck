// THE MOON. Snow, stone ears, someone asleep, and a gong hung up for a moon.
import { lantern, echo, hush, PI } from '../build.js'; import { padBed } from './organparts.js'; import { terrace, stump, way, flight, earFoot, horn, pipe, hammock, heap, snowDisc, snowRect } from './moonparts.js'; const { sin, cos, atan2, hypot } = Math, D = PI / 180;
export function build(k) {
  const gold = (x, y, z, s = 2.7, yaw = 0) => echo(k, x, y, z, s, s, { yaw }), dark = (x, y, z, s = 2.6, yaw = 0) => hush(k, x, y, z, s, .5, s, { yaw }), key = (id, x, y, z, red, s, o = {}) => { k.ent({ t: 'key', id, ...(red ? { red: 1 } : {}), p: [x, y + .3, z], sx: s, sz: s, ...o }); padBed(k, x, y, z, s, s); };
  // 1. the ear. A stands at 0,0 and throws the song of a music box; he goes round it on what it lights, fifteen metres out
  const Y = 20, ear = (id, x, y, z, a0, done, len, o = {}) => { k.ent({ t: 'ear', id, p: [x, y, z], h: 1.55, r: 1.1, wide: .16, a0, done, len, ...o }); earFoot(k, x, y, z); };
  terrace(k, -1.4, Y, 0, 8.2, { stem: 5.2 }); lantern(k, -5.6, Y, -3.4, 'g0', PI / 2); k.ent({ t: 'spawn', p: [-6.2, Y, 1.2], yaw: PI / 2 }); k.ent({ t: 'box', id: 'box', p: [0, Y, 0] });
  const at = (f, r = 15) => [r * cos(f * D), r * sin(f * D)], HB = [18.9, 22.8, -12.4], aB = atan2(HB[2], HB[0]), B = [24.6, 21, -9]; ear('A', 0, Y, 0, 112 * D, aB, 26);
  way(k, at(96, 7.2), at(96, 16.4), Y, 2.6); [[80.4, 20.1], [65.3, 20.3], [50.2, 20.5]].forEach(([f, y]) => gold(at(f)[0], y, at(f)[1], 2.8, -f * D)); stump(k, at(35)[0], 20.7, at(35)[1], 1.75); [[19.6, 20.8], [4.8, 20.9], [-10, 21]].forEach(([f, y]) => gold(at(f)[0], y, at(f)[1], 2.8, -f * D));
  // B hears A, and lights her way over
  terrace(k, 23.5, 21, -9, 7.4, { stem: 4.4 }); const HC = [60.9, 19.4, 2.5], aC = atan2(HC[2] - B[2], HC[0] - B[0]); ear('B', ...B, 70 * D, aC, 42, { horn: 'HB', wide: .21 }); const e1 = horn(k, 'HB', 'A', ...HB, aB + PI, 21); pipe(k, [[e1.x, 21.12, e1.z], [23.2, 21.12, -10.4], [24.2, 21.12, -9.4]], .13, { n: 16, rings: [.4] });
  [[3.6, 20.5, -15.8, 4.4, .45], [11.9, 20.6, -20.5, 4.4, .35], [20.9, 20.7, -22.9, 4.4, .1]].forEach(q => gold(...q));
  // both of them send it on: over the gold bridge into the horn of the far ear
  [[9.7, 21], [14.3, 20.7], [18.9, 20.3], [23.5, 19.9]].forEach(([d, y]) => gold(B[0] + cos(aC) * d, y, B[2] + sin(aC) * d, 2.9, -aC));
  const Y1 = 15.5; terrace(k, 56.5, Y1, 0, 8.4, { stem: 5 }); lantern(k, 55, Y1, -4.6, 'g1', PI / 2);
  // 2. the great ear, and what stands only in the shadow of her wool
  const C = [88, Y1 + 1.25, 36]; k.ent({ t: 'greatear', id: 'C', p: C, r: 4.4, wide: 1.2, L: 58, horn: 'HC', area: [18.6, 35, 66, 99], curt: [88, Y1 + 8.2, 35.2] });
  terrace(k, C[0], C[1] - 5.2, C[2] + .7, 3.4, { stem: 1.9, drop: 4 }); const e2 = horn(k, 'HC', 'B', ...HC, aC + PI, Y1); pipe(k, [[e2.x, Y1 + .1, e2.z], [e2.x + .4, Y1 - 2.6, e2.z + 5], [68, Y1 - 3.4, 30], [80, Y1 - 1.4, 43.5], [88, Y1 + 1.2, 43.4]], .26, { n: 60, rings: [.18, .36, .54, .72, .9], posts: [.3, .45, .6, .75, .9] });
  way(k, [60.4, 6.6], [60.4, 23.3], Y1, 2.6); way(k, [59.2, 22], [88.4, 22], Y1, 2.6); way(k, [87.1, 23.2], [87.1, 27.2], Y1 + .3, 2.4); way(k, [87.1, 27.1], [87.1, 31.0], Y1 + .6, 2.4); way(k, [85.8, 32.1], [95.4, 32.1], Y1 + .6, 2.4);
  [[67.0, .1, 3.4], [70.6, .2, 6], [74.2, .2, 8], [77.9, .2, 8], [81.4, .1, 8]].forEach(([x, y, z]) => dark(x, Y1 + y, z)); stump(k, 85.3, Y1, 8, 1.9);
  const Y2 = 20; [[81.9, 16.8, 5.4], [84.6, 18.1, 3.6], [87.8, 19.2, 5.6]].forEach(q => dark(...q)); stump(k, 91.6, Y2, 7.6, 1.95); [95.6, 99.4, 103.2, 107, 110.6].forEach((x, i) => dark(x, Y2 + .1 + (i % 2) * .15, 7.6)); terrace(k, 120, Y2, 7, 7.8, { stem: 4.6 }); lantern(k, 121.4, Y2, 3, 'g2', PI / 2); key('kf', 116.6, Y2, 11.2, 1, 2.4);
  [[100.4, 17.1, 28.6], [105.2, 18, 24.4], [109.6, 18.9, 19.6], [113.2, 19.6, 15.2]].forEach(q => dark(...q));
  // 3. the one who sleeps
  gold(131.7, 20.1, 4.6); gold(135.7, 20.2, 3); stump(k, 139.8, 20.2, 1.6, 1.7); dark(143.7, 20.3, 1); dark(147.6, 20.3, .4); stump(k, 152.4, 20.2, 0, 2.6);
  k.ent({ t: 'sleeper', id: 'Z', p: [186, -30, -20], yaw: -.9273, s: .5, mouth: [176.2, 18.4, -12.6], nose: [175.9, 20.8, -12.4], ear: [177.1, 23, -20.6], R: 52, far: 62, gustAt: [173.6, 18.6, -10.7], gustH: 23 });
  [[158.5, 19.9, -3.1], [163.4, 19.5, -5.5], [168.3, 19, -8]].forEach(q => dark(...q, 2.6, .47)); stump(k, 173.6, 18.6, -10.7, 1.75, { stem: .8 });
  [[155.6, 20.4, -4.7], [158.1, 20.5, -8.5]].forEach(q => gold(...q, 2.6, .9)); stump(k, 161, 20.5, -12.6, 1.6); gold(163.8, 20.4, -16.6, 2.6, .9); stump(k, 166.4, 20.4, -20.6, 1.5, { stem: .8 }); gold(169.6, 20.2, -24, 2.4, .7); heap(k, 174.6, 20, -27, 2.5);
  [[178.8, 21.3, -30.8], [183, 22.7, -32.8], [187.4, 24.1, -32], [191.2, 25.5, -29.1], [194.4, 26.9, -25.2], [197.4, 28.2, -21.2], [200.2, 29.3, -17.0]].forEach(([x, y, z], i) => gold(x, y, z, 2.6, [.7, .3, -.2, -.6, -.9, -.9, -.9][i])); stump(k, 183.5, 34, 7.4, 2, { stem: .8 });
  for (const [x, y, z, r, h] of [[178.7, 33, -14.8, 5.5, 18], [177.8, 38, -14.4, 3.4, 6], [173.8, 18.4, -29.5, 3.6, 12], [189.5, 18.6, -8.4, 5.2, 12], [186, 22.6, -20, 5.6, 16]]) k.colCyl(x, y, z, r, h, 'solid', 0, 14);
  const Y3 = 30, Z = -5; terrace(k, 207, Y3, Z, 9, { stem: 3, sx: 2.4 }); lantern(k, 205.4, Y3, -9.4, 'g3', PI / 2);
  // 4. up to the moon
  const G = [275.6, 56, Z], Y4 = 34; flight(k, 215.4, Y3, Z, PI / 2, 3.6, 20, .2, 1.34, { deep: 1.2 }); way(k, [216.2, Z], [242.4, Z], Y3 - .9, 3.4, { snow: 0 }); way(k, [242, Z], [272.2, Z], Y4, 4.4); k.ent({ t: 'gong', id: 'moon', p: G, R: 26, snow: 27.5 });
  key('ml', 270.9, Y4, Z - 1.12, 0, 2.0, { dip: .16 }); key('mr', 270.9, Y4, Z + 1.12, 0, 2.0, { dip: .16 }); terrace(k, 275.4, 27.5, Z, 8.2, { stem: 4, snow: .2 }); flight(k, 270, 27.5, Z - 3.8, -PI / 2, 2.6, 16, 6.5 / 16, .62, { deep: 3 }); way(k, [257.2, Z - 3.8], [260, Z - 3.8], Y4, 2.8);
  const Q = [259, 9]; way(k, [259, Z + 2.1], [259, Z + 5.4], Y4, 5); for (let i = 0; i < 14; i++) { const a = (i * 36 - 90) * D, x = Q[0] + 6.3 * cos(a), z = Q[1] + 6.3 * sin(a), y = Y4 + 1.4 + 1.42 * i; (i % 2 ? dark : gold)(x, y, z, 2.5, -a); }
  const T = Y4 + 1.4 + 1.42 * 13 + 1.1; terrace(k, Q[0], T, Q[1], 3.5, { stem: 1.5 }); hammock(k, Q[0], T, Q[1], 'p'); lantern(k, Q[0] - 2.2, T, Q[1], 'g4', PI / 2); k.ent({ t: 'seat', id: 'end', p: [Q[0], T, Q[1]], yaw: PI / 2 });
}
