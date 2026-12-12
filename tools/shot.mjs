// shot.mjs — ambil tangkapan layar lewat Chrome DevTools Protocol
// pakai: node tools/shot.mjs <port> <url> <keluaran.png> [tunggu_ms] [lebar] [tinggi]
import { writeFileSync } from 'node:fs';

const [, , port, url, out, waitMs = '3000', w = '1600', h = '900'] = process.argv;

const daftar = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const target = daftar.find((t) => t.type === 'page' && /index\.html/.test(t.url)) || daftar.find((t) => t.type === 'page');
if (!target) { console.error('tidak ada target halaman'); process.exit(1); }

const ws = new WebSocket(target.webSocketDebuggerUrl);
let no = 0;
const tunggu = new Map();

ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.method === 'Runtime.exceptionThrown') {
    const d = m.params.exceptionDetails;
    console.error('JS ERROR:', d.exception && d.exception.description ? d.exception.description : d.text);
  }
  if (m.method === 'Runtime.consoleAPICalled') {
    const teks = m.params.args.map((a) => a.value || a.description || '').join(' ');
    if (teks) console.error('console:', m.params.type, teks);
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
await kirim('Page.navigate', { url });
await new Promise((r) => setTimeout(r, 400));
await kirim('Emulation.setDeviceMetricsOverride', {
  width: +w, height: +h, deviceScaleFactor: 1, mobile: false
});
await new Promise((r) => setTimeout(r, +waitMs));

const hasil = await kirim('Page.captureScreenshot', { format: 'png' });
if (!hasil.result || !hasil.result.data) { console.error('gagal', JSON.stringify(hasil)); process.exit(1); }
writeFileSync(out, Buffer.from(hasil.result.data, 'base64'));
console.log('tersimpan', out);

// laporkan judul halaman (berguna kalau ada error JS)
const judul = await kirim('Runtime.evaluate', { expression: 'document.title' });
console.log('judul:', judul.result && judul.result.result && judul.result.result.value);
ws.close();
process.exit(0);
