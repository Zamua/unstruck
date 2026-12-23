# Unstruck

A 3D jumping puzzle game for the browser, on laptop and phone. It has a campaign for one and Duet, a campaign for two over the internet.

Play: https://jt85bzew.hostthis.dev

`DESIGN.md` holds the design, the code map and **every spoiler**.

## Build

```
npm ci
node build.mjs      # makes dist/
```

The baked world, music and textures are in `public/`, so building does not need a bake. After a change to the world, run `node bake/bake.mjs` (about 2 minutes, or `--duet` for the campaign for two).

## Tests

```
node dev/solve.mjs                      # plays every puzzle on the bare rules
node dev/duo.mjs                        # the rules for two
DIST=dist node dev/duonet.mjs           # two browsers playing together
```

More are described in `DESIGN.md`. The browser tests need Playwright with Chromium. Some scripts expect the work folder to be `/home/user/un`.

## Versions

`node build.mjs` prints a build number made from the files, such as `6d36cecc`. Release commits carry that number, and checking one out builds the same number again.
