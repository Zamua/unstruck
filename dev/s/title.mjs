export default async a => { const T = a.p.viewportSize().width; await a.p.waitForTimeout(2600); await a.ev(() => { run(1.5); }); await a.shot('ti_' + T); };
