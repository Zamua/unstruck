// node dev/play.mjs dev/s/maps.mjs 951x669 "ui&keep&run" : from the title to the list of maps, into another map, on to the next one, and back; every map keeps its own save
export default async ({ p, ev, shot }) => {
  const wait = f => p.waitForFunction(f, null, { timeout: 60000 }), menu = () => ev(() => [...document.querySelectorAll('#title.on .menu button, #menu.on button')].map(b => b.innerText.replace(/\n+/g, ' / '))), press = t => p.click(`#menu.on button:has-text("${t}"), #title.on:not(:has(~ #menu.on)) button:has-text("${t}")`); const ok = (n, v) => console.log(v ? 'ok  ' : 'FAIL', n);
  ok('first title: Begin', (await menu())[0] === 'Begin'); await press('Maps'); console.log(await menu()); await p.waitForTimeout(300); await p.screenshot({ path: 'out/maps.png' });
  await press('Dancing'); await wait(() => __g.place.id === 'sand' && !__g.title); await wait(() => !document.querySelector('#load.off') || true); ok('into the sand', await ev(() => __g.place.id === 'sand')); await p.waitForTimeout(800);
  await ev(() => { __g.goto('s2'); __ui.pause(); }); console.log(await menu()); await press('Maps'); console.log(await menu()); await press('The Tower'); await wait(() => __g.place.id === 'tower'); await p.waitForTimeout(500);
  ok('sand kept', await ev(() => __ui.saves.rec('sand').check.val === 's2')); await p.reload(); await wait(() => document.title === 'ready'); console.log('after a reload', await ev(() => __g.place.id), await menu());
};
