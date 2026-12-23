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
