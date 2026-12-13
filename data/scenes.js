/* ==========================================================================
   Safina — Perjalanan ke Istana
   Satu lokasi = satu paragraf narasi.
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
      { pada: 0.12, isi: 'Semua dimulai dari sini — rumah kecil di Tanah Abang, pukul enam lewat, saat kota masih setengah gelap. Rasa malas selalu menahan aku di depan pintu, tapi aku tetap keluar setiap hari. Bukan karena aku kuat; hanya karena tidak ada yang bisa pergi menggantikanku.' }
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
      { pada: 0.14, isi: 'Naik KRL dari Stasiun Jakarta Kota. Gerbongnya tidak selalu penuh. Empat puluh menit — dan kalau kereta berhenti lama di tengah jalan, itu terasa jauh lebih lama.' }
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
      { pada: 0.3, isi: 'Turun di Tanjung Priok: panas, berdebu, tidak ada yang menyenangkan dari udaranya. Tapi di ujung peron, Denayy sudah berdiri. Kata orang dia pangeran dari Bogor; kami bekerja di kantor yang sama. Dari peron itu kami berangkat bareng ke kantor, setiap hari.' }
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
      { pada: 0.18, isi: 'Kami menyusuri jalan pelabuhan: container di kiri dan kanan, truk yang lewat, debu yang tidak pernah hilang. Denayy tidak pernah berjanji menungguku setiap hari, tapi dia selalu ada tanpa diminta.' }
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
      { pada: 0.2, isi: 'Suatu hari kami pergi ke Curug Cibereum. Airnya dingin. Tidak ada yang ingin buru-buru pulang.' }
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
      'Jaga diri baik-baik ya. Semoga sehat dan bahagia selalu, dan tetap jadi sapi yang selama ini dikenal. 🐮',
      'Terima kasihh!!! 🤍'
    ],
    teks: [
      { pada: 0.55, isi: 'Pulang selalu lebih pelan — kereta malam, lampu kota, badan yang sudah tidak bisa diajak kompromi. Suatu hari Denayy bilang dia pindah kerja: bukan pindah meja, bukan pindah lantai, tapi pindah tempat. Sejak itu tidak ada lagi yang berdiri di ujung peron. Peronnya masih sama, panasnya masih sama, debunya masih sama. Yang hilang cuma satu orang. Aku tetap berangkat setiap pagi. Sendiri.' }
    ]
  }
];
