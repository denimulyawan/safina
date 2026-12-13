/* ==========================================================================
   Safina — Perjalanan ke Istana
   Narasi dari sudut pandang Denay. Satu lokasi = satu paragraf.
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
      { pada: 0.12, isi: 'Namanya Safina. Rumahnya di Tanah Abang. Setiap pagi dia berangkat dari sana pukul enam lewat, saat kota masih setengah gelap. Aku tahu jamnya, karena aku yang menunggu di ujung sana.' }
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
      { pada: 0.14, isi: 'Dia naik KRL dari Stasiun Jakarta Kota. Gerbongnya tidak selalu penuh, tapi perjalanannya tetap makan waktu empat puluh menit. Dan dia tidak pernah mengeluh soal itu.' }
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
      { pada: 0.3, isi: 'Aku menunggu di ujung peron. Udaranya panas dan berdebu, dan dia tetap turun setiap hari dengan wajah yang sama. Dia tidak pernah minta dijemput. Tapi aku selalu berangkat lebih dulu.' }
    ]
  },
  {
    id: 'pelabuhan',
    nama: 'Jalan ke Kantor',
    latar: 'assets/latar/04-pelabuhan.jpg',
    garisKaki: 0.87,
    tinggiKarakter: 340,
    deni: 'ikut',
    teks: [
      { pada: 0.18, isi: 'Kami jalan bareng ke kantor, melewati container dan truk. Aku sempat membelikannya helm, supaya dia tidak kena debu. Dia tidak pernah tahu — atau pura-pura tidak tahu.' }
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
      { pada: 0.2, isi: 'Suatu hari kami pergi ke Curug Cibereum bareng teman-teman. Dia selalu mengeluh capek dan menghembuskan napas panjang. Tapi begitu sampai, dia jadi orang paling bersemangat — sampai pakaiannya basah. Besoknya dia mengeluh lagi, kakinya sakit.' }
    ]
  },
  {
    id: 'malam',
    nama: 'Jakarta Malam',
    latar: 'assets/latar/06-malam.jpg',
    garisKaki: 0.88,
    tinggiKarakter: 340,
    deni: 'ikut-berhenti',
    balon: [
      'Hi Sapiii 🐮',
      'Akhirnya udah di penghujung kisah ya. Makasih banyak untuk waktunya, gaess. Meski kadang kamu menyebalkan, tapi obrolan-obrolan kecil kita selama ini kadang terasa menyenangkan.',
      'Aku seneng udah kenal kamu, walaupun mungkin kita harus berhenti sampai di sini. Jujur, sedih rasanya. Tapi semoga ini bukanlah akhir — semoga masih bisa bertemu di ketidaksengajaan lainnya nanti.',
      'oh iya, jaket nya di pake yaa!!!',
      'Jaga diri baik-baik ya. Semoga sehat dan bahagia selalu, dan tetap jadi sapi yang selama ini dikenal. 🐮',
      'Terima kasihh!!! 🤍'
    ],
    teks: [
      { pada: 0.55, isi: 'Pulangnya selalu lebih pelan. Suatu hari aku harus pindah kerja. Berat, tapi aku tahu dia bisa. Meski dia sering mengeluh, dia tetap berusaha — itu yang bikin aku bangga. Dia sudah melewati banyak pagi sebelum aku ada, dan dia akan baik-baik saja setelah aku tidak ada.' }
    ]
  }
];
