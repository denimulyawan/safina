# RANCANGAN GAME — "SAPI"
### Sang Pangeran & Sapi Ajaib · sebuah perjalanan mengantar surat

Status: **Draft v0.1** · Tanggal: 17 November 2026 · Pemilik: Deni Mulyawan
Repo: `github.com/denimulyawan/sapi` · Target domain: `safina.denimulyawan.com`

---

## 1. Ringkasan

`safina.denimulyawan.com` sekarang adalah satu halaman statis berisi **surat untuk Safinull**:
tema ghost/Halloween, wajah berjatuhan di canvas, satu lagu, dan galeri 4 kartu —
kartu ke-4 bertuliskan **"🔒 Ajak Main untuk membuka moment baru!"**.

Rancangan ini menjadikan halaman itu **pintu masuk sebuah game**: side-scroller santai 2D
di mana Pangeran (yang di surat mengaku "Pangeran berkuda dari barat") menunggang **Sapi**
menembus debu & angin Priok untuk mengantar surat, tumbler, dan jubah sakti.
Selesai main → kenangan ke-4 terbuka. Jadi bukan game lepas: **game-nya adalah isi dari
"ajak main" yang sudah dijanjikan di halaman lama.**

Sasaran rasa: 10–15 menit main, bisa diselesaikan sekali duduk, lucu, hangat, sedikit
mengharukan di akhir — bukan game yang bikin frustrasi.

---

## 2. Titik awal (aset & materi yang sudah ada)

| Yang sudah ada | Status | Dipakai jadi apa |
|---|---|---|
| Teks surat (4 paragraf + tanda tangan) | ✅ live | Epilog in-game + halaman `/surat` |
| `wajah-wajah/wajah1..3.png` | ✅ live | Latar layar judul (efek wajah berjatuhan, dipakai ulang) |
| `foto-foto/foto1..4` | ✅ live | Kartu kenangan yang dibuka lewat progres |
| `lagu.mp3` | ✅ live | Musik menu + ending |
| Kartu "Ajak Main" (masih `alert()`) | ✅ live | Titik masuk ke game + reward kenangan rahasia |
| Tema warna amber/Halloween | ✅ | Dipertahankan, digeser ke "senja berdebu" |
| Repo `sapi` | 🆕 kosong | Rumah kode game (Vite + Phaser) |

**Kontinuitas itu penting**: pemain yang pernah buka suratnya harus merasa "oh, ini lanjutannya".

---

## 3. Konsep

**One-liner:** Seorang pangeran menunggang sapi menembus badai debu Tanjung Priok untuk
mengantar surat dan jubah sakti — dengan modal lompatan yang agak terlalu tinggi dan
satu sapi yang tidak pernah bisa direm.

**Genre:** 2D side-scrolling platformer ringan (bukan metroidvania, bukan combat).
**Kamera:** geser horizontal, level linear kiri→kanan.
**Panjang:** 4 stage × 2–3 menit = sekali jalan ± 10–15 menit.
**Nada:** jenaka, hangat. Jokes di surat (jubah +11% stamina, muka jelek tetap jelek)
dijadikan **mekanik**, bukan cuma teks.

**Referensi rasa:** *Alto's Odyssey* (tenang, satu tombol), *OlliOlli* (momentum),
*Kirby* (mudah & ramah), visual senja ala *Firewatch* dipadu pixel.

**Anti-tujuan (yang sengaja TIDAK dibuat):**
- tidak ada nyawa habis / game over permanen — gagal = stamina turun, bukan mati
- tidak ada combat, tidak ada boss fight
- tidak ada leaderboard online, tidak ada backend
- tidak ada grinding/unlock berbasis waktu

---

## 4. Cerita

Prolog dibuka di layar judul setelah "Klik Dimana Saja" (warisan halaman lama):

> *"Dari barat, seorang pangeran berangkat. Kudanya… bukan kuda. Tapi dia tetap berangkat."*

**Alur:**

1. **Pangeran berangkat dari barat** — membawa 3 barang: surat, tumbler kecil imut, dan jubah sakti.
2. **Debu Priok** menghadang. Truk pasir, angin, sampah beterbangan.
3. Di tengah badai, pangeran **memakai jubah sakti** — satu-satunya cara melewati lorong badai.
4. Sampai di gerbang. **Badai besar** mengejar di 40 detik terakhir.
5. **Surat dibacakan** (teks asli, dengan efek mesin tik).
6. Kenangan ke-4 terbuka. Layar terakhir: satu pesan pendek + tombol "Main lagi".

