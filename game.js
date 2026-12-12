/* ==========================================================================
   Safina — Perjalanan ke Istana
   Mesin jalan sederhana: latar bergeser, karakter berjalan, teks muncul.
   Tanpa framework, tanpa build. Buka index.html langsung bisa.
   ========================================================================== */

(function () {
  'use strict';

  window.addEventListener('error', function (e) {
    document.title = 'ERR: ' + (e.message || 'unknown');
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    document.title = 'REJ: ' + ((r && r.message) ? r.message : String(r));
  });
  var DEBUG = /debug/.test(location.search);

  // ---------- ukuran dunia desain (semua gambar digambar di ruang ini) ----------
  var W = 1600;
  var H = 900;

  // ---------- state ----------
  var fase = 'judul';        // judul | jalan | teks | selesai
  var sceneIdx = 0;
  var progres = 0;           // 0..1 sepanjang lintasan babak
  var kecepatan = 0;         // px/detik (negatif = mundur)
  var arah = 1;              // 1 = kanan, -1 = kiri
  var teksIdx = 0;           // teks ke berapa di babak ini
  var waktu = 0;
  var faseJalan = 0;         // jarak tempuh untuk ritme langkah
  var langkahTerakhir = 0;
  var fade = 0;              // 0..1 tirai hitam
  var fadeArah = 0;          // -1 memudar masuk, 1 memudar keluar
  var gantiKe = null;

  // ---------- input ----------
  var input = 0;             // -1..1 dari joystick / keyboard
  var tombol = 0;            // -1..1 dari tombol keyboard

  // ---------- elemen ----------
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var elJudul = document.getElementById('judul');
  var elPanel = document.getElementById('panel');
  var elPanelTeks = document.getElementById('panelTeks');
  var elJoystick = document.getElementById('joystick');
  var elKnob = document.getElementById('knob');
  var elPutar = document.getElementById('putar');

  // ---------- gambar ----------
  var aset = {};
  var siap = false;

  function muatGambar(src) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { console.warn('gagal memuat', src); resolve(null); };
      img.src = src;
    });
  }

  function muatSemua() {
    var daftar = ['assets/karakter/safina-kanan.png', 'assets/karakter/deni-kiri.png'];
    window.SCENES.forEach(function (s) { daftar.push(s.latar); });
    var unik = daftar.filter(function (v, i, a) { return a.indexOf(v) === i; });
    return Promise.all(unik.map(function (src) {
      return muatGambar(src).then(function (img) { aset[src] = img; });
    }));
  }

  // ---------- skala & letterbox ----------
  var skala = 1, geserX = 0, geserY = 0;

  function ukur() {
    if (/fixed/.test(location.search)) {
      // mode uji: kanvas selalu 1600x900 supaya bisa diperiksa resolusinya
      canvas.width = 1600; canvas.height = 900;
      skala = 1; geserX = 0; geserY = 0;
      if (siap) gambar();
      return;
    }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var lebar = window.innerWidth;
    var tinggi = window.innerHeight;
    canvas.width = Math.round(lebar * dpr);
    canvas.height = Math.round(tinggi * dpr);
    canvas.style.width = lebar + 'px';
    canvas.style.height = tinggi + 'px';
    skala = Math.min(lebar / W, tinggi / H) * dpr;
    geserX = (canvas.width - W * skala) / 2;
    geserY = (canvas.height - H * skala) / 2;
    // mengubah ukuran canvas menghapus isinya — gambar ulang kalau sudah siap
    if (siap) gambar();
  }

  window.addEventListener('resize', ukur);
  window.addEventListener('orientationchange', function () { setTimeout(ukur, 250); });

  // ---------- partikel debu ----------
  var debu = [];

  function lahirkanDebu(x, y) {
    debu.push({
      x: x + (Math.random() - 0.5) * 24,
      y: y - Math.random() * 6,
      r: 2 + Math.random() * 5,
      umur: 0,
      hidup: 0.9 + Math.random() * 0.6,
      vx: -18 - Math.random() * 30,
      vy: -6 - Math.random() * 14
    });
  }

  function perbaruiDebu(dt) {
    for (var i = debu.length - 1; i >= 0; i--) {
      var d = debu[i];
      d.umur += dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 12 * dt;
      if (d.umur > d.hidup) debu.splice(i, 1);
    }
  }

  // ---------- babak aktif ----------
  function scene() { return window.SCENES[sceneIdx]; }

  // ---------- teks ----------
  function tampilkanTeks(isi) {
    elPanelTeks.textContent = isi;
    elPanel.classList.remove('nonaktif');
    fase = 'teks';
    elJoystick.classList.add('nonaktif');
  }

  function tutupTeks() {
    elPanel.classList.add('nonaktif');
    fase = 'jalan';
    elJoystick.classList.remove('nonaktif');
    teksIdx += 1;
  }

  function lanjut() {
    if (fase === 'teks') { tutupTeks(); }
    else if (fase === 'judul') { mulai(); }
    else if (fase === 'selesai') { location.reload(); }
  }

  function mulai() {
    elJudul.classList.add('nonaktif');
    fase = 'jalan';
    elJoystick.classList.remove('nonaktif');
  }

  function selesai() {
    elPanelTeks.textContent = 'Bersambung…';
    elPanel.querySelector('.lanjut').textContent = 'tap untuk mengulang';
    elPanel.classList.remove('nonaktif');
    elJoystick.classList.add('nonaktif');
    fase = 'selesai';
  }

  document.getElementById('tombolMulai').addEventListener('click', function (e) {
    e.stopPropagation();
    mulai();
  });

  // tap di mana saja untuk melanjutkan teks
  document.getElementById('stage').addEventListener('pointerdown', function (e) {
    if (e.target.closest('#joystick')) return;
    if (e.target.closest('#tombolMulai')) return;
    if (fase === 'teks' || fase === 'judul' || fase === 'selesai') lanjut();
  });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { tombol = 1; e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { tombol = -1; e.preventDefault(); }
    if (e.key === ' ' || e.key === 'Enter') { lanjut(); e.preventDefault(); }
  });

  window.addEventListener('keyup', function (e) {
    if (['ArrowRight', 'ArrowLeft', 'd', 'D', 'a', 'A'].indexOf(e.key) >= 0) tombol = 0;
  });

  // ---------- joystick ----------
  var jari = null;

  function pusatJoystick() {
    var r = elJoystick.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, radius: r.width / 2 - 28 };
  }

  function geserKnob(dx, dy) {
    elKnob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  }

  elJoystick.addEventListener('pointerdown', function (e) {
    if (fase !== 'jalan') return;
    jari = e.pointerId;
    elJoystick.setPointerCapture(jari);
    gerakJari(e);
  });

  elJoystick.addEventListener('pointermove', function (e) {
    if (jari === e.pointerId) gerakJari(e);
  });

  function lepasJari(e) {
    if (jari !== e.pointerId) return;
    jari = null;
    input = 0;
    geserKnob(0, 0);
  }

  elJoystick.addEventListener('pointerup', lepasJari);
  elJoystick.addEventListener('pointercancel', lepasJari);

  function gerakJari(e) {
    var p = pusatJoystick();
    var dx = e.clientX - p.x;
    var dy = e.clientY - p.y;
    var panjang = Math.sqrt(dx * dx + dy * dy);
    if (panjang > p.radius) {
      dx = (dx / panjang) * p.radius;
      dy = (dy / panjang) * p.radius;
    }
    geserKnob(dx, dy * 0.55);
    var nilai = dx / p.radius;
    input = Math.abs(nilai) < 0.15 ? 0 : Math.max(-1, Math.min(1, nilai));
  }

  // ---------- gambar ----------
  function gambarLatar(s) {
    var img = aset[s.latar];
    if (!img) return;
    var tutup = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    var sk = tutup * s.zoom;
    var lw = img.naturalWidth * sk;
    var lh = img.naturalHeight * sk;
    var x = 0;
    if (lw > W) x = -(lw - W) * progres;
    else x = (W - lw) / 2;
    var y = H - lh; // rata bawah: jalan selalu di kaki layar
    ctx.drawImage(img, x, y, lw, lh);
  }

  function posisiKarakter(s) {
    // karakter ditahan di kiri layar — latar yang bergeser (seperti treadmill)
    return { x: W * 0.335, kaki: H * s.garisKaki };
  }

  function gambarKarakter(s) {
    var img = aset['assets/karakter/safina-kanan.png'];
    if (!img) return;
    var p = posisiKarakter(s);
    var tinggi = s.tinggiKarakter;
    var lebar = tinggi * (img.naturalWidth / img.naturalHeight);
    var jalan = Math.abs(kecepatan) > 6;

    // ritme langkah: satu langkah tiap 42 px
    var langkah = faseJalan / 42;
    var naik = jalan ? Math.abs(Math.sin(langkah * Math.PI)) * 7 : 0;
    var miring = jalan ? Math.sin(langkah * Math.PI * 2) * 0.012 : 0;

    // bayangan (mengecil saat badan terangkat)
    ctx.save();
    ctx.globalAlpha = 0.26 - naik * 0.012;
    ctx.fillStyle = '#160b05';
    ctx.beginPath();
    ctx.ellipse(p.x, p.kaki + 4, lebar * (0.42 - naik * 0.005), 9 - naik * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // badan
    ctx.save();
    ctx.translate(p.x, p.kaki - naik);
    ctx.rotate(miring);
    if (arah < 0) ctx.scale(-1, 1);
    ctx.drawImage(img, -lebar / 2, -tinggi, lebar, tinggi);
    ctx.restore();
  }

  function gambarDebu() {
    for (var i = 0; i < debu.length; i++) {
      var d = debu[i];
      var sisa = 1 - d.umur / d.hidup;
      ctx.globalAlpha = 0.16 * sisa;
      ctx.fillStyle = '#f3d2a2';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * (1.6 - sisa * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function gambarTirai() {
    if (fade <= 0) return;
    ctx.fillStyle = 'rgba(8,4,2,' + fade + ')';
    ctx.fillRect(0, 0, W, H);
  }

  // ---------- pembaruan ----------
  function perbarui(dt) {
    waktu += dt;

    if (fase === 'jalan' && siap) {
      var s = scene();
      var dorong = input !== 0 ? input : tombol;
      var target = dorong * 120;
      kecepatan += (target - kecepatan) * Math.min(1, dt * 9);
      if (Math.abs(kecepatan) < 1) kecepatan = 0;
      if (kecepatan > 4) arah = 1;
      if (kecepatan < -4) arah = -1;

      progres += (kecepatan / s.panjang) * dt;
      if (progres < 0) progres = 0;
      if (progres > 1) progres = 1;

      // ritme langkah + debu tiap kaki mendarat
      faseJalan += Math.abs(kecepatan) * dt;
      var idxLangkah = Math.floor(faseJalan / 42);
      if (idxLangkah !== langkahTerakhir) {
        langkahTerakhir = idxLangkah;
        if (Math.abs(kecepatan) > 20) {
          var pk = posisiKarakter(s);
          lahirkanDebu(pk.x - arah * 16, pk.kaki - 2);
        }
      }

      // cek titik teks
      if (teksIdx < s.teks.length && progres >= s.teks[teksIdx].pada) {
        kecepatan = 0;
        tampilkanTeks(s.teks[teksIdx].isi);
      }

      // akhir babak
      if (progres >= 1) {
        if (s.berikut) {
          gantiKe = s.berikut;
          fadeArah = 1;
        } else {
          fase = 'selesai';
          gantiKe = null;
          fadeArah = 1;
        }
      }
    }

    // tirai
    if (fadeArah > 0) {
      fade += dt * 1.6;
      if (fade >= 1) {
        fade = 1;
        if (gantiKe) {
          sceneIdx = window.SCENES.findIndex(function (x) { return x.id === gantiKe; });
          progres = 0; teksIdx = 0; kecepatan = 0; gantiKe = null;
          faseJalan = 0; langkahTerakhir = 0;
          fadeArah = -1;
        } else {
          fadeArah = -1;
          if (fase === 'selesai') selesai();
        }
      }
    } else if (fadeArah < 0) {
      fade -= dt * 1.2;
      if (fade <= 0) { fade = 0; fadeArah = 0; }
    }

    perbaruiDebu(dt);
  }

  // ---------- render ----------
  function gambar() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0c0603';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.setTransform(skala, 0, 0, skala, geserX, geserY);

    var s = scene();
    if (siap) {
      gambarLatar(s);
      gambarDebu();
      gambarKarakter(s);
    }
    if (DEBUG) {
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(20, 20, 120, 120);
      ctx.fillStyle = '#00ff00';
      ctx.fillRect(20, 160, 60, 60);
    }
    gambarTirai();
  }

  // ---------- loop ----------
  var terakhir = 0;

  function loop(t) {
    if (!terakhir) terakhir = t;
    var dt = Math.min(0.05, (t - terakhir) / 1000);
    terakhir = t;
    perbarui(dt);
    gambar();
    requestAnimationFrame(loop);
  }

  // ---------- jalan ----------
  window.__info = function () {
    return {
      fase: fase,
      progres: Math.round(progres * 100) / 100,
      kanvas: [canvas.width, canvas.height],
      aset: Object.keys(aset),
      babak: scene() ? scene().id : null,
      siap: siap,
      kecepatan: Math.round(kecepatan),
      faseJalan: Math.round(faseJalan),
      debu: debu.length
    };
  };

  ukur();
  window.addEventListener('load', ukur);
  window.addEventListener('pageshow', ukur);

  muatSemua().then(function () {
    siap = true;
    ukur(); // pastikan ukuran canvas benar sebelum frame pertama

    // ?auto=1  → langsung masuk permainan (untuk uji tampilan)
    // ?p=0.5   → mulai di tengah lintasan
    // ?shot=1  → gambar satu frame lalu berhenti (untuk tangkapan layar)
    var q = new URLSearchParams(location.search);
    if (q.get('auto')) {
      var p = parseFloat(q.get('p') || '0');
      if (!isNaN(p) && p > 0) { progres = Math.min(1, p); teksIdx = 99; }
      elJudul.style.display = 'none';
      mulai();
      if (q.get('walk')) input = 1;
      perbarui(0.016);
      gambar();
      if (q.get('t')) tampilkanTeks(scene().teks[0].isi);
      if (q.get('shot')) {
        // canvas bisa ter-reset oleh event resize setelah ini — gambar ulang beberapa kali
        [80, 300, 700, 1200].forEach(function (t) { setTimeout(gambar, t); });
        return;
      }
    }

    requestAnimationFrame(loop);
  });
})();
