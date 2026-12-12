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
  var KEC_MAX = 250;   // px desain/detik saat joystick penuh
  var LANGKAH = 55;    // satu langkah tiap 55 px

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
      for (var i = 1; i <= 6; i++) daftar.push('assets/karakter/jalan/safina-' + arah + '-' + i + '.png');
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

    if (potret) {
      // HP tegak: gambar di pita atas, sisanya ruang baca
      pitaTinggi = Math.round(canvas.height * 0.58);
      skala = pitaTinggi / H;
      geserX = 0;
      geserY = 0;
      lebarTampak = canvas.width / skala;
    } else {
      // mendatar / laptop: tinggi utuh, lebar mengikuti layar
      pitaTinggi = canvas.height;
      skala = canvas.height / H;
      geserX = 0;
      geserY = 0;
      lebarTampak = canvas.width / skala;
    }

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
    if (fase === 'teks') tutupTeks();
    else if (fase === 'judul') mulai();
    else if (fase === 'selesai') location.reload();
  }

  function mulai() {
    elJudul.classList.add('nonaktif');
    elJudul.style.display = 'none';
    fase = 'jalan';
    elJoystick.classList.remove('nonaktif');
  }

  function selesai() {
    elPanel.querySelector('.lanjut').textContent = 'tap untuk mengulang';
    elPanelTeks.textContent = 'Bersambung…';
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
    input = Math.abs(nilai) < 0.12 ? 0 : Math.max(-1, Math.min(1, nilai));
  }

  // ---------- gambar ----------
  function kamera() {
    var kam = duniaX - lebarTampak * 0.30;
    if (kam < 0) kam = 0;
    var maks = Math.max(0, totalLebar - lebarTampak);
    if (kam > maks) kam = maks;
    return kam;
  }

  function posisiXKarakter() {
    return duniaX - kamera();
  }

  function gambarLintasan() {
    var kam = kamera();

    for (var i = 0; i < dunia.length; i++) {
      var d = dunia[i];
      var sx = d.mulai - kam;
      if (sx > W || sx + d.lebar < 0) continue;

      // gambar ini digambar penuh, kecuali bagian AWAL yang menumpuk dengan
      // gambar sebelumnya — di situ dipakai silang-larut.
      var potongKiri = (i > 0) ? TUMPANG : 0;

      if (potongKiri > 0) {
        // area tumpang: 24 pias dengan alpha bertingkat
        var pias = 24;
        var lebarPias = potongKiri / pias;
        for (var k = 0; k < pias; k++) {
          var px = sx + k * lebarPias;
          var t = (k + 0.5) / pias;          // 0..1
          ctx.save();
          ctx.beginPath();
          ctx.rect(px, 0, lebarPias + 1, H);
          ctx.clip();
          ctx.globalAlpha = Math.min(1, t * 1.15);
          if (d.gambar) ctx.drawImage(d.gambar, sx, 0, d.lebar, H);
          ctx.restore();
        }
        // sisa gambar (setelah area tumpang) digambar penuh
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx + potongKiri, 0, d.lebar - potongKiri, H);
        ctx.clip();
        if (d.gambar) ctx.drawImage(d.gambar, sx, 0, d.lebar, H);
        else { ctx.fillStyle = '#2a1a0e'; ctx.fillRect(sx, 0, d.lebar, H); }
        ctx.restore();
      } else {
        if (d.gambar) ctx.drawImage(d.gambar, sx, 0, d.lebar, H);
        else { ctx.fillStyle = '#2a1a0e'; ctx.fillRect(sx, 0, d.lebar, H); }
      }
    }

    // cahaya hangat tipis di titik sambung (bukan garis, cuma kabut)
    for (var j = 1; j < dunia.length; j++) {
      var bx = dunia[j].mulai - kam + TUMPANG * 0.5;
      if (bx < -260 || bx > W + 260) continue;
      var g = ctx.createRadialGradient(bx, H * 0.72, 10, bx, H * 0.72, 260);
      g.addColorStop(0, 'rgba(255, 238, 210, 0.16)');
      g.addColorStop(1, 'rgba(255, 238, 210, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(bx - 260, 0, 520, H);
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

  function gambarKarakter() {
    var s = sceneDi(duniaX).scene;
    var x = posisiXKarakter();
    var kaki = H * s.garisKaki;
    var HT = s.tinggiKarakter;
    var jalan = Math.abs(kecepatan) > 6;

    // pilih frame: 6 pose per siklus, satu siklus = 2 langkah
    var arahSet = arah < 0 ? 'kiri' : 'kanan';
    var idx = 1;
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
      var dorong = input !== 0 ? input : tombol;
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

      // ujung lintasan
      if (duniaX >= totalLebar - 40 && fase === 'jalan') {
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
      gambarDebu();
      gambarKarakter();
      ctx.restore();
    }

    // potret: leburkan bawah pita gambar ke area baca
    if (potret) {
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
      debu: debu.length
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
      }
      elJudul.style.display = 'none';
      mulai();
      if (q.get('walk')) input = 1;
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
