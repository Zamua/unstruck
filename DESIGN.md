# UNSTRUCK (contains every spoiler)
Third-person 3D jumping puzzle game. You are a small bronze figure who wakes inside a colossal fallen bell, in a world that went silent.
**One rule: how you land drives the world.** Landing on a bell rings it. The farther you fell, the bigger and longer its sound. Echo stones exist only inside sound.
One button: jump; press again in the air to plunge (heavier landing).

Movements (named after the five partials of a bell), climbing anticlockwise round a ruined tower:
0 wake inside the great bell, out through its crack. 1 HUM dawn: bells, height = reach. 2 PRIME morning: answering bells, rope toggle. 3 TIERCE storm afternoon: drums give back your fall. 4 QUINT night: hush stone exists only in silence; being quiet matters. 5 NOMINAL dawn above the clouds: everything together.
Each movement ends with a long fall onto a master bell, which wakes one of four mountain-sized Ringers; its palm lifts you to the next.
Story, wordless, in murals: the Ringers cast the bell; a small figure hung inside it; the rope broke; the bell fell; everything slept.
**Twist:** you are the bell's clapper. The last act is to step off the summit and fall the whole tower you climbed, through the crown of the great bell, and strike it. The wave wakes the world. Credits: you hang in the bell and swing it yourself.
Secrets: 12 handbells, which hang on your cape hem and jingle; each adds a note to the ending. A white bird perches where you need to go next (the only hint system).

