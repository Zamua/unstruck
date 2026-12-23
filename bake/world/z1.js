// HUM. Dawn. The first bells: how far you fall is how far it reaches.
import { arcade, viaduct, parapet, floorBell, lantern, echo, PI, tree, perch, mural } from '../build.js'; import { noise } from '../kit.js';
export default function (k) {
  // --- inner arcade, looking in at the great bell
  arcade(k, -52, 52, -1, -1, { n: 9, spring: 7, d: 2.8, gone: i => i === 3 || i === 4 || i === 8, seed: 2 });
  // --- arrival terrace
  k.plat(-52, 0, 12, 20, 22, { d: 50 }); k.grass(-54, .02, 14, 15, 17, 11); lantern(k, -47.5, 0, 6.5, 'c1');
  k.column(-59, 0, 20, .8, 9); k.column(-52.5, 0, 20.5, .8, 9, { broken: .55 }); k.column(-46, 0, 20.5, .8, 9, { broken: .82 }); k.box(-55.7, 10.2, 20.2, 8, 1.1, 1.9, { m: [8, 1, 1], b: .08, rz: -.03 }); k.rubble(-49, 0, 19, 2.5, 9, { s: 1.1 }); tree(k, -53.6, 0, 4.6, 1.15);
  // P1: the first bell sits in the way
  viaduct(k, 0, .1, 0, .1, { rail: false, d: 1 });
  k.at(-42, 0, 10, PI / 2, () => { k.box(0, -1.5, 1.2, 6, .8, 4.4, { m: [1, 3], sub: 1.4 }); k.box(0, -2.2, 1.2, 5, 60, 3.4, { m: 0, sub: 3 }); parapet(k, -.8, 3.3, -1.5, 2.7, .5); });
  floorBell(k, -40.6, -1.42, 10, 1.45, 'b1', { block: false });
  echo(k, -35.4, -1.1, 10, 2.8, 3.6); echo(k, -31.4, -.6, 10, 2.8, 3.6);
  // --- second terrace
  k.at(-20.5, 0, 11, 0, () => { k.plat(0, 0, 0, 15, 15, { d: 50 }); k.grass(-1, .02, -3, 11, 7, 10, { fl: .1 }); k.grass(-2, .02, 5, 9, 4, 8); }); lantern(k, -25, 0, 14.6, 'c2'); k.column(-26.6, 0, 5, .75, 8.4); k.column(-20, 0, 4.6, .75, 8.4, { broken: .4 }); tree(k, -18.5, 0, 16.4, .9);
  floorBell(k, -15.4, .02, 10.4, 1.7, 'b2');
  // P2: plunge
  [[-10.4, 0], [-6.2, -.2], [-2, .3], [2.1, .1]].forEach(([x, y], i) => echo(k, x, y, 10.4 + [0, .5, -.3, 0][i], 2.7, 3.4));
  // --- third terrace: a tower to jump from
  k.plat(13.5, 0, 11, 18, 18, { d: 50 }); k.grass(10, .02, 15.5, 11, 8, 11, { fl: .1 }); k.grass(15, .02, 5, 11, 6, 8); lantern(k, 6.6, 0, 6, 'c3');
  floorBell(k, 14.6, .02, 9.6, 2, 'b3');
  k.box(10.2, 1.9, 17.4, 3.4, 2, 3, { m: [0, 3], n: .06 }); k.box(13.6, 3.6, 17.6, 3.4, 3.8, 3.2, { m: [0, 3], n: .06 }); k.box(16.6, 5.4, 14.6, 4, 5.6, 5.4, { m: [0, 3], n: .06, sub: 1.6 }); k.box(16.6, 4.4, 14.6, 4.5, .5, 5.9, { m: 1, b: .15 }); k.grass(16.6, 5.42, 14.6, 3.4, 4.6, 14); k.rubble(8.4, 0, 18, 1.4, 6);
  k.box(16.4, .0, 12, .1, .1, .1, { col: false });
  [[25.2, 1.4], [29.4, 2.7], [33.4, 4], [37.2, 5.3]].forEach(([x, y], i) => echo(k, x, y, 10 + [0, .8, .4, 0][i], 2.7, 3.2));
  // a memory of something further out, only reached by a very big sound
  // --- fourth terrace and the climb
  k.plat(48.5, 6, 8.5, 17, 15.4, { d: 56 }); k.grass(44, 6.02, 6, 7, 9, 11, { fl: .1 }); lantern(k, 42.4, 6, 4.4, 'c4'); tree(k, 41.6, 6, 14.4, 1.1);
  floorBell(k, 43.8, 6.02, 11.6, 1.6, 'b4');
  k.box(50.3, 20, 8, 7, 14.2, 7, { m: [0, 3], n: .08, sub: 2.2 }); k.cornice(50.3, 19.9, 8, 7, 7, { s: .6 }); k.box(50.3, 8, 8, 7.7, 2.1, 7.7, { m: 1, b: .2 }); for (const s of [-1, 1]) k.box(50.3 + s * 2.4, 18.9, 11.6, .9, 11, .5, { m: 1, b: .1, col: false }); k.arch(50.3, 14.6, 11.6, 3.6, .5, .5, { n: 9, col: false });
  echo(k, 45.4, 7.9, 8.6, 2.1, 2.1, { thin: 1 }); echo(k, 45.4, 9.7, 5, 2.1, 2.1, { thin: 1 }); echo(k, 46, 11.4, 1.7, 2.2, 2.1, { thin: 1 });
  k.box(50.6, 13, 2.7, 4.8, .6, 3.7, { m: [1, 3], b: .12 }); k.box(50.6, 12.4, 3.6, 3.8, 1.2, 2, { m: 1, b: .3 }); floorBell(k, 51.2, 13.02, 2.5, 1.15, 'b5', { block: false });
  echo(k, 46.6, 14.7, .9, 2.2, 2.1, { thin: 1 }); echo(k, 44.8, 16.4, 4, 2.1, 2.1, { thin: 1 }); echo(k, 44.8, 18.2, 7.8, 2.1, 2.3, { thin: 1 });
  k.grass(50.3, 20.02, 8, 5, 5, 10); k.box(51.6, 20.35, 12.4, 1.7, .5, 7.2, { m: [1, 3], b: .08, rx: -.02 }); k.box(51.6, 19.8, 11.8, .9, .9, 2, { m: 1, b: .3 });
  // --- the first voice
  k.cyl(52.6, 4.6, 24.4, 7.4, 1.6, { m: [1, 3], seg: 48 }); k.cyl(52.6, 3.2, 24.4, 6.6, 55, { m: 0, seg: 36, vsub: 5 }); k.cyl(52.6, 3.4, 24.4, 7.1, .8, { m: 8, seg: 48, col: false }); floorBell(k, 52.6, 4.7, 24.4, 3.6, 'm1', { master: 1, need: 11 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .35; if (i === 4 || i === 5 || i === 1) continue; k.column(52.6 + Math.sin(a) * 6.5, 4.6, 24.4 + Math.cos(a) * 6.5, .42, 4.6, { broken: [1, .5, .8, .3, 1, .6, .4, .9, .7][i], fl: 10 }); }
  k.ent({ t: 'hand', id: 'h1', p: [-20, 4.9, 4.6] }); echo(k, 29.6, 3.3, 15.6, 2.3, 2.3); k.ent({ t: 'hand', id: 'h2', p: [29.6, 4.5, 15.6] });
  k.ent({ t: 'dock', id: 'd0a', p: [64.90, 4.55, 40.41], y: -0.15 }); mural(k, -55, 0, 21.6, PI * .86, 0);
  k.ent({ t: 'hint', p: [-15.4, 0, 10.4], n: 2, r: 4.5 });
  perch(k, 'c1', [[-46, 9.9, 20.5], [-40.4, .1, 13], [-31.4, 0, 12.6], [-25, 0, 12]]); perch(k, 'c2', [[-15.4, .1, 13.6], [-2, .9, 13], [5.6, 0, 9]]); perch(k, 'c3', [[13.6, 3.6, 18.6], [16.6, 5.5, 13.4], [14.6, .1, 6.6], [33.4, 4.6, 13], [41.4, 6, 9]]); perch(k, 'c4', [[43.8, 6.1, 14], [51.2, 13.1, 4], [51.6, 20.4, 15.6], [52.6, 4.7, 29]]);
}
