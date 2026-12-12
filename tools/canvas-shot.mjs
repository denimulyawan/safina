// canvas-shot.mjs — ambil isi <canvas> langsung (bukan tangkapan layar)
// pakai: node tools/canvas-shot.mjs <port> <url> <keluaran.png> [tunggu_ms]
import { writeFileSync } from 'node:fs';

const [, , port, url, out, waitMs = '3000'] = process.argv;

const daftar = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const target = daftar.find((t) => t.type === 'page' && /index\.html/.test(t.url)) || daftar.find((t) => t.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
let no = 0;
const tunggu = new Map();

ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.method === 'Runtime.exceptionThrown') {
    const d = m.params.exceptionDetails;
    console.error('JS ERROR:', (d.exception && d.exception.description) || d.text);
  }
  if (m.id && tunggu.has(m.id)) { tunggu.get(m.id)(m); tunggu.delete(m.id); }
});

await new Promise((r) => ws.addEventListener('open', r, { once: true }));

function kirim(method, params = {}) {
  const id = ++no;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((r) => tunggu.set(id, r));
}

await kirim('Page.enable');
await kirim('Runtime.enable');
if (url !== '-') await kirim('Page.navigate', { url });
await new Promise((r) => setTimeout(r, +waitMs));

const info = await kirim('Runtime.evaluate', {
  expression: 'JSON.stringify(window.__info && window.__info())',
  returnByValue: true
});
console.log('info:', info.result.result.value);

const data = await kirim('Runtime.evaluate', {
  expression: `document.getElementById('game').toDataURL('image/png')`,
  returnByValue: true
});
const urlData = data.result.result.value;
if (typeof urlData === 'string' && urlData.startsWith('data:image/png;base64,')) {
  writeFileSync(out, Buffer.from(urlData.split(',')[1], 'base64'));
  console.log('tersimpan', out, urlData.length, 'byte base64');
} else {
  console.error('gagal ambil canvas');
}

ws.close();
process.exit(0);