**Dialog:** pendek, maksimal 2 baris per bubble, bisa di-skip (`Enter`/tap).
Ditulis dengan gaya surat aslinya (campur formal + receh), contoh:

> **Sapi:** "Moo."
> **Pangeran:** "Iya, aku juga gugup. Jangan bilang siapa-siapa."

---

## 5. Gameplay

### 5.1 Kontrol (2 tombol saja)

| Aksi | Keyboard | Sentuh | Catatan |
|---|---|---|---|
| Jalan | ← → / A D | D-pad kiri (opsional: area kiri = jalan) | akselerasi halus, bukan instan |
| Lompat | Spasi / ↑ / Z | Tombol besar kanan bawah | tahan = lompat lebih tinggi, ada *coyote time* |
| Moo-Dash | Shift / X | Tombol kecil kanan atas tombol lompat | 0,22 s, kebal debu, cooldown 1,5 s |
| Jubah sakti | otomatis | otomatis | aktif sendiri saat stamina kritis (lihat 5.4) |
| Jeda | Esc / P | ikon ⏸ | |

Desain tombol sengaja cuma dua: satu untuk naik, satu untuk ngebut. Tidak ada tombol serang.

### 5.2 Loop inti

```
lihat rintangan → lompat / dash → ambil surat & tumbler → jaga stamina → sampai gerbang
        ↑                                                                    │
        └────────────────────── bintang & kenangan ─────────────────────────┘
```

Satu putaran 15–40 detik: "ada truk lewat → debu mengikuti → lompat ke bak terbuka →
ambil tumbler di atas → dash melewati genangan debu".

### 5.3 Stamina (bukan nyawa)

- Bar 0–100. Kena debu **−20**, angin **−8**, sampah terbang **−15**.
- Tumbler **+15**. Checkpoint (tiang listrik / pos kamling) **+25** sekali per level.
- Stamina 0 → **tidak mati**: pangeran terbatuk, tertinggal 1,5 detik, stamina kembali 40.
  (Hukuman waktu, bukan hukuman "ulang dari awal" — ramah untuk pemain kasual.)
- Efek jubah sakti: **max stamina 100 → 111** dan tampil di HUD sebagai `111%`.
  Ini jokes "+11% stamina" dari surat, tapi benar-benar berfungsi.

### 5.4 Jubah sakti (mekanik kunci)

Di **Stage 3** pangeran otomatis memakainya (cutscene 3 detik, sekali saja).
Setelah itu: kalau stamina menyentuh 0, jubah menyala **3 detik kebal penuh** +
stamina naik ke 60, lalu *cooldown* 60 detik. Jadi ada "kesempatan kedua" yang
terasa seperti hadiah, bukan seperti cheat.

### 5.5 Koleksi & skor

| Item | Efek |
|---|---|
| ✉️ Surat | +50 skor, ada 5 per stage (satu tersembunyi di tempat susah) |
| 🥤 Tumbler | +15 stamina |
| ✨ Kenangan (bingkai foto) | 1 tersembunyi per stage → membuka baris cerita + kartu galeri |
| ⭐ Bintang | 3★ per stage: selesai, stamina akhir ≥70, dan waktu ≤ par |

Skor akhir stage = `surat×50 + kenangan×200 + sisa_stamina + bonus_waktu`.
Total skor ditampilkan di peta dunia, bukan leaderboard.

### 5.6 Kesulitan

Tiga tingkat, dipilih di Pengaturan: **Santai** (waktu ×1,3, kerusakan ×0,6),
**Normal**, **Ngebut** (waktu ×0,8). Santai tidak mengunci apa pun — hanya skor bintang.

---

## 6. Desain level

