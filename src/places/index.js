// Every place of the game, in order, as plain data: the bakers, the loader, the saves and the menus read it. What a place does and looks like is in the module that load() brings.
//  id       names its files: public/w/<id>.json and .bin.gz (baked), public/tex/<id>*.webp (its own textures)
//  camp     'solo' or 'duet';  rec: the record in the saves that keeps its progress (Duet has one for every game with a friend instead, see saves.js)
//  live     false: it is not in the build, unless one asks for everything (node build.mjs --all)
//  zones    light and air by zone number. A place has numbers of its own, eight in a row for a map: the shader reads how awake a zone is at number & 7
//             tower 0-6, belfry 7, organ 8, strings 9, moon 10, rain 11, undertone 16-23, ice 24-31, sand 32-39, canyon 40-47
//             az, el, sun …: the light;  wind, gale: how it moves grass and cloth, and how loud it is;  loop: [public/snd/<name>.mp3, its length in seconds, how loud]
//  extra    a file of its own besides (public/<name>, .dat for .bin.gz)
//  slots    up to three texture layers of its own, which become layers 13, 14 and 15 (bake/slots/<id>.py draws them, bake/pack.py <id> packs them)
//  tiles    how many metres one tile of each of them covers, [across, up]
//  common   GLSL for every shader (uniforms and functions);  uniforms: what goes with it
//  surf     GLSL in the surface shader once alb, rough, metal, mask and N are known, before the light;  shade: once the shadow sh is known;  lit: after the light, once c is the lit colour
//  air      GLSL that takes the place of air(col, p), what lies between the eye and a point, and of skyAir(col, dir) for the sky
import tower from './tower.js'; import undertone from './undertone.js'; import ice from './ice.js'; import sand from './sand.js'; import canyon from './canyon.js'; import belfry from './belfry.js'; import organ from './organ.js'; import strings from './strings.js'; import rain from './rain.js'; import moon from './moon.js';
export const PLACES = [tower, undertone, ice, sand, canyon, belfry, organ, strings, rain, moon].filter(Boolean); // the build leaves out what is not live
/* global __ALL */
const ALL = typeof __ALL === 'undefined' || __ALL; // node build.mjs --all, and the bakers
export const place = id => PLACES.find(p => p.id === id && (p.live || ALL)), camp = c => PLACES.filter(p => p.camp === c && (p.live || ALL));
