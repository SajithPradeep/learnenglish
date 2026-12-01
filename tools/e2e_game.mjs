// Dev smoke test for the Pop game and sticker book (needs :8766 + Chrome :9334).
import fs from 'node:fs';
const tabs = await (await fetch('http://127.0.0.1:9334/json')).json();
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); const errors = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
  if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true })).result?.result?.value;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shot = async n => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(n, Buffer.from(r.result.data, 'base64')); };
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 780, deviceScaleFactor: 2, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8766/index.html' }); await sleep(1200);
await ev(`document.querySelector('#play').click()`); await sleep(800);
await ev(`document.querySelector('#toGame').click()`); await sleep(3500);
await shot('t_game.png');
for (let r = 0; r < 10; r++) {
  const target = await ev(`document.querySelector('#prompt').textContent.replace('Pop the letter ','').replace('!','')`);
  const pos = await ev(`(()=>{const b=[...document.querySelectorAll('.balloon')].find(x=>x.textContent.toLowerCase()==='${target}'.toLowerCase()&&!x.classList.contains('popped'));if(!b)return null;const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  if (pos) { for (const t of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type: t, x: pos.x, y: pos.y, button: 'left', buttons: t === 'mousePressed' ? 1 : 0, clickCount: 1 }); }
  await sleep(1500);
}
await sleep(1500); await shot('t_gameend.png');
console.log('score', await ev(`document.querySelector('#gameScore').textContent`), 'pops', await ev(`__app.state.pops`));
await ev(`document.querySelector('#gameMap').click()`); await sleep(400);
await ev(`document.querySelector('#toBook').click()`); await sleep(900); await shot('t_book.png');
console.log('errors', JSON.stringify(errors)); ws.close();