| # | Nama | Panjang | Rintangan utama | Yang diajarkan |
|---|---|---|---|---|
| 1 | **Kampung Sebelah Barat** | 3 layar (1440 px) | genangan, pot bunga, tanjakan, anak ayam (tidak berbahaya) | jalan, lompat, ambil item |
| 2 | **Jalan Raya Priok** | 5 layar (2400 px) | angkot & truk pasir (debu mengekor), motor, cone | dash, timing, jangan berhenti di debu |
| 3 | **Lorong Badai** | 5 layar | angin mendorong ke kiri, debu tebal (jarak pandang turun), sampah terbang | jubah sakti, lindungi diri |
| 4 | **Gerbang Safinull** | 6 layar | kontainer crane, corong angin, **badai besar mengejar** | semua digabung, sprint terakhir |

**Struktur tiap stage (pola 4 bagian, ±40–60 detik):**
1. *Tenang* — 1 layar untuk bernapas.
2. *Naik* — 2–3 rintangan berurutan, jarak makin rapat.
3. *Puncak* — set-piece (truk melintas / angin kencang / badai mengejar).
4. *Turun* — 1 layar lega + gerbang tujuan.

**Set-piece andalan Stage 4:** badai debu raksasa bergerak dari kiri dengan kecepatan
tetap; pemain harus terus bergerak, lompat ke platform kontainer yang bergerak naik-turun.
Kalau tersentuh → −30 stamina + terlempar ke depan (tidak mengulang level).

**Level sebagai teks.** Supaya gampang diutak-atik tanpa editor, tiap stage adalah
ASCII map yang di-parse jadi objek (lihat Lampiran A). Ubah satu karakter = ubah level,
tanpa buka Tiled, tanpa aset biner.

---

## 7. Progresi, penyimpanan, dan "yang terkunci"

- **Tanpa backend.** Semua progres di `localStorage` kunci `sapi.save.v1`:
  `{ versi, stageTerbuka, bintang, kenangan, skorTerbaik, pengaturan }`.
- **Unlock linear**: selesaikan stage N → stage N+1 terbuka. Stage yang sudah selesai bisa diulang.
- **Kenangan ke-4** di halaman surat lama (`/surat`) baru berisi konten asli setelah
  `stageTerbuka >= 5`. Sebelum itu, kartunya tetap 🔒 dan mengarah ke game.
- **Mode Bebas** terbuka setelah tamat: semua stage, semua kenangan, plus pemilih dialog.
- Tombol **Reset progres** disembunyikan (di Pengaturan, harus konfirmasi 2×).

Kalau nanti mau "kode akses" untuk membuka kenangan tanpa main (misal Safina malas main),
sediakan jalur rahasia: ketik `moo` 3× di layar judul. Didokumentasikan di sini, tidak di UI.

---

## 8. Layar & UI

```
┌──────────────────────────────────────────────┐
│  JUDUL                                       │
│   SAPI                                       │
│   Sang Pangeran & Sapi Ajaib                 │
│                                              │
│   [ ▸ MULAI PETUALANGAN ]                    │
│   [   LANJUTKAN          ]                   │
│   [   KENANGAN           ]                   │
│   [   PENGATURAN         ]                   │
│                                              │
│   latar: wajah berjatuhan + debu senja       │
└──────────────────────────────────────────────┘

GAMEPLAY
┌──────────────────────────────────────────────┐
│ ▮▮▮▮▮▮▮▮▮▯ 84%      ✉️ 3/5    02 · PRIOK    │
│                                    ⏸         │
│                                              │
│            ☁️ debu        🚚                  │
│      🐄🏇                                     │
│  ▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂▂    │
│                                              │
│                          (⬆)   (⤳)          │
└──────────────────────────────────────────────┘
```

**Daftar layar (Phaser scenes):**
`Boot → Preload → Title → WorldMap → Stage → (Dialogue) → Result → Ending`
plus overlay: `Pause`, `Settings`, `Gallery`.

**Mobile:** wajib *landscape*. Kalau HP dipegang tegak → overlay "Putar HP dulu ya 🔄".
Tombol sentuh minimal 64 px, ada *safe-area* iOS.

---

## 9. Arah seni & audio

**Gaya:** pixel art 1× dengan outline tipis, resolusi logis **480×270** (16:9), di-scale
FIT ke layar (`pixelArt: true`, `roundPixels: true`). Alasan: aset bisa dibuat/diubah
dengan skrip, animasi 2–4 frame cukup, tampilan retro lucu cocok dengan jokes-nya,
dan ukuran file kecil (penting untuk sinyal pas-pasan di Priok 😄).

