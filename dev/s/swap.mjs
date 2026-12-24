// from one place to another and back in one page: the pictures must be as after a fresh start, and nothing may pile up on the graphics card
export default async ({ p, ev, shot }) => {
  const mem = () => ev(() => { const m = __g.R.r.info; return JSON.stringify({ ...m.memory, programs: m.programs.length, kids: __g.R.scene.children.length, casters: __g.R.casters.length }); });
  const step = n => ev(n => { for (let i = 0; i < n; i++) __g.update(1 / 60); }, n);
  await step(30); await shot('swap0'); console.log('tower', await mem());
  for (const [i, id] of ['belfry', 'tower', 'belfry', 'tower'].entries()) { const t = Date.now(); await ev(id => __ui.go(id), id); await ev(() => { const d0 = __g.draw.bind(__g); __g.draw = () => { if (window.__shot) d0(); }; window.shot = () => { window.__shot = 1; d0(); window.__shot = 0; }; document.querySelector('#load').style.display = 'none'; }); await step(30); await shot('swap' + (i + 1)); console.log(id, Date.now() - t, 'ms', await mem()); }
};
