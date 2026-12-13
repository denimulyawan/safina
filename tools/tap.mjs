// tap.mjs — kirim satu tap ke halaman (uji balon manual)
// pakai: node tools/tap.mjs <port>
const port = process.argv[2] || '9222';
const daftar = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const target = daftar.find((t) => t.type === 'page' && /index\.html/.test(t.url)) || daftar.find((t) => t.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
let no = 0;
const tunggu = new Map();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && tunggu.has(m.id)) { tunggu.get(m.id)(m); tunggu.delete(m.id); }
});
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
function kirim(method, params = {}) {
  const id = ++no;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((r) => tunggu.set(id, r));
}
await kirim('Runtime.evaluate', {
  expression: `document.getElementById('stage').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true, cancelable:true, pointerId:1, isPrimary:true}))`,
  returnByValue: true
});
await new Promise((r) => setTimeout(r, 300));
const teks = await kirim('Runtime.evaluate', {
  expression: `document.getElementById('balonTeks').textContent`,
  returnByValue: true
});
console.log('balon sekarang:', teks.result.result.value);
ws.close();
process.exit(0);
