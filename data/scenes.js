/* ==========================================================================
   Safina — Perjalanan ke Istana
   Data tiap babak. Mengubah urutan/isi cerita cukup dari file ini.
   ========================================================================== */

window.SCENES = [
  {
    id: 'tanah-abang',
    nama: 'Tanah Abang',
    latar: 'assets/latar/01-pemukiman.jpg',
    garisKaki: 0.845,
    tinggiKarakter: 340,
    deni: null,
    teks: [
      { pada: 0.04, isi: 'Pukul enam lewat, Tanah Abang sudah bangun sebelum aku. Aku berangkat ke negeri yang tidak ada di peta — orang menyebutnya Tanjung Priok.' },
      { pada: 0.86, isi: 'Di sana hanya ada container, debu, dan hari yang sama, diulang-ulang. Aku berangkat seperti biasa. Tidak ada yang berbeda.' }
    ]
  },
  {
    id: 'jakarta-kota',
    nama: 'Stasiun Jakarta Kota',
    latar: 'assets/latar/02-jakarta-kota.jpg',
    garisKaki: 0.86,
    tinggiKarakter: 340,
    deni: null,
    teks: [
      { pada: 0.06, isi: 'Gerbong Jakarta Kota tidak sepenuhnya penuh. Masih ada ruang untuk berdiri dengan nyaman, dan itu sudah cukup untukku.' },
      { pada: 0.86, isi: 'Orang-orangnya tetap sama: kepala menunduk, mata setengah mati, tangan menggantung di pegangan. Ada yang tidur tanpa jatuh. Empat puluh menit, dan aku ikut jadi bagian dari keramaian itu.' }
    ]
  },
  {
    id: 'tanjung-priok',
    nama: 'Tanjung Priok',
    latar: 'assets/latar/03-tanjung-priok.jpg',
    garisKaki: 0.86,
    tinggiKarakter: 340,
    deni: 'tunggu',
    teks: [
      { pada: 0.05, isi: 'Pintu terbuka, udara Priok menyambut — hangat, asin, berdebu. Di ujung peron seseorang sudah berdiri, pura-pura melihat jam.' },
      { pada: 0.55, isi: 'Namanya Deni. Kata orang, pangeran dari Bogor. Aku tidak membantah. Kadang dia sudah ada sebelum kereta datang. Kadang dia yang telat, dan aku yang menunggu.' }
    ]
  },
  {
    id: 'pelabuhan',
    nama: 'Pelabuhan',
    latar: 'assets/latar/04-pelabuhan.jpg',
    garisKaki: 0.87,
    tinggiKarakter: 340,
    deni: 'ikut',
    teks: [
      { pada: 0.06, isi: 'Kami jalan berdua melewati container yang berbaris seperti kota salah gambar. Aku di depan, dia mengikuti dari belakang, di sisi yang kena debu.' },
      { pada: 0.55, isi: 'Dia tidak pernah berjanji menjemput setiap hari. Tapi setiap pagi dia ada, tanpa diminta.' },
      { pada: 0.88, isi: 'Kantornya biasa saja. Tapi kalau ada yang menunggu di depan pintu, tempat itu jadi istana.' }
    ]
  },
  {
    id: 'pelabuhan-sore',
    nama: 'Pelabuhan Sore',
    latar: 'assets/latar/07-pelabuhan-sore.jpg',
    garisKaki: 0.87,
    tinggiKarakter: 340,
    deni: 'ikut',
    teks: [
      { pada: 0.08, isi: 'Sore, jalan yang sama kami lewati lagi — arah sebaliknya. Container masih di sana, truk masih lewat, dan dia masih jalan di sisi yang kena debu.' },
      { pada: 0.6, isi: 'Kali ini tidak ada yang perlu dikejar. Hanya dua orang yang pulang, dan matahari yang pelan-pelan turun di belakang crane.' }
    ]
  },
  {
    id: 'curug',
    nama: 'Curug Cibereum',
    latar: 'assets/latar/05-curug.jpg',
    garisKaki: 0.9,
    tinggiKarakter: 340,
    deni: 'ikut',
    teks: [
      { pada: 0.06, isi: 'Suatu akhir pekan kami ke Curug Cibereum. Bukan berdua — ada teman-teman juga, dan suara mereka memenuhi setapak.' },
      { pada: 0.5, isi: 'Jalannya naik, batu-batunya licin, dan sepatuku salah pilih. Aku jatuh dua kali; Deni pura-pura tidak melihat.' },
      { pada: 0.88, isi: 'Sampai di curug kami duduk dan diam sebentar. Airnya dingin, dan tidak ada yang ingin pulang.' }
    ]
  },
  {
    id: 'malam',
    nama: 'Jakarta Malam',
    latar: 'assets/latar/06-malam.jpg',
    garisKaki: 0.88,
    tinggiKarakter: 340,
    deni: 'ikut-berhenti',
    teks: [
      { pada: 0.05, isi: 'Pulang selalu lebih pelan. Lampu kota menyala satu per satu. Di tengah jalan dia bilang, besok dia ke Bogor.' },
      { pada: 0.42, isi: 'Aku tanya berapa lama. Belum tahu, katanya. Aku tidak bertanya lagi.' },
      { pada: 0.7, isi: 'Beberapa hari kemudian dia bilang harus pergi — mencari diri sendiri. Aku tanya, kalau tidak ketemu. Pulang, jawabnya.' },
      { pada: 0.93, isi: 'Dia berhenti di tengah jalan. Aku jalan terus.' }
    ]
  }
];
