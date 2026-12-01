// Dev smoke test. Needs the site on http://127.0.0.1:8766 and Chrome with --remote-debugging-port=9334.
// usage: node tools/e2e.mjs <levelIndex...>   (traces each level with a wobbly finger)
import fs from 'node:fs';
const tabs = await (await fetch('http://127.0.0.1:9334/json')).json();
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); const errors = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
  if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map(a => a.value).join(' ')); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shot = async n => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(n, Buffer.from(r.result.data, 'base64')); };
const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 780, deviceScaleFactor: 2, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8766/index.html' }); await sleep(1500);
await ev(`localStorage.clear()`); await send('Page.reload'); await sleep(1500);
await shot('t_home.png');
await ev(`document.querySelector('#play').click()`); await sleep(1800);
await shot('t_map.png');
for (const lvl of process.argv.slice(2).map(Number)) {
  await ev(`__app.openLevel(${lvl})`); await sleep(900);
  await shot(`t_intro_${lvl}.png`); 
  let guard = 0;
  while (!(await ev(`__app.S && __app.S.lv.index===${lvl} && !document.querySelector('#done').hidden`)) && guard++ < 12) {
    const busy = await ev(`__app.cur && __app.cur.busy`);
    const rect = await ev(`(()=>{const r=document.querySelector('#board').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}})()`);
    if (busy) { await mouse('mousePressed', rect.x + rect.w / 2, rect.y + rect.h / 2); await mouse('mouseReleased', rect.x + rect.w / 2, rect.y + rect.h / 2); await sleep(300); }
    const strokes = await ev(`__app.cur && __app.cur.strokes.map(s=>s.pts)`);
    if (!strokes) { await sleep(500); continue; }
    const sc = Math.min(rect.w / 100, rect.h / 100), ox = rect.x + (rect.w - 100 * sc) / 2, oy = rect.y + (rect.h - 100 * sc) / 2;
    const C = ([x, y]) => [ox + x * sc, oy + y * sc];
    for (let si = 0; si < strokes.length; si++) {
      const pts = strokes[si]; let [cx, cy] = C(pts[0]); await mouse('mousePressed', cx, cy);
      for (let i = 1; i < pts.length; i += 2) { [cx, cy] = C(pts[i]); await mouse('mouseMoved', cx + (Math.random() - .5) * 8, cy + (Math.random() - .5) * 8); if (si === 0 && i === 31) await shot(`t_mid_${lvl}.png`); }
      await mouse('mouseReleased', cx, cy); await sleep(120);
    }
    await sleep(1500);
  }
  await sleep(2500); await shot(`t_done_${lvl}.png`);
  console.log('level', lvl, 'done overlay:', !(await ev(`document.querySelector('#done').hidden`)), 'stars', await ev(`JSON.stringify(__app.state.stars)`));
  await ev(`document.querySelector('#toMap').click()`); await sleep(500);
}
console.log('errors', JSON.stringify(errors));
ws.close();
