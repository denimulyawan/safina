# RANCANGAN v3 — TEKNIS & ALUR LAYAR

Menggantikan §5–§13 di `RANCANGAN-GAME.md` (versi game bertantangan sudah tidak dipakai).
Isi: 6 babak, joystick, narasi teks, tanpa tantangan. **Tanpa koding** — dokumen ini acuan kerja.

---

## 1. Prinsip

1. **Tidak ada yang bisa gagal.** Tidak ada skor, nyawa, waktu, atau rintangan.
2. **Satu-satunya aksi:** jalan (joystick) dan tap untuk lanjut teks.
3. **Cerita dulu, mekanik belakangan.** Kalau animasi jalan terlihat aneh, lebih baik dibuat
   lambat dan tenang daripada cepat dan rusak.
4. **Teks adalah narator.** Tanpa voice; semua rasa dari kalimat, musik, dan gerak.
5. **Aset apa adanya.** Latar tidak diedit/di-recolor. Karakter dipotong latarnya saja.

---

## 2. Peta layar

```
[Loading] → [Judul] → [Babak 1] → [Babak 2] → … → [Babak 6] → [Kartu penutup] → /surat
                                      ↑
                            (panel teks & polaroid di dalam babak)
```

| Layar | Isi | Aksi pemain |
|---|---|---|
| Loading | bar tipis + teks "memuat…" | — |
| Judul | "Safina" + subjudul + tombol **Mulai** (dan **Lanjutkan** kalau ada simpanan) | tap |
| Babak | latar + karakter + joystick + panel teks | jalan / tap |
| Kartu penutup | kalimat terakhir + tombol "Baca surat" | tap |
| Surat | halaman lama di `/surat` (di luar game) | — |

Layar judul sengaja **tanpa menu panjang** — cuma dua tombol, karena ini cerita, bukan game arkade.

---

## 3. Mekanik jalan

| Parameter | Nilai | Catatan |
|---|---|---|
| Kecepatan maksimum | 120 px/detik (skala layar 1600×900) | jalan biasa, tidak lari |
| Kecepatan minimum | 40 px/detik | joystick sedikit miring = jalan pelan |
| Deadzone | 12% | knob di tengah tidak bikin gerak |
| Arah | sumbu X saja | tarik kiri = mundur (boleh, untuk baca ulang) |
| Akselerasi | 0,25 detik sampai kecepatan penuh | biar tidak kaku |
| Posisi Safina di layar | x = 35% | kamera bergerak, bukan dia |
| Posisi Deni (setelah gabung) | x = Safina − 70 px | mengikuti, tidak pernah mendahului |

**Joystick:** lingkaran luar 128 px, knob 56 px, di bawah tengah, muncul hanya di layar sentuh.
Di desktop pakai panah kiri/kanan.

**Kamera:** latar digeser berlawanan arah jalan. Kalau pemain terus jalan melewati lebar latar,
gambar disambung dengan **salinan cermin (mirror)** dan crossfade 0,4 detik di titik sambung —
supaya bisa jalan sepanjang apa pun tanpa kehabisan gambar. Kalau hasilnya terlihat mengganggu,
mundur ke rencana B: pan berhenti di ujung gambar, Safina jalan di tempat dengan debu.

**Auto-berhenti:** tiap babak punya titik berhenti (dalam "meter" gerak). Begitu tercapai,
kecepatan turun ke nol dalam 0,3 detik, panel teks muncul. Setelah teks habis, joystick aktif lagi.

---

## 4. Struktur babak (data, bukan koding per babak)

Satu berkas `data/scenes.js`, satu objek per babak:

```js
{
  id: 'priok',
  latar: 'stasiun-tanjung-priok.jpg',
  tone: 'pagi',                 // hanya untuk vignette, bukan recolor
  jarak: 1600,                  // panjang lintasan dalam px
  berhenti: [600, 1200],        // titik panel teks
  karakter: {
    safina: { dari: 'kiri', arah: 'kanan' },
    deni:   { muncul: true, menghadap: 'kiri', bergabungSetelah: 300 }
  },
  teks: [
    'Pintu terbuka, udara Priok menyambut — hangat, asin, berdebu…',
    '…'
  ],
  polaroid: 'foto-1.jpg',       // opsional
  transisi: 'fade'              // fade | potong
}
```

Dengan cara ini, mengubah urutan babak atau memindah polaroid **tidak menyentuh kode inti**.

---

## 5. Sistem teks

- Panel di bawah: lebar 78%, latar hitam 55% + blur tipis, teks 22 px, maksimal 4 baris.
- Muncul per kalimat (bukan per huruf) dengan fade 250 ms — efek tik sengaja dihindari
  supaya terasa seperti membaca, bukan mesin.
- Tap/Enter: kalau masih ada kalimat → tampilkan berikutnya; kalau habis → tutup panel.
- Kalau satu paragraf > 4 baris, dipecah otomatis jadi 2 halaman.

---

## 6. Deni mengikuti

- Babak 3: Deni berdiri menghadap **kiri** di ujung peron. Saat Safina lewat, dia berbalik
  (flip horizontal 150 ms), lalu mulai mengikuti di belakang.
- Mengikuti dengan *lerp* (kecepatan 8/detik) ke posisi target; kalau Safina berhenti, dia berhenti.
- Babak 4 akhir: Deni berhenti di depan kantor — jarak antar-karakter melebar, dia memudar
  (fade 1,2 detik) sementara Safina jalan masuk.
- Babak 6: setelah kalimat terakhir, Deni berhenti di tengah jalan; kamera tinggal 2 detik,
  lalu ikut Safina sampai layar memudar.

