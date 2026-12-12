# SPESIFIKASI ASET & PROMPT GAMBAR — SAPI v2

Dokumen kerja untuk menghasilkan aset visual. **Belum ada kode aplikasi.**
Tujuan: 6 gambar latar panorama yang gayanya konsisten. Sisanya dibuat dari kode.

---

## 1. Pembagian kerja

| Aset | Dibuat oleh | Alasan |
|---|---|---|
| 6 latar babak (panorama) | **AI generate** (Mas Deni) | butuh "rasa" lukisan, susah dibuat dari kode |
| Karakter: Mas Deni naik sapi + 4 frame jalan | **SVG manual (saya)** | konsisten antar-frame, ringan, bisa dianimasikan mulus |
| Joystick, HUD, polaroid, tombol | **CSS/SVG (saya)** | tajam di semua resolusi, nol byte gambar |
| Debu, angin, cahaya, partikel | **kode (canvas)** | dinamis, ikut gerak kamera |
| 4 foto kenangan | **sudah ada** (`foto-foto/foto1..4`) | asli, jangan digambar ulang |
| Musik | **sudah ada** (`lagu.mp3`) | — |

Jadi yang perlu di-generate: **6 file**. Itu saja.

---

## 2. Aturan teknis (penting, biar tidak diulang)

| Item | Nilai |
|---|---|
| Ukuran | **3440 × 1440 px** (panorama, rasio 2.39:1) |
| Kenapa lebar | kamera hanya menampilkan 2560×1440 (16:9), sisa ±880 px dipakai untuk gerak geser kamera |
| Format | PNG dulu (master), nanti saya kompres ke **WebP q80** (±250–400 KB/file) |
| Nama file | `bg-1-berangkat.png`, `bg-2-stasiun.png`, … `bg-6-sampai.png` |
| Total budget | ≤ 2,5 MB untuk 6 latar (setelah kompres) |
| Larangan | jangan ada teks/huruf, watermark, tanda tangan, manusia, hewan, atau UI di dalam gambar |
| Penting | **jangan ada karakter di latar** — tokohnya ditempel terpisah |

**Komposisi yang saya butuhkan di setiap gambar:**

```
┌──────────────────────────────────────────────┐  ← langit: polos/tenang,
│                                              │    detail minim (biar teks & debu aman)
│                                              │
│            horizon di 62–68% tinggi          │
│    ─────────────────────────────────────     │
│                                              │
│   bawah 25%: tanah/jalan yang relatif polos  │  ← karakter jalan di sini,
│   (detail kecil boleh, tapi jangan ramai)    │    jadi jangan ada objek tinggi
└──────────────────────────────────────────────┘
   kiri 10% & kanan 10%: ruang kosong (pemain bisa berhenti di sini)
```

---

## 3. Gaya & palet (harus sama di 6 gambar)

**Kata kunci gaya tetap** (tempel di setiap prompt):

> `2D game background illustration, warm painterly gouache, soft paper grain, muted amber and terracotta palette, golden dusk light, gentle atmospheric haze, cinematic wide panorama, no characters, no text`

**Palet acuan:**

| Peran | Hex |
|---|---|
| Langit terang | `#F7C873` |
| Langit tengah | `#E5885B` |
| Langit gelap / bayangan | `#A94F3C` |
| Tanah / jalan | `#5A3A24` · `#3A2317` |
| Kabut / debu | `#FFD9A0` |
| Aksen hangat (lampu) | `#FFEB3B` |
| Aksen dingin (kontras) | `#8C2F39` |

Satu-satunya babak yang boleh lebih gelap/dingin: **babak 6** (blue hour) — tapi tetap ada satu sumber cahaya hangat.

---

## 4. Enam prompt

Tempel satu per satu. Ganti bagian `[...]` sesuai catatan.

### Babak 1 — Berangkat

```
Wide panorama of a small village road at the western edge of a Jakarta kampung at golden dusk.
Dirt path curving gently toward the horizon, low tile-roof houses, banana and papaya trees,
laundry lines, wooden power poles with sagging cables, a few parked bicycles, distant low hills
on the left, long warm shadows, thin haze near the ground.
[STYLE] --ar 21:9
```

### Babak 2 — Stasiun

```
Wide panorama of a small commuter train station platform at dusk, seen from the side.
Empty concrete platform, one old wooden bench, rail tracks in the lower foreground,
warm glowing lamp posts, a faded station sign board with NO readable text, distant train
silhouette at the far right, ticket gate on the left, nostalgic quiet mood, soft amber light.
[STYLE] --ar 21:9
```

### Babak 3 — Curug

```
Wide panorama of a narrow forest trail beside a small waterfall in West Java.
Mossy stepping stones, tall palm ferns, shallow clear stream crossing the path, mist near
the water, late afternoon sunlight breaking through the canopy in warm beams, rich green
with amber highlights, calm and intimate.
[STYLE] --ar 21:9
```

### Babak 4 — Hadiah

```
Wide panorama of a cozy home terrace at dusk. A small wooden table near the railing holds a
wrapped gift box with a ribbon, a small pastel tumbler, and a folded dark red cape. Warm
hanging bulb light, potted plants, string lights along the railing, tiled floor, quiet
intimate evening, warm shadows.
[STYLE] --ar 21:9
```

