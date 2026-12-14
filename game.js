/* ==========================================================================
   Safina — Perjalanan ke Istana
   Dunia menyambung: semua latar dirangkai jadi satu lintasan panjang.
   Sambungan antar gambar ditutup gradasi putih supaya tidak terlihat "jahitan".
   Tanpa framework, tanpa build.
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
  var FIXED = /fixed/.test(location.search);
  var TANPA_TEKS = /notxt/.test(location.search);

  // ---------- ukuran dunia desain ----------
  var W = 1600;
  var H = 900;

  // ---------- kecepatan ----------
  var KEC_MAX = 190;   // px desain/detik saat joystick penuh
  var LANGKAH = 52;    // satu langkah tiap 52 px

  // ---------- state ----------
  var fase = 'judul';        // judul | jalan | teks | selesai
  var duniaX = 0;            // posisi Safina sepanjang lintasan (px desain)
  var kecepatan = 0;
  var arah = 1;
  var faseJalan = 0;
  var langkahTerakhir = 0;
  var waktu = 0;
  var fade = 0;
  var fadeArah = 0;
  var siap = false;
  var dunia = [];            // hasil hitung: [{scene, mulai, lebar, gambar}]
  var totalLebar = 0;
  var pemicu = [];           // daftar titik teks di sepanjang lintasan

  // Deni
  var deniAktif = false;
  var deniBergabung = false;
  var deniBerhenti = false;
  var deniX = 0;
  var deniFade = 1;
  var babakTerakhir = '';

  // ---------- input ----------
  var input = 0;
  var tombol = 0;

  // ---------- elemen ----------
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var elJudul = document.getElementById('judul');
  var elPanel = document.getElementById('panel');
  var elPanelTeks = document.getElementById('panelTeks');
  var elJoystick = document.getElementById('joystick');
  var elKnob = document.getElementById('knob');
  var elBalon = document.getElementById('balon');
  var elBalonTeks = document.getElementById('balonTeks');
  var elBalonLanjut = document.getElementById('balonLanjut');
  var elMusik = document.getElementById('musik');
  var elTombolMusik = document.getElementById('tombolMusik');
  var elPetunjuk = document.getElementById('petunjuk');
  var elTombolAkhir = document.getElementById('tombolAkhir');
  var petunjukTampil = false;
  var petunjukAkhirTampil = false;
  var waktuMulai = 0;
  var musikHidup = true;
  var volumeTujuan = 0.5;

  // ---------- aset ----------
  var aset = {};

  function muatGambar(src) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { console.warn('gagal memuat', src); resolve(null); };
      img.src = src;
    });
  }

  function muatSemua() {
    var daftar = [];
    ['kanan', 'kiri'].forEach(function (arah) {
      for (var i = 1; i <= 6; i++) {
        daftar.push('assets/karakter/jalan/safina-' + arah + '-' + i + '.png');
        daftar.push('assets/karakter/jalan/deni-' + arah + '-' + i + '.png');
      }
    });
    window.SCENES.forEach(function (s) { daftar.push(s.latar); });
    var unik = daftar.filter(function (v, i, a) { return a.indexOf(v) === i; });
    return Promise.all(unik.map(function (src) {
      return muatGambar(src).then(function (img) { aset[src] = img; });
    }));
  }

  // ---------- hitung lintasan ----------
  var TUMPANG = 420;   // lebar daerah silang-larut antar gambar

  function bangunDunia() {
    dunia = [];
    pemicu = [];
    totalLebar = 0;

    window.SCENES.forEach(function (s) {
      var img = aset[s.latar];
      var lebar = img ? H * (img.naturalWidth / img.naturalHeight) : W;
      var mulai = Math.max(0, totalLebar - TUMPANG);

      dunia.push({ scene: s, mulai: mulai, lebar: lebar, gambar: img });
      totalLebar = mulai + lebar;

      (s.teks || []).forEach(function (t) {
        pemicu.push({
          x: mulai + t.pada * lebar,
          isi: t.isi,
          sudah: false
        });
      });
    });

    pemicu.sort(function (a, b) { return a.x - b.x; });

    // batas keberanian Deni: tidak melewati Stasiun Tanjung Priok
    deniBatas = 0;
    for (var k = 0; k < dunia.length; k++) {
      if (dunia[k].scene.id === 'tanjung-priok') deniBatas = dunia[k].mulai;
    }
  }

  function sceneDi(x) {
    for (var i = dunia.length - 1; i >= 0; i--) {
      if (x >= dunia[i].mulai) return dunia[i];
    }
    return dunia[0];
  }

  // ---------- skala layar ----------
  var skala = 1, geserX = 0, geserY = 0;
  var lebarTampak = W;
  var potret = false;
  var pitaTinggi = 0;   // tinggi area gambar (px kanvas) saat potret

  function ukur() {
    if (FIXED) {
      canvas.width = 1600; canvas.height = 900;
      skala = 1; geserX = 0; geserY = 0; lebarTampak = W; potret = false;
      if (siap) gambar();
      return;
    }

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var vv = window.visualViewport;
    var lebar = Math.round(vv ? vv.width : window.innerWidth);
    var tinggi = Math.round(vv ? vv.height : window.innerHeight);

    canvas.width = Math.round(lebar * dpr);
    canvas.height = Math.round(tinggi * dpr);
    canvas.style.width = lebar + 'px';
    canvas.style.height = tinggi + 'px';

    potret = tinggi > lebar;

    // satu layar penuh di semua orientasi: tinggi pas, lebar mengikuti layar
    pitaTinggi = canvas.height;
    skala = canvas.height / H;
    geserX = 0;
    geserY = 0;
    lebarTampak = canvas.width / skala;

    if (siap) gambar();
  }

  window.addEventListener('resize', ukur);
  window.addEventListener('orientationchange', function () { setTimeout(ukur, 300); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', ukur);

  // ---------- debu ----------
  var debu = [];

  function lahirkanDebu(x, y) {
    debu.push({
      x: x + (Math.random() - 0.5) * 20,
      y: y - Math.random() * 5,
      r: 2 + Math.random() * 5,
      umur: 0,
      hidup: 0.9 + Math.random() * 0.5,
      vx: -20 - Math.random() * 34,
      vy: -6 - Math.random() * 12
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

  // ---------- teks ----------
  function tampilkanTeks(isi) {
    elPanel.querySelector('.lanjut').textContent = 'tap untuk lanjut';
    elPanelTeks.textContent = isi;
    elPanel.classList.remove('nonaktif');
    fase = 'teks';
    elJoystick.classList.add('nonaktif');
  }

  function tutupTeks() {
    elPanel.classList.add('nonaktif');
    fase = 'jalan';
    elJoystick.classList.remove('nonaktif');
  }

  function lanjut() {
    if (penutup && balonTampil) { majuBalon(); return; }
    if (fase === 'teks') tutupTeks();
    else if (fase === 'judul') mulai();
    else if (fase === 'selesai') location.reload();
  }

  function mulai() {
    elJudul.classList.add('nonaktif');
    elJudul.style.display = 'none';
    fase = 'jalan';
    elJoystick.classList.remove('nonaktif');
    nyalakanMusik();

    petunjukTampil = true;
    petunjukAkhirTampil = false;
    waktuMulai = waktu;
    if (elPetunjuk) { elPetunjuk.textContent = 'geser analog ke kanan →'; elPetunjuk.classList.remove('nonaktif'); }
  }

  // ---------- jalan pintas ke pesan terakhir ----------
  function lompatKeAkhir() {
    var d = null;
    for (var i = 0; i < dunia.length; i++) {
      if (dunia[i].scene.id === 'malam') d = dunia[i];
    }
    if (!d) return;

    duniaX = d.mulai + d.lebar * 0.72;
    pemicu.forEach(function (t) { if (t.x <= duniaX) t.sudah = true; });

    deniBergabung = true;
    deniX = duniaX - 100;
    deniBerhenti = true;
    penutup = true;
    waktuPenutup = 0;
    balonIdx = 0;
    balonSelesai = false;
    faseJalan = 0;

    elJudul.classList.add('nonaktif');
    elJudul.style.display = 'none';
    if (elPetunjuk) elPetunjuk.classList.add('nonaktif');
    fase = 'jalan';
    elJoystick.classList.add('nonaktif');
    nyalakanMusik();

    fade = 1;
    fadeArah = -1;
  }

  if (elTombolAkhir) {
    elTombolAkhir.addEventListener('click', function (e) {
      e.stopPropagation();
      lompatKeAkhir();
    });
  }

  // ---------- musik ----------
  function nyalakanMusik() {
    if (!elMusik || !musikHidup) return;
    elMusik.volume = 0;
    var p = elMusik.play();
    if (p && p.catch) p.catch(function () { });
  }

  function aturMusik() {
    if (!elMusik) return;
    if (!elMusik.paused) {
      var sasaran = (fase === 'teks') ? 0.2 : volumeTujuan;
      elMusik.volume += (sasaran - elMusik.volume) * 0.08;
    }
  }

  if (elTombolMusik) {
    elTombolMusik.addEventListener('click', function (e) {
      e.stopPropagation();
      musikHidup = !musikHidup;
      if (musikHidup) {
        elMusik.play().catch(function () { });
        elTombolMusik.classList.remove('mati');
        elTombolMusik.textContent = '♪';
      } else {
        elMusik.pause();
        elTombolMusik.classList.add('mati');
        elTombolMusik.textContent = '♪';
      }
    });
  }

  function selesai() {
    elPanel.querySelector('.lanjut').textContent = 'tap untuk mengulang';
    elPanelTeks.textContent = 'Selesai.';
    elPanel.classList.remove('nonaktif');
    elJoystick.classList.add('nonaktif');
    fase = 'selesai';
  }

  document.getElementById('tombolMulai').addEventListener('click', function (e) {
    e.stopPropagation();
    mulai();
  });

  document.getElementById('stage').addEventListener('pointerdown', function (e) {
    if (e.target.closest('#joystick')) return;
    if (e.target.closest('#tombolMulai')) return;
    if (e.target.closest('#tombolMusik')) return;
    if (e.target.closest('#tombolAkhir')) return;

    // sudah tamat: tap di mana saja = ulang
    if (fase === 'selesai') { location.reload(); return; }

    if (penutup && balonTampil) { majuBalon(); return; }
    if (fase === 'teks' || fase === 'judul') lanjut();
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
    input = Math.abs(nilai) < 0.12 ? 0 : Math.max(-1, Math.min(1, nilai));
  }

  // ---------- gambar ----------
  function kamera() {
    var kam = duniaX - lebarTampak * (potret ? 0.52 : 0.30);
    if (kam < 0) kam = 0;
    var maks = Math.max(0, totalLebar - lebarTampak);
    if (kam > maks) kam = maks;
    return kam;
  }

  function posisiXKarakter() {
    return duniaX - kamera();
  }

  // kanvas bantu untuk menyambung dua gambar dengan gradasi halus
  var buf = document.createElement('canvas');
  buf.width = 512; buf.height = 900;
  var bctx = buf.getContext('2d');

  function gambarLintasan() {
    var kam = kamera();

    for (var i = 0; i < dunia.length; i++) {
      var d = dunia[i];
      var sx = d.mulai - kam;
      if (sx > lebarTampak || sx + d.lebar < 0) continue;

      if (i === 0) {
        if (d.gambar) ctx.drawImage(d.gambar, sx, 0, d.lebar, H);
        continue;
      }

      var lebarTumpang = TUMPANG;
      var potongSumber = d.gambar ? d.gambar.naturalWidth * (lebarTumpang / d.lebar) : 0;

      // 1) bagian tumpang: gambar baru dengan topeng gradasi
      if (d.gambar && lebarTumpang > 0) {
        buf.width = Math.ceil(lebarTumpang);
        buf.height = H;
        bctx.clearRect(0, 0, lebarTumpang, H);
        bctx.drawImage(d.gambar, 0, 0, potongSumber, d.gambar.naturalHeight, 0, 0, lebarTumpang, H);

        bctx.globalCompositeOperation = 'destination-in';
        var g = bctx.createLinearGradient(0, 0, lebarTumpang, 0);
        g.addColorStop(0.00, 'rgba(0,0,0,0)');
        g.addColorStop(0.25, 'rgba(0,0,0,0.15)');
        g.addColorStop(0.50, 'rgba(0,0,0,0.5)');
        g.addColorStop(0.75, 'rgba(0,0,0,0.85)');
        g.addColorStop(1.00, 'rgba(0,0,0,1)');
        bctx.fillStyle = g;
        bctx.fillRect(0, 0, lebarTumpang, H);
        bctx.globalCompositeOperation = 'source-over';

        ctx.drawImage(buf, sx, 0);
      }

      // 2) sisa gambar setelah area tumpang (tumpang 1 px supaya tidak ada garis rambut)
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx + lebarTumpang - 1, 0, d.lebar - lebarTumpang + 1, H);
      ctx.clip();
      if (d.gambar) ctx.drawImage(d.gambar, sx, 0, d.lebar, H);
      else { ctx.fillStyle = '#2a1a0e'; ctx.fillRect(sx, 0, d.lebar, H); }
      ctx.restore();
    }
  }

  function gambarDebu() {
    for (var i = 0; i < debu.length; i++) {
      var d = debu[i];
      var sisa = 1 - d.umur / d.hidup;
      ctx.globalAlpha = 0.15 * sisa;
      ctx.fillStyle = '#f3d2a2';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * (1.6 - sisa * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ---------- Deni ----------
  var deniJalan = false;
  var deniHadap = 'kanan';   // 'kanan' | 'kiri'
  var deniBatas = 0;         // Deni tidak boleh melewati Stasiun Tanjung Priok ke kiri

  // ---------- balon ucapan & kembang api ----------
  var balonTampil = false;
  var kembang = [];
  var waktuLedak = 0;
  var penutup = false;
  var waktuPenutup = 0;
  var balonIdx = 0;
  var waktuBalon = 0;
  var balonSelesai = false;

  function perbaruiDeni(dt) {
    var d = sceneDi(duniaX);
    var s = d.scene;

    // sebelum bergabung: hanya berdiri di babak tempat dia menunggu
    if (!deniBergabung) {
      deniAktif = (s.deni === 'tunggu');
      if (!deniAktif) { deniFade = Math.max(0, deniFade - dt * 2); return; }

      deniX = d.mulai + 380;
      deniFade = Math.min(1, deniFade + dt);
      deniJalan = false;
      deniHadap = 'kiri';
      if (duniaX > deniX + 40) deniBergabung = true;
      return;
    }

    // setelah bergabung: selalu ada, kecuali sudah berhenti permanen
    deniAktif = true;
    deniFade = Math.min(1, deniFade + dt);
    if (deniBerhenti) { deniJalan = false; return; }

    if (s.id === 'malam' && duniaX > d.mulai + d.lebar * 0.88) {
      deniBerhenti = true;
      deniJalan = false;
      return;
    }

    // ikuti Safina: selalu di BELAKANG arah jalan — dan tidak menyeberang di depannya
    var target = (arah < 0) ? duniaX + 100 : duniaX - 100;
    target = Math.max(target, deniBatas);

    var sisiDeni = deniX - duniaX;
    var sisiTarget = target - duniaX;
    var menyeberang = (sisiDeni * sisiTarget < 0);

    if (menyeberang && Math.abs(sisiDeni) > 25) {
      // dia ada di sisi yang salah: tunggu Safina lewat dulu, jangan jalan ke depannya
      deniJalan = false;
      deniHadap = arah < 0 ? 'kiri' : 'kanan';
      return;
    }

    var gap = target - deniX;
    var langkahMaks = Math.max(120, Math.abs(kecepatan) * 1.2) * dt;

    if (Math.abs(gap) > 3) {
      deniX += (gap > 0 ? 1 : -1) * Math.min(Math.abs(gap), langkahMaks);
      deniHadap = gap > 0 ? 'kanan' : 'kiri';
      deniJalan = true;
    } else {
      // sudah sejajar: kakinya melangkah HANYA kalau Safina masih di dekatnya
      var dekat = Math.abs(duniaX - deniX) < 260;
      deniJalan = Math.abs(kecepatan) > 6 && dekat;
      if (deniJalan) deniHadap = arah < 0 ? 'kiri' : 'kanan';

      // pengaman: kalau dia mentok di batas dan tidak bisa maju, jangan melangkah
      if (deniX <= deniBatas + 0.5 && target <= deniBatas + 0.5) {
        deniJalan = false;
      }
    }
  }

  function gambarDeni() {
    if (!deniAktif || deniFade <= 0.01) return;

    var d = sceneDi(duniaX);
    var s = d.scene;
    var x = deniX - kamera();
    if (x < -320 || x > lebarTampak + 320) return;

    var menunggu = !deniBergabung;
    var set = menunggu ? 'kiri' : deniHadap;
    var idx = 6;   // pose berdiri: kaki rapat

    if (deniJalan) {
      var siklus = faseJalan / (LANGKAH * 2) * 6;
      idx = ((Math.floor(siklus) + 3) % 6 + 6) % 6 + 1;   // kaki bergantian dengan Safina
    }

    var img = aset['assets/karakter/jalan/deni-' + set + '-' + idx + '.png'];
    if (!img) return;

    var HT = s.tinggiKarakter * 1.02 * (potret ? 0.66 : 1);
    var lebar = HT * (img.naturalWidth / img.naturalHeight);
    var kaki = H * s.garisKaki;

    ctx.save();
    ctx.globalAlpha = deniFade * 0.24;
    ctx.fillStyle = '#160b05';
    ctx.beginPath();
    ctx.ellipse(x, kaki + 3, lebar * 0.32, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = deniFade;
    ctx.drawImage(img, x - lebar / 2, kaki - HT, lebar, HT);
    ctx.restore();
  }

  // ---------- kembang api (babak terakhir) ----------
  function ledakKembang(x, y) {
    var warna = ['#FFE9A8', '#FFC46B', '#FF8A6B', '#FFF3D6'][Math.floor(Math.random() * 4)];
    var n = 44;
    for (var i = 0; i < n; i++) {
      var a = (Math.PI * 2 * i) / n + Math.random() * 0.25;
      var sp = 90 + Math.random() * 120;
      kembang.push({
        jenis: 'serpih', x: x, y: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        umur: 0, hidup: 1.1 + Math.random() * 0.7, warna: warna
      });
    }
  }

  function perbaruiKembang(dt) {
    var s = sceneDi(duniaX).scene;

    if (s.id === 'malam' && penutup) {
      waktuLedak -= dt;
      if (waktuLedak <= 0) {
        waktuLedak = 1.1 + Math.random() * 1.2;
        kembang.push({
          jenis: 'roket',
          x: kamera() + lebarTampak * (0.15 + Math.random() * 0.7),
          y: H * 0.62,
          vy: -280 - Math.random() * 70,
          sasaran: H * (0.10 + Math.random() * 0.16),
          umur: 0
        });
      }
    }

    for (var i = kembang.length - 1; i >= 0; i--) {
      var p = kembang[i];
      p.umur += dt;
      if (p.jenis === 'roket') {
        p.y += p.vy * dt;
        p.vy += 70 * dt;
        if (p.y <= p.sasaran || p.umur > 1.6) {
          ledakKembang(p.x, p.y);
          kembang.splice(i, 1);
        }
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 95 * dt;
        p.vx *= 0.99;
        if (p.umur > p.hidup) kembang.splice(i, 1);
      }
    }

    if (kembang.length > 400) kembang.splice(0, kembang.length - 400);
  }

  function gambarKembang() {
    var kam = kamera();
    for (var i = 0; i < kembang.length; i++) {
      var p = kembang[i];
      var sx = p.x - kam;
      if (sx < -40 || sx > lebarTampak + 40) continue;

      if (p.jenis === 'roket') {
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#FFF3D6';
        ctx.beginPath();
        ctx.arc(sx, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        var t = 1 - p.umur / p.hidup;
        ctx.globalAlpha = Math.max(0, t);
        ctx.fillStyle = p.warna;
        ctx.shadowColor = p.warna;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(sx, p.y, 1.4 + 3.2 * t, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
    ctx.globalAlpha = 1;
  }

  // ---------- balon ucapan di atas kepala Denay (manual, tap untuk lanjut) ----------
  function majuBalon() {
    var s = sceneDi(duniaX).scene;
    var daftar = s.balon ? (Array.isArray(s.balon) ? s.balon : [s.balon]) : [];
    if (!penutup || !daftar.length || balonSelesai) return;
    if (balonIdx < daftar.length - 1) {
      balonIdx++;
    } else {
      balonSelesai = true;
      waktuPenutup = 0;
    }
  }

  function perbaruiBalon(dt) {
    var s = sceneDi(duniaX).scene;
    var daftar = s.balon ? (Array.isArray(s.balon) ? s.balon : [s.balon]) : [];
    var tampil = penutup && fase === 'jalan' && deniAktif && daftar.length && fade < 0.2;

    if (!tampil) {
      if (balonTampil) { elBalon.classList.add('nonaktif'); balonTampil = false; }
      return;
    }

    if (!balonTampil) {
      elBalon.classList.remove('nonaktif');
      balonTampil = true;
    }

    elBalonTeks.textContent = daftar[Math.min(balonIdx, daftar.length - 1)];
    elBalonLanjut.classList.toggle('nonaktif', balonIdx >= daftar.length - 1);

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var HT = s.tinggiKarakter * 1.02 * (potret ? 0.66 : 1);
    var kepala = H * s.garisKaki - HT;
    var cssX = (geserX + (deniX - kamera()) * skala) / dpr;
    var cssY = (geserY + kepala * skala) / dpr;

    // jangan sampai balon keluar layar
    var lebarBalon = elBalon.offsetWidth || 220;
    var lebarLayar = canvas.width / dpr;
    cssX = Math.max(lebarBalon / 2 + 8, Math.min(lebarLayar - lebarBalon / 2 - 8, cssX));

    elBalon.style.left = Math.round(cssX) + 'px';
    elBalon.style.top = Math.round(Math.max(10, cssY - 14)) + 'px';
  }

  // ---------- petunjuk di dekat analog ----------
  function perbaruiPetunjukAkhir() {
    if (!elPetunjuk) return;
    var d = sceneDi(duniaX);
    var s = d.scene;
    var teksAkhirSudah = pemicu.length ? pemicu[pemicu.length - 1].sudah : false;
    var tampil = (s.id === 'malam') && teksAkhirSudah && !penutup && fase === 'jalan';

    if (tampil) {
      elPetunjuk.textContent = 'sebentar lagi…';
      elPetunjuk.classList.remove('nonaktif');
      petunjukAkhirTampil = true;
    } else if (petunjukAkhirTampil) {
      elPetunjuk.classList.add('nonaktif');
      petunjukAkhirTampil = false;
    }
  }

  function gambarKarakter() {
    var s = sceneDi(duniaX).scene;
    var x = posisiXKarakter();
    var kaki = H * s.garisKaki;
    var HT = s.tinggiKarakter * (potret ? 0.66 : 1);
    var jalan = Math.abs(kecepatan) > 6;

    // pilih frame: 6 pose per siklus, satu siklus = 2 langkah
    var arahSet = arah < 0 ? 'kiri' : 'kanan';
    var idx = 6;   // pose berdiri: kaki rapat
    if (jalan) {
      var siklus = faseJalan / (LANGKAH * 2) * 6;
      idx = ((Math.floor(siklus) % 6) + 6) % 6 + 1;
    }

    var img = aset['assets/karakter/jalan/safina-' + arahSet + '-' + idx + '.png']
      || aset['assets/karakter/jalan/safina-kanan-1.png'];
    if (!img) return;

    var lebar = HT * (img.naturalWidth / img.naturalHeight);

    ctx.save();
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = '#160b05';
    ctx.beginPath();
    ctx.ellipse(x, kaki + 3, lebar * 0.34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.drawImage(img, x - lebar / 2, kaki - HT, lebar, HT);
  }

  function gambarTirai(tinggi) {
    if (fade <= 0) return;
    ctx.fillStyle = 'rgba(8,4,2,' + fade + ')';
    ctx.fillRect(0, 0, W, tinggi || H);
  }

  // ---------- pembaruan ----------
  function perbarui(dt) {
    waktu += dt;

    if (fase === 'jalan' && siap) {
      var s = sceneDi(duniaX).scene;
      var dorong = penutup ? 0 : (input !== 0 ? input : tombol);
      var target = dorong * KEC_MAX;
      kecepatan += (target - kecepatan) * Math.min(1, dt * 8);
      if (Math.abs(kecepatan) < 1) kecepatan = 0;
      if (kecepatan > 4) arah = 1;
      if (kecepatan < -4) arah = -1;

      duniaX += kecepatan * dt;
      if (duniaX < 0) duniaX = 0;
      if (duniaX > totalLebar - 40) duniaX = totalLebar - 40;

      faseJalan += Math.abs(kecepatan) * dt;
      var idx = Math.floor(faseJalan / LANGKAH);
      if (idx !== langkahTerakhir) {
        langkahTerakhir = idx;
        if (Math.abs(kecepatan) > 30) lahirkanDebu(posisiXKarakter() - arah * 16, H * sceneDi(duniaX).scene.garisKaki - 2);
      }

      // titik teks
      if (!TANPA_TEKS) {
        for (var i = 0; i < pemicu.length; i++) {
          if (!pemicu[i].sudah && duniaX >= pemicu[i].x) {
            pemicu[i].sudah = true;
            kecepatan = 0;
            tampilkanTeks(pemicu[i].isi);
            break;
          }
        }
      }

      perbaruiDeni(dt);

      // penutup: di babak terakhir, berhenti sedikit sebelum ujung cerita
      var dMalam = sceneDi(duniaX);
      var terakhirSudah = !pemicu.length || pemicu[pemicu.length - 1].sudah;
      if (!penutup && dMalam.scene.id === 'malam' && terakhirSudah &&
          duniaX > dMalam.mulai + dMalam.lebar * 0.72) {
        penutup = true;
        waktuPenutup = 0;
        kecepatan = 0;
        deniBerhenti = true;
        elJoystick.classList.add('nonaktif');
      }

      if (penutup) {
        if (balonSelesai) {
          waktuPenutup += dt;
          if (waktuPenutup > 3) { fase = 'selesai'; fadeArah = 1; }
        }
      }

      // ujung lintasan (kalau bukan penutup)
      if (!penutup && duniaX >= totalLebar - 40 && fase === 'jalan') {
        fase = 'selesai';
        fadeArah = 1;
      }
    }

    if (fadeArah > 0) {
      fade += dt * 1.2;
      if (fade >= 1) {
        fade = 1;
        fadeArah = -1;
        if (fase === 'selesai') selesai();
      }
    } else if (fadeArah < 0) {
      fade -= dt * 0.9;
      if (fade <= 0) { fade = 0; fadeArah = 0; }
    }

    perbaruiDebu(dt);
    perbaruiKembang(dt);
    perbaruiBalon(dt);
    perbaruiPetunjukAkhir();
    aturMusik();

    // petunjuk awal: hilang setelah mulai berjalan atau setelah 9 detik
    if (petunjukTampil && (duniaX > 320 || waktu - waktuMulai > 9)) {
      petunjukTampil = false;
      if (elPetunjuk) elPetunjuk.classList.add('nonaktif');
    }
  }

  // ---------- render ----------
  function gambar() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0c0603';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(skala, 0, 0, skala, geserX, geserY);

    if (siap && dunia.length) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, lebarTampak, H);
      ctx.clip();
      gambarLintasan();
      gambarKembang();
      gambarDebu();
      gambarDeni();
      gambarKarakter();
      ctx.restore();
    }

    // potret: seluruh layar dipakai gambar, tidak ada pita
    if (false) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      var g = ctx.createLinearGradient(0, pitaTinggi - 90, 0, pitaTinggi + 8);
      g.addColorStop(0, 'rgba(12,6,3,0)');
      g.addColorStop(1, 'rgba(12,6,3,1)');
      ctx.fillStyle = g;
      ctx.fillRect(0, pitaTinggi - 90, canvas.width, 100);
    }

    ctx.setTransform(skala, 0, 0, skala, geserX, geserY);
    if (DEBUG) {
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(20, 20, 100, 100);
    }
    gambarTirai(potret ? pitaTinggi / skala : H);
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

  // ---------- info uji ----------
  window.__info = function () {
    return {
      fase: fase,
      duniaX: Math.round(duniaX),
      total: Math.round(totalLebar),
      kecepatan: Math.round(kecepatan),
      kanvas: [canvas.width, canvas.height],
      skala: Math.round(skala * 100) / 100,
      debu: debu.length,
      deniAktif: deniAktif,
      deniX: Math.round(deniX),
      deniBerhenti: deniBerhenti,
      balon: balonTampil,
      balonX: elBalon.style.left,
      deniLayar: Math.round(deniX - kamera()),
      kembang: kembang.length
    };
  };

  // ---------- mulai ----------
  ukur();
  muatSemua().then(function () {
    siap = true;
    bangunDunia();
    ukur();

    var q = new URLSearchParams(location.search);
    if (q.get('auto')) {
      var p = parseFloat(q.get('p') || '0');
      if (!isNaN(p) && p > 0) {
        duniaX = p * totalLebar;
        pemicu.forEach(function (t) { if (t.x <= duniaX) t.sudah = true; });
        // kalau mulai di tengah cerita, anggap Deni sudah bergabung
        if (duniaX > deniBatas) { deniBergabung = true; deniX = duniaX - 100; }
      }
      elJudul.style.display = 'none';
      mulai();
      if (q.get('join')) { deniBergabung = true; deniX = Math.max(duniaX - 100, deniBatas); }
      if (q.get('walk')) { var wv = parseFloat(q.get('walk')); input = isNaN(wv) ? 1 : wv; }
      perbarui(0.016);
      gambar();
      if (q.get('t')) {
        var belum = pemicu.filter(function (x) { return !x.sudah; })[0] || pemicu[0];
        if (belum) tampilkanTeks(belum.isi);
      }
      if (q.get('shot')) {
        [80, 300, 700].forEach(function (ms) { setTimeout(gambar, ms); });
        return;
      }
    }

    requestAnimationFrame(loop);
  });
})();