---

## 7. Polaroid

- Muncul dari bawah, miring −3°, ukuran 240×300, bingkai putih 10 px, bayangan lembut.
- Isi: foto 1 (stasiun) di babak 3, foto 2 (curug) di babak 5.
- Tap di mana saja → polaroid kecil ke sudut (menempel 2 detik) lalu hilang.
- Tidak bisa dibuka ulang di babak yang sama (kecuali pemain mundur dan berhenti lagi).

---

## 8. Audio

- Satu track: `lagu.mp3`, loop, volume 0,6, fade-in 1,5 detik dari layar judul.
- Saat panel teks terbuka, volume turun ke 0,35 (ducking) lalu naik lagi.
- Tanpa SFX langkah (bisa mengganggu); hanya kalau nanti terasa terlalu sunyi.
- Tombol mute kecil di pojok kanan atas.

---

## 9. Aset & pipeline

| Aset | Perlakuan |
|---|---|
| 6 latar | dipakai apa adanya, hanya di-crop & resize ke 1920 lebar, kompres WebP q82 |
| 4 potongan karakter | **dipotong latarnya** dari checkerboard (lihat di bawah) |
| 2 foto polaroid | dipakai apa adanya, dibingkai di kode |
| lagu.mp3 | dipakai apa adanya |

**Memotong karakter (masalah utama).** File karakter JPEG dengan pola kotak-kotak abu-abu
yang menempel di gambar. Rencana:
1. muat gambar, kecilkan ke lebar 800 px (di canvas),
2. tandai piksel "abu-abu checker" (saturasi rendah, kecerahan 95–180) → transparan,
3. bersihkan bintik (erode 1 px), simpan sebagai PNG data-URL di memori.
Kalau hasilnya bolong di jilbab/rok putih, rencana B: minta Mas Deni generate ulang karakter
di latar **solid magenta/hijau**, lalu chroma-key biasa.

---

## 10. Teknis

- **Tanpa build, tanpa framework.** `index.html` + `style.css` + `game.js` + `data/scenes.js`.
- Canvas 2D untuk karakter & debu; latar sebagai `<img>`/CSS background (biar tajam).
- Satu file `game.js` ±600–800 baris; kalau membesar, dipecah jadi `movement.js`, `story.js`.
- Resolusi desain 1600×900, di-scale mengikuti layar (`vmin`), tetap 16:9 letterbox.
- Tanpa `localStorage`? **Pakai** hanya untuk "Lanjutkan" (babak terakhir yang dibuka).

```
safina/
├─ index.html
├─ style.css
├─ game.js
├─ data/scenes.js
├─ assets/
│  ├─ latar/ 01-pemukiman.jpg … 06-malam.jpg
│  ├─ karakter/ safina-kanan.jpg, safina-kiri.jpg, deni-kiri.jpg, deni-kanan.jpg
│  ├─ foto/ foto-1.jpg, foto-2.jpg
│  └─ audio/lagu.mp3
└─ surat/            ← halaman surat lama, diambil dari situs live
```

---

## 11. HP & layar

- Wajib **landscape**; kalau tegak muncul overlay "putar HP" dengan ikon.
- Joystick 128 px (nyaman untuk ibu jari), tidak menutupi teks (teks di tengah bawah).
- `safe-area-inset` iOS dihormati; `touch-action: none` supaya tidak ikut scroll.
- Uji di layar 360×640 (landscape) dan 1920×1080.

---

## 12. Deploy

1. Isi repo `safina` (sudah dibuat, kosong, bisa di-push dari mesin ini).
2. Vercel → Import `denimulyawan/safina` → Framework **Other**, build kosong, output `.`.
3. Tes di `safina.vercel.app` dulu.
4. Baru tambahkan domain `safina.denimulyawan.com` (DNS di Cloudflare, A record Vercel).
5. Halaman surat lama ditarik dari situs live ke folder `surat/`, jadi tetap hidup di `/surat`.

---

## 13. Tahapan kerja

| # | Isi | Hasil yang bisa dilihat |
|---|---|---|
| M1 | Kerangka: HTML/CSS, latar babak 1, joystick, karakter jalan, kamera | bisa jalan-jalan di Tanah Abang |
| M2 | Panel teks + 6 babak + transisi | cerita bisa dibaca dari awal sampai akhir |
| M3 | Deni mengikuti + berhenti + polaroid | alur lengkap |
| M4 | Audio, judul, penutup, HP, uji | siap dipakai |
| M5 | Push, Vercel, domain, `/surat` | live di domain lama |

Perkiraan: M1–M2 satu-dua hari kerja, M3–M4 satu hari, M5 setengah hari.

---

## 14. Risiko

| Risiko | Mitigasi |
|---|---|
| Potongan karakter kotor | uji 1 gambar dulu; kalau gagal, minta versi latar solid |
| Sapuan mirror terlihat | crossfade 0,4 s; kalau tetap aneh, pan terbatas |
| Gambar besar (2,5 MB/JPEG) | kompres ke WebP, target total < 3 MB |
| Teks di HP kecil | uji 360 px, maksimal 4 baris, font 18 px di layar kecil |
| Dua latar stasiun mirip | babak 2 crop dekat + vignette biru, babak 3 crop lebar (tanpa recolor) |

---

## 15. Belum diputuskan

1. Nama di layar judul: "Safina" saja, atau ada subjudul?
2. Perlu tombol "Lanjutkan" (simpan progres) atau selalu mulai dari awal?
3. Setelah kartu penutup: langsung ke `/surat`, atau balik ke judul?