### Babak 5 — Debu Priok

```
Wide panorama of a harbor road in Tanjung Priok during a golden dust storm. Stacked shipping
containers on both sides, silhouetted gantry cranes against a hazy low sun, a container truck
far in the distance, swirling dust haze in warm amber, industrial but soft and nostalgic,
strong backlight, dust catching the light.
[STYLE] --ar 21:9
```

### Babak 6 — Sampai

```
Wide panorama of the front gate of a small Indonesian house at blue hour. A warm porch light
glowing behind the gate, jasmine bushes, low fence, tiled driveway, the last band of amber
light on the horizon, first stars appearing in the deep blue sky, calm, welcoming, a little
melancholic.
[STYLE] --ar 21:9
```

**Ganti `[STYLE]` dengan kata kunci gaya di §3.**

### Negative prompt (pakai di semua)

```
text, letters, signboard with words, watermark, signature, logo, people, human, animal, cow,
3d render, photo, photorealistic, harsh contrast, neon, saturated colors, cartoon outlines,
clutter, busy foreground
```

> Catatan: `cow` masuk negatif karena sapi digambar terpisah. Kalau tool tidak punya kolom
> negatif, tulis di akhir prompt: `avoid: text, people, animals, watermark, 3d render`.

---

## 5. Konsistensi antar-gambar (ini yang paling sering gagal)

1. **Pakai satu seed** kalau tool mendukung — ganti seed hanya untuk variasi.
2. **Urutan generate:** 1 → 5 → 2 → 3 → 6 → 4. Babak 1 jadi "kunci gaya"; sisanya
   di-generate dengan gambar babak 1 sebagai *image reference* (kalau ada fitur `--sref`/`reference image`).
3. **Jangan** menambahkan kata "sunset" di babak 6 (memang blue hour) — kecuali "last band of amber light".
4. Kalau hasilnya terlalu ramai di bawah: tambahkan `clean empty ground in the lower third`.
5. Kalau horizon meleset: tambahkan `horizon line at 65 percent of image height`.

---

## 6. Karakter (dibuat SVG, bukan AI)

Alasan: harus konsisten di 4 frame animasi + 2 pose (jalan, berhenti) + varian memakai jubah.
AI hampir selalu mengubah bentuk sapi antar-frame → animasi jadi goyang.

Spesifikasi yang akan saya gambar:

- Ukuran kanvas karakter 160×160 px (di layar tampil ±96 px tinggi).
- Sapi: badan krem `#F1E1C1`, totol coklat `#6B4226`, tanduk kecil, ekor bergoyang.
- Pangeran: jubah merah `#8C2F39`, mahkota kecil `#FFEB3B`, duduk menyamping.
- 4 frame: `idle`, `walk-1`, `walk-2`, `cloak` (jubah berkibar).
- Semua `viewBox` sama supaya bisa ditukar tanpa geser.

**Kalau tetap mau coba AI untuk karakter** (opsional, buat referensi saja):

```
Character sprite sheet, flat vector illustration, side view facing right: a young Indonesian man
with short black hair wearing a dark red hooded cape, riding a cream-colored cow with brown
spots. Four walk-cycle frames in one horizontal row, same character and same cow in every frame,
thick clean outline, flat colors, plain white background, no text, no shadow.
```

---

## 7. Properti & UI (dibuat SVG/CSS, tidak perlu generate)

| Aset | Bentuk |
|---|---|
| Joystick | lingkaran luar 128 px + knob 56 px, garis tepi krem, transparan 45% |
| Polaroid | frame putih 12 px, bayangan lembut, sudut sedikit miring |
| Amplop surat | SVG 32×26 |
| Tumbler | SVG 18×34 |
| Jubah | SVG 60×80 |
| Tombol lanjut | teks + garis bawah, tanpa kotak |

---

## 8. Checklist sebelum dikirim ke saya

- [ ] 6 file, nama sesuai §2, ukuran 3440×1440
- [ ] tidak ada teks/huruf sama sekali (termasuk papan nama)
- [ ] tidak ada manusia/hewan (sapi digambar terpisah)
- [ ] horizon 62–68%, bawah 25% relatif polos
- [ ] palet senja amber konsisten (kecuali babak 6 lebih biru)
- [ ] langit tidak terlalu ramai di bagian atas
- [ ] sudah dilihat dalam ukuran 16:9 crop (bukan cuma full panorama)

Kirim ke saya → saya cek komposisi, potong ke 16:9, kompres, dan susun jadi urutan babak.

---

## 9. Kalau mau ganti gaya

Ganti kata kunci gaya di §3 dan generate ulang keenamnya (jangan campur gaya):

| Gaya | Kata kunci pengganti |
|---|---|
| Anime hangat | `anime background art, Makoto Shinkai inspired, soft lens flare, detailed clouds` |
| Cat air buku cerita | `children's storybook watercolor, soft edges, visible paper texture, gentle pastel` |
| Pixel art | `16-bit pixel art, limited palette, dithering, side-scroller background, 480x270 upscaled` |
| Flat modern | `flat vector landscape, minimal geometric shapes, long shadows, gradient sky` |

Gaya **painterly gouache senja** (default di dokumen ini) paling cocok dengan surat lama
yang warnanya amber + emoji, dan paling aman untuk ditempeli karakter SVG.