**Palet "senja berdebu"** (lanjutan dari tema amber lama):

| Peran | Hex |
|---|---|
| Langit atas → bawah | `#F7C873` → `#E5885B` → `#A94F3C` |
| Debu / kabut | `#FFD9A0` @ 35% |
| Tanah & jalan | `#5A3A24`, `#3A2317` |
| Sapi (badan/totol) | `#F1E1C1` / `#6B4226` |
| Pangeran (jubah) | `#8C2F39`, kulit `#F0C39A` |
| Sorot / UI | `#FFEB3B`, teks `#4A2C00` (warna lama dipertahankan) |

**Lapisan latar (parallax 3 lapis):** siluet kota/kontainer (0,2×) → tiang & kabel (0,5×) →
debu depan (1,2×, blur). Debu depan ini yang bikin "Priok" terasa.

**Aset:** dimulai **prosedural** — semua sprite digambar dari kode (`Assets.buildTextures()`)
supaya bisa jalan hari pertama tanpa file biner. Kalau nanti mau diganti seni manual
(PNG/aseprite), tinggal ganti manifest tekstur; kode game tidak berubah.

**Audio:**
- Musik: `lagu.mp3` yang sudah ada → menu + ending. Stage pakai versi loop lebih pelan
  (atau nanti satu track kedua kalau mau).
- SFX prosedural (WebAudio oscillator, tanpa file): lompat (square sweep naik),
  dash (noise burst), ambil item (arpeggio 3 nada), kena debu (low thud),
  **"moo"** (dua nada turun + vibrato — ini yang bikin orang ingat).
- Semua audio bisa dimatikan di Pengaturan, disimpan di save.

---

## 10. Teknis

### 10.1 Stack

| Bagian | Pilihan | Alasan |
|---|---|---|
| Build | **Vite 5** | dev server cepat, build statis, Vercel auto-detect |
| Engine | **Phaser 3.80** | arcade physics, input sentuh, audio, kamera — semua sudah ada |
| Bahasa | JavaScript (ES modules) | proyek personal, tanpa langkah kompilasi tambahan |
| Simpan | `localStorage` | tanpa backend, tanpa biaya |
| Hosting | **Vercel** (repo `sapi`) | sudah dipakai sekarang |

Alternatif kalau nanti berubah pikiran: vanilla Canvas (lebih berat ngoding) atau
PixiJS (tanpa physics bawaan). Phaser tetap rekomendasi.

### 10.2 Struktur folder

```
sapi/
├─ index.html
├─ package.json
├─ vite.config.js
├─ public/
│  ├─ audio/lagu.mp3
│  ├─ foto-foto/foto1..4.jpg
│  ├─ wajah-wajah/wajah1..3.png
│  └─ surat/            ← halaman surat lama dipindah ke sini (jadi /surat)
└─ src/
   ├─ main.js                 # config Phaser + daftar scene
   ├─ core/
   │  ├─ assets.js            # buildTextures() prosedural + manifest
   │  ├─ sfx.js               # WebAudio: moo, jump, dash, hurt, pickup
   │  ├─ save.js              # localStorage read/write, migrasi versi
   │  └─ const.js             # angka tuning (gravitasi, speed, damage) — 1 file
   ├─ scenes/
   │  ├─ BootScene.js
   │  ├─ TitleScene.js        # pakai efek wajah berjatuhan lama
   │  ├─ WorldMapScene.js
   │  ├─ StageScene.js        # generik, baca data stage
   │  ├─ UIScene.js           # HUD overlay
   │  ├─ DialogueScene.js
   │  ├─ ResultScene.js
   │  ├─ GalleryScene.js
   │  └─ EndingScene.js
   ├─ objects/
   │  ├─ Rider.js             # pangeran + sapi (satu body fisika)
   │  ├─ Dust.js              # awan debu, angin, sampah
   │  ├─ Pickup.js            # surat, tumbler, kenangan
   │  └─ Gate.js
   └─ data/
      ├─ stages.js            # peta ASCII + parameter tiap stage
      └─ dialogue.js          # semua teks cerita
```

### 10.3 Angka tuning awal (semua di `const.js`)

