/* ==========================================================================
   Safina — Perjalanan ke Istana
   Data tiap babak. Mengubah urutan/isi cerita cukup dari file ini.
   ========================================================================== */

window.SCENES = [
  {
    id: 'tanah-abang',
    nama: 'Tanah Abang',
    latar: 'assets/latar/01-pemukiman.jpg',
    zoom: 1.25,          // latar diperbesar supaya ada ruang geser
    garisKaki: 0.845,    // posisi kaki karakter (0 = atas layar, 1 = bawah)
    tinggiKarakter: 340, // tinggi karakter di layar (px desain)
    panjang: 1400,       // panjang lintasan (px dunia)
    teks: [
      { pada: 0.04, isi: 'Pukul enam lewat, Tanah Abang sudah bangun sebelum aku. Aku berangkat ke negeri yang tidak ada di peta — orang menyebutnya Tanjung Priok.' },
      { pada: 0.86, isi: 'Di sana hanya ada container, debu, dan hari yang sama, diulang-ulang. Aku berangkat seperti biasa. Tidak ada yang berbeda.' }
    ],
    berikut: 'jakarta-kota'
  },
  {
    id: 'jakarta-kota',
    nama: 'Stasiun Jakarta Kota',
    latar: 'assets/latar/02-jakarta-kota.jpg',
    zoom: 1.22,
    garisKaki: 0.86,
    tinggiKarakter: 340,
    panjang: 1400,
    teks: [
      { pada: 0.06, isi: 'Gerbong Jakarta Kota tidak sepenuhnya penuh. Masih ada ruang untuk berdiri dengan nyaman, dan itu sudah cukup untukku.' },
      { pada: 0.86, isi: 'Orang-orangnya tetap sama: kepala menunduk, mata setengah mati, tangan menggantung di pegangan. Ada yang tidur tanpa jatuh. Empat puluh menit, dan aku ikut jadi bagian dari keramaian itu.' }
    ],
    berikut: null
  }
];
