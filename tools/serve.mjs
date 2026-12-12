// serve.mjs — server statis kecil untuk uji lokal / uji HP di Wi-Fi yang sama
// pakai: node tools/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { networkInterfaces } from 'node:os';

const port = Number(process.argv[2] || 8787);
const akar = process.cwd();

const tipe = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.webp': 'image/webp',
  '.json': 'application/json'
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    let jalur = decodeURIComponent(url.pathname);
    if (jalur === '/') jalur = '/index.html';
    const file = join(akar, normalize(jalur).replace(/^([/\\])+/, ''));
    const isi = await readFile(file);
    res.writeHead(200, {
      'Content-Type': tipe[extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(isi);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('tidak ada');
  }
}).listen(port, '0.0.0.0', () => {
  console.log('\n  Buka di laptop : http://127.0.0.1:' + port);
  const nets = networkInterfaces();
  for (const nama of Object.keys(nets)) {
    for (const n of nets[nama] || []) {
      if (n.family === 'IPv4' && !n.internal) {
        console.log('  Buka di HP     : http://' + n.address + ':' + port + '   (Wi-Fi yang sama)');
      }
    }
  }
  console.log('');
});