| Parameter | Nilai |
|---|---|
| Walk speed / akselerasi | 110 px/s, 900 px/s² |
| Jump velocity / gravitasi | −290 px/s, 900 px/s² |
| Coyote time / jump buffer | 100 ms / 120 ms |
| Dash speed / durasi / cooldown | 260 px/s, 220 ms, 1500 ms |
| Stamina max | 100 (111 dengan jubah) |
| Damage debu / angin / sampah | 20 / 8 / 15 |
| Tumbler / checkpoint | +15 / +25 |
| Par waktu stage | 70 s / 90 s / 95 s / 120 s |

### 10.4 Performa & kualitas

- 60 fps, partikel debu maksimum 60, teks piksel (bitmap font), tidak ada `drawImage` tiap frame untuk latar (pakai `RenderTexture`).
- Bundel target < 1,5 MB (di luar lagu & foto), LCP < 1,5 s di 3G.
- Uji di: Chrome Android mid-range, Safari iOS, Chrome desktop, dan mode "reduced motion" (`prefers-reduced-motion` → getar layar mati).

---

## 11. Alur deploy: Vercel ↔ GitHub (jawaban pertanyaan)

**Ya — betul. Vercel tidak menyimpan kode; dia mengambil dari repo GitHub lalu build & host.**
Jadi alurnya:

```
kamu/aku: git push → repo denimulyawan/sapi
                          ↓ (webhook)
                   Vercel build (npm run build → dist/)
                          ↓
             deploy ke https://sapi-xxxx.vercel.app
                          ↓
          domain safina.denimulyawan.com (alias ke project ini)
```

**Sekali setup (15 menit, sekali saja):**

1. Repo `sapi` di GitHub sudah ada. Isi dengan scaffold Vite + Phaser (lihat §13).
2. Vercel → *Add New Project* → *Import Git Repository* → pilih `denimulyawan/sapi`.
3. Pengaturan build (Vercel biasanya auto-detect Vite):
   - Framework: **Vite** · Build Command: `npm run build` · Output: `dist`
4. Deploy pertama → dapat URL `*.vercel.app`, tes di situ dulu (domain lama jangan disentuh).
5. Setelah oke: *Project → Settings → Domains → Add* `safina.denimulyawan.com`.
   Vercel akan minta DNS record. **DNS sekarang di Cloudflare** dan domain ini sudah
   memakai A record ke `76.76.21.21` (itu IP Vercel). Dua kemungkinan:
   - kalau `safina.denimulyawan.com` akan dipakai **project yang sama** (cuma isi berubah) → arahkan domain ke project baru lewat dashboard Vercel, DNS tidak perlu diubah;
   - kalau domain tetap di project lama → hapus domain dari project lama dulu, baru tambahkan di project baru (Vercel akan memandu record-nya).
6. Preview otomatis: tiap *branch* non-`main` dapat URL preview sendiri — berguna untuk
   "cek dulu sebelum naik ke domain asli".
7. Rollback: Vercel menyimpan semua deploy sebelumnya → *Deployments → Promote*.

**Penting:**
- Halaman surat lama **tidak dihapus**, dipindah ke `/surat` dan jadi epilog. Domain utama
  berubah jadi game. Kalau ternyata mau dibalik (surat di `/`, game di `/main`), cukup ubah
  satu baris di `vite.config.js` — fleksibel.
- Push dari sesi ini **belum bisa**: kredensial git untuk `denimulyawan/sapi` tidak ada di
  mesin ini (repo juga 404 dari luar = private). Opsi: (a) Mas Deni push sendiri, (b) kasih
  Personal Access Token sekali pakai, (c) pakai kredensial yang sudah tersimpan untuk repo lain.

---

## 12. Rencana kerja

| Tahap | Isi | Estimasi |
|---|---|---|
| **M0** | Repo + scaffold Vite/Phaser, `const.js`, canvas kosong jalan, deploy Vercel pertama | ½ hari |
| **M1** | *Vertical slice*: Stage 1 bisa dimainkan (jalan, lompat, dash, debu, stamina, gerbang, result) | 2–3 hari |
| **M2** | Stage 2 & 3 + tumbler, checkpoint, jubah sakti, set-piece truk & angin | 3–4 hari |
| **M3** | Stage 4 + badai mengejar + epilog surat + kenangan terbuka + galeri | 2–3 hari |
| **M4** | Polish: SFX, musik, parallax, tuning kesulitan, mobile, save, pengaturan | 2 hari |
| **M5** | Uji di HP asli, deploy ke `safina.denimulyawan.com`, halaman surat → `/surat` | ½ hari |