# DUET (the campaign for two, online)
Clap (bronze, loud: every landing makes sound, plunges) and Hush (blue wool, round bobble hat, silent: glides under a scarf, stills what it touches). Gold stones stand only inside sound, dark ones only outside it, so one's ground is the other's gap. Every puzzle must make sense physically and as sound. No fail for the pair: one falls, only that one goes back; a lantern lights when both stand at it.
First place, the BELFRY (lanterns d0 to d6): 1 ring and run; 2 the restless bell (Hush holds it still until a stake stops its hammer); 3 carry the bell (Hush holds a hand bell, only Clap can ring it); 4 the lift; 5 catch me (scarf tied as a hammock); 6 the great bell and the golden stair, then the two sit on the edge and look at the organ, the next place.
Files: `src/duo/` sim.js (rules, no graphics), net.js (room, relay, direct line), pair.js (lobby and protocol), game.js (stage, scenes), gfx.js, sound.js, felt.js (Hush); world `bake/duet/`, baked with `node bake/bake.mjs --duet` into `public/duet.bin.gz` and `src/duo/duet.json`; music `bake/music.py` z7.
How two games agree: each simulates its own hero and what that hero touches; 20 states a second, and numbered messages for what must arrive. Whoever made the link decides who is who and sends `go`. VER in pair.js must go up when messages change.
Tests: `node dev/duo.mjs` (rules, 1 min), `DIST=dist node dev/duonet.mjs [relay] [name]` (two browsers: invite, reload, swap, leave, another tab, broken line; `level` plays everything, 2.5 min), `dev/s/duoui.mjs` (screens), `dev/s/duofilm.mjs` (contact sheets), `node dev/aud.mjs duo` (loudness), `node dev/hushseam.mjs` (Hush's cape), `node dev/devices.mjs` (saves on two devices, 8 min).

Lift rules (after the user got stuck there, 2026-12-23): the ball goes at the first touch of either player, onto the pan that hangs higher, from any height; it is solid, and pushes people out of its lane while it rolls. Whoever is alone on the running lift sinks, so the empty pan still reaches the ledge. Two flags in the players' colours, a slow rocking and light from the empty pan say that it is for two. Test: `node dev/duolift.mjs`, pictures `dev/s/duolift.mjs`, `dev/s/duoball.mjs`.
Screen size: `src/glass.js` (home screen apps on an iPhone Duo get a window 82 px short; WebKit bugs 313800 and 336512). `view` is the size of the picture, `--x` the uncounted foot. Test: `dev/s/glass.mjs`.
Join codes: `src/duo/code.js` (hostthis docs/GAME-INVITES.md, full room access, because the direct line needs the room id). The maker's lobby and the pause menu of whoever is left alone keep a fresh code; it is closed when the two meet. A link opened in a phone's browser stops at a door page (Play here, or the code for the home screen app). Without codes everything falls back to the link. Tests: `node dev/duonet.mjs codes link`, screens `dev/s/duoui.mjs`.

# DUET, THE OTHER THREE PLACES (asked for 2026-12-24: "aim for 3 more for a total of 4")
Families of instruments: struck bells, blown pipes, plucked strings, and last the gong. Afternoon, dusk, sundown, night. Solo wakes the world with one loud stroke at dawn; Duet ends the same day by singing it to sleep. **Twist:** Hush is the clapper's muffle. Only the two of them together, bronze inside wool, can make the soft deep stroke that lets everything rest. At that stroke gold AND dark stone stand at the same time, for the only time, and that is the way home: to a hammock made of the scarf, under the moon, which was the gong all along.
Promises made on the design board: good plans, not split-second timing; no talking needed; each idea moves on before it gets old; weight on a key blows air and the quiet one rides it, "step off too early and your friend comes down with it".
Red belongs to Clap, blue to Hush: flags and inlays say who a thing is for.
## 2 THE ORGAN (e0 to e5, zone 8): weight against wind
Wind comes from a chest. A chest is filled by treading a bellows (only Clap is heavy enough) and spent by an open pipe. The stone on top of the chest shows how much is left. Keys open pipes: big red ones need weight, small blue ones a light foot. A HORN blows out at its top: it sings, and lifts an open scarf. A FLUTE sings from its mouth: gold stands round it. Stop its top and it sings an octave lower, which carries much farther (true of real pipes): Hush is the lid.
1 hold the key (each holds one for the other); 2 the bellows (fill, then spend); 3 the lid (big sound makes far steps AND a gold gate: lid on, off, on); 4 leapfrog up the front, wind from a mill; 5 the great pipe wears a knitted cosy in Hush's own blue: she takes the loose end and flies round it on three horns that Clap plays, and it unravels; then both stand on the disc inside, Clap stamps, and the wind carries them up the pipe and out at the top. They sit on its rim and look at the strings in the low sun.
## PLACES: how the game holds more than one map

One page, one renderer, one place at a time. `src/places/index.js` lists every place in order and explains every field; `src/places/<id>.js` is plain data (light, music, textures, shader hooks, save record). Going somewhere else: `go(id)` in `src/main.js` (tests: `__ui.go('sand')`, `__ui.play('sand')`; address: `?place=sand`) fetches the new place, wipes the old one off the graphics card (`R.wipe()`), sets the shader hooks and textures (`R.enter()`), and makes a new game object with `make()` of the place's module. Sound, mouse, saves and, in Duet, the line to the friend stay.

To add a place `sand`:
1. `src/places/sand.js` (data, `live: false` until it may go out) and a line in `index.js`. `live: false` keeps it out of `node build.mjs`; `node build.mjs --all` takes everything. In both cases the tests see it.
2. `bake/places/sand.js` exports `build(k)` with the kit of `bake/kit.js`. `node bake/bake.mjs --place=sand` writes `public/w/sand.json` and `.bin.gz`. `--nolight` (seconds) for rules and layout, `--fast` for a rough light, `--ents` for things only.
3. Own textures: `bake/slots/sand.py` draws up to three layers (13, 14, 15; see `bake/slots/moon.py`), `python3 bake/pack.py sand` packs them.
4. Its game: a module with `export const make = o => new Sand(o)`, `class Sand extends Stage` (`src/game.js`; the comment on top lists what a place may say: act, after, told, pose, zoneNow, glow, opening, titleShot, card, tally, chapters, theEnd, goto). `src/tower.js` is the example. Rules: `class SandSim extends Sim`; `static Hero` for a hero that moves differently; `sim.hero.grip = gnd => [factor, topSpeed]` for ice or sand.
5. Shader: `common` and `uniforms` for own GLSL, `surf` for the surface (after `alb, rough, metal, mask, N` are known), `lines: true` for sounds along strings or in beams (`w.to` on a wave), `waves: 12` for more than eight sounds at once.
6. Music: `loop: ['z32', seconds, gain]` in a zone plays `public/snd/z32.mp3`. `node build.mjs` leaves loops of places that are not live out.
7. Tests without a browser: `World` in `dev/duonode.mjs` loads any baked place. In the browser: `dev/play.mjs <scenario> 640x360 place=sand`, `dev/shot.mjs "place=sand&c=x,y,z&l=x,y,z::out.jpg::960x540"` (own bundle and server: `dev/serve.mjs`). `dev/s/swap.mjs` goes back and forth and watches the graphics memory.

`node build.mjs`: code in `dist/v-<build>/` (a piece per place), heavy files in `dist/a/<hash>.<ext>`, so an unchanged map is not fetched again after an update.

## 3 THE STRINGS (f0 to f5, zone 9): a string is a road, a voice and a sling
You can walk along a string. Clap's landing plucks it: it sings along its whole length, and the wave tosses whoever stands on it (Hush is light and flies). Hush's touch stills it, except on a ribbon: ribbons mark a half, a third, where a string can be touched and sings on, higher (harmonics). A string of that length elsewhere answers by itself (resonance).
1 the toss; 2 still places; 3 the long slide (side by side; no way to lose, only to clatter); 4 the sling (Hush turns it, Clap leans back into the string and jumps; stamp to drop); 5 up the great harp.
## 4 THE MOON (g0 to g4, zone 10): night, snow, everything asleep
Stone ears (acoustic mirrors) gather a stroke into a beam. Wool swallows sound: behind Hush the beam has a shadow, and dark stone stands in it.
1 the ear as a follow spot; 2 in your shadow; 3 the sleeper: a Ringer snores, gold stands while it breathes out, dark while it breathes in; a stamp makes it hold its breath, wool under its nose makes it sneeze; 4 the gong: alone Clap clangs and Hush only puffs; hand in hand they leap; then the way home and the hammock.
