# Safina — Perjalanan ke Istana

Cerita pendek interaktif: Safina berjalan dari Tanah Abang ke Tanjung Priok, bertemu Deni
di stasiun, lalu mereka berjalan bersama sampai akhirnya berpisah.

Tanpa tantangan, tanpa skor, tanpa kalah. Cuma jalan, baca, dan lanjut.

## Menjalankan

Buka `index.html` langsung di browser — tidak perlu install apa pun.

Kalau ingin server lokal (disarankan untuk uji di HP):

```
node tools/serve.mjs 8787
```

lalu buka `http://127.0.0.1:8787`.

## Struktur

```
index.html        kerangka layar (judul, panel teks, joystick)
style.css         tampilan
game.js           mesin: gerak, kamera, teks, transisi
data/scenes.js    ISI CERITA — ubah di sini
assets/latar/     6 gambar latar
assets/karakter/ 2 potongan karakter (sudah transparan)
docs/             rancangan, naskah, catatan aset
tools/            skrip bantu (potong aset, server uji, tangkap layar)
```

## Mengubah cerita

Semua teks ada di `data/scenes.js`. Satu babak = satu objek:

```js
{
  id: 'tanah-abang',
  latar: 'assets/latar/01-pemukiman.jpg',
  zoom: 1.25,
  garisKaki: 0.845,
  tinggiKarakter: 340,
  panjang: 1400,
  teks: [
    { pada: 0.04, isi: 'teks yang muncul di awal' },
    { pada: 0.86, isi: 'teks yang muncul di akhir' }
  ],
  berikut: 'jakarta-kota'
}
```

`pada` = kapan teks muncul (0 = awal, 1 = akhir lintasan).

## Deploy

1. Push ke repo ini.
2. Vercel → Add New Project → import repo.
3. Framework: **Other**, Build Command: kosong, Output Directory: `.`
4. Tambahkan domain `safina.denimulyawan.com` di tab Domains.

## Status

- [x] M1 — kerangka, joystick, kamera, panel teks, babak 1–2
- [ ] M2 — babak 3–6
- [ ] M3 — Deni mengikuti, polaroid, perpisahan
- [ ] M4 — audio, layar judul final, uji HP
