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
      { pada: 0.05, isi: 'Semua dimulai dari sini. Rumah kecil di Tanah Abang, pukul enam lewat, saat kota masih setengah gelap.' },
      { pada: 0.5, isi: 'Rasa malas selalu menahan aku di depan pintu. Tapi aku tetap keluar, setiap hari, ke Tanjung Priok.' },
      { pada: 0.88, isi: 'Bukan karena aku kuat. Hanya karena tidak ada yang bisa pergi menggantikanku.' }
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
      { pada: 0.06, isi: 'Naik KRL dari Stasiun Jakarta Kota. Gerbongnya tidak selalu penuh, tapi selalu cukup ramai untuk membuatku berdiri sampai Priok.' },
      { pada: 0.5, isi: 'Empat puluh menit. Kalau kereta berhenti lama di tengah jalan, bisa lebih. Dan itu terasa jauh lebih lama.' }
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
      { pada: 0.05, isi: 'Turun di Tanjung Priok: panas, berdebu, dan tidak ada yang menyenangkan dari udaranya.' },
      { pada: 0.45, isi: 'Di ujung peron, Deni sudah berdiri. Kata orang dia pangeran dari Bogor. Kami bekerja di kantor yang sama.' },
      { pada: 0.85, isi: 'Dari peron itu kami berangkat bareng ke kantor. Setiap hari.' }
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
      { pada: 0.06, isi: 'Kami menyusuri jalan pelabuhan: container di kiri dan kanan, truk yang lewat, debu yang tidak pernah hilang.' },
      { pada: 0.55, isi: 'Dia tidak pernah berjanji menungguku setiap hari. Tapi dia selalu ada, tanpa diminta.' },
      { pada: 0.88, isi: 'Begitu sampai di depan kantor, dia berhenti. Aku masuk. Setiap pagi, begitu.' }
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
      { pada: 0.06, isi: 'Suatu hari kami pergi ke Curug Cibereum. Bukan acara kantor — cuma kami, teman-teman sendiri, yang butuh pergi sebentar.' },
      { pada: 0.45, isi: 'Jalannya naik, batunya licin, sepatuku salah pilih. Aku jatuh dua kali. Deni pura-pura tidak melihat.' },
      { pada: 0.88, isi: 'Di bawah curug kami duduk dan berfoto. Airnya dingin. Tidak ada yang ingin buru-buru pulang.' }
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
      { pada: 0.05, isi: 'Pulang selalu lebih pelan. Kereta malam, lampu kota, badan yang sudah tidak bisa diajak kompromi.' },
      { pada: 0.4, isi: 'Di stasiun kami berpisah: dia pulang ke Bogor, aku balik ke Tanah Abang.' },
      { pada: 0.7, isi: 'Suatu hari dia bilang tidak bisa mengantar seperti biasa. Ada urusan di Bogor yang harus dia selesaikan sendiri.' },
      { pada: 0.92, isi: 'Hari itu dia tetap mengantar aku sampai depan kantor. Besoknya, aku berangkat sendiri.' }
    ]
  }
];