Total realistis **± 2 minggu** (kerja santai, bukan lembur). M1 sudah bisa dipamerkan.

**Urutan pengerjaan yang saya sarankan:** M0 → M1 → tunjukkan ke Mas Deni → baru lanjut.
Lebih baik 1 stage yang enak dimainkan daripada 4 stage setengah jadi.

---

## 13. Risiko & mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Aset seni bikin macet | Tinggi | Mulai prosedural (kode), ganti belakangan; game tetap jalan |
| Scope creep ("tambah boss, tambah stage") | Tinggi | Batasi 4 stage; ide baru masuk `IDE-BARU.md`, bukan ke sprint |
| Kontrol di HP kurang enak | Sedang | Vertical slice dites di HP sejak M1, tombol 64 px, coyote time longgar |
| `lagu.mp3` hak pakai tidak jelas | Sedang | Hanya untuk halaman pribadi (tidak dipublikasi/komersial) |
| Domain lama "hilang" saat pindah | Sedang | Deploy project baru dulu di `*.vercel.app`, pindah domain paling akhir |
| Privasi foto pribadi | Sedang | Foto hanya di balik progres game + `noindex`; pertimbangkan mengecilkan resolusi & watermark |

---

## 14. Yang perlu diputuskan

1. **Judul final** — usulan: `SAPI — Sang Pangeran & Sapi Ajaib`. Ada ide lain?
2. **Jumlah stage** — 4 sudah cukup? Atau 3 yang lebih padat?
3. **Nama sapi** — perlu nama panggilan (mis. "Bowo", "Saprudin") untuk dialog?
4. **Foto** — pakai 4 foto lama saja, atau ada foto/video baru untuk kenangan rahasia?
5. **Bahasa** — Indonesia saja? Perlu versi Inggris untuk teman yang bukan orang Indonesia?
6. **Suara** — cukup SFX prosedural + `lagu.mp3`, atau mau rekam "moo" beneran? 😄
7. **Target waktu** — ada tanggal khusus (ultah/anniversary) yang mau dikejar?

---

## Lampiran A — contoh format level (ASCII)

```
#  = tanah        =  = platform kayu     ^ = paku/genangan
~  = genangan     a  = spawn angkot      t = truk pasir
e  = surat        T  = tumbler           K = kenangan (tersembunyi)
P  = start        G  = gerbang           . = kosong
```

Contoh potongan Stage 2 (`stages.js`):

```js
{
  id: 'priok', nama: 'Jalan Raya Priok', par: 90,
  peta: [
    '........................................',
    '..........e.......K.....................',
    '.....=====.....====....................',
    'P............................a......t.G',
    '########################################',
  ],
  spawns: { angkot: { speed: -70, tiap: 3200 }, truk: { speed: -45, debu: 60 } },
  latar: ['kota', 'tiang', 'debu']
}
```

Parser: satu karakter = satu tile 16×16 px (dikali 2 saat render → 32 px),
tinggi peta 5–9 baris, lebar bebas. Kolom `spawns`/`latar` per stage.

## Lampiran B — bunyi

| Event | Suara |
|---|---|
| lompat | square 220→440 Hz, 90 ms |
| dash | noise burst + lowpass, 180 ms |
| ambil surat | arpeggio C-E-G, 60 ms/nada |
| kena debu | triangle 90 Hz + noise, 200 ms |
| tumbler | sine 660→880, 120 ms |
| **moo** | sawtooth 200→120 Hz + vibrato 6 Hz, 350 ms |
| gerbang | akor mayor lembut, 800 ms |

## Lampiran C — peta layar ↔ repo `sapi`

| URL | Isi |
|---|---|
| `/` | Game (title → worldmap → stage …) |
| `/surat` | Halaman surat lama (utuh, dengan musik & galeri) |
| `/surat#kenangan` | Galeri; kartu ke-4 terbuka kalau `stageTerbuka >= 5` |

---

*Dokumen ini hidup: setiap keputusan baru dicatat di §14 lalu dipindah ke bagian terkait.*
