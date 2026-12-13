// ui-shot.mjs — tangkapan layar penuh (canvas + panel teks + joystick)
// pakai: node tools/ui-shot.mjs <port> <url> <keluaran.png> [lebar] [tinggi] [tunggu_ms]
import { writeFileSync } from 'node:fs';

const [, , port, url, out, w = '1600', h = '900', waitMs = '3000'] = process.argv;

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
await kirim('Emulation.setDeviceMetricsOverride', {
  width: +w, height: +h, deviceScaleFactor: 1, mobile: false
});
if (url !== '-') await kirim('Page.navigate', { url });
await new Promise((r) => setTimeout(r, +waitMs));
// paksa satu kali reflow setelah semua siap
await kirim('Emulation.setDeviceMetricsOverride', {
  width: +w, height: +h, deviceScaleFactor: 1, mobile: false
});
await new Promise((r) => setTimeout(r, 1200));

const info = await kirim('Runtime.evaluate', {
  expression: 'JSON.stringify({w: innerWidth, h: innerHeight, info: window.__info && window.__info()})',
  returnByValue: true
});
console.log('info:', info.result.result.value);

const hasil = await kirim('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
writeFileSync(out, Buffer.from(hasil.result.data, 'base64'));
console.log('tersimpan', out);
ws.close();
process.exit(0);
