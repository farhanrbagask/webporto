// =====================================================================
// SEMESTA KEAHLIAN (latar Hero)
// Foto menjadi pusat. Lima kelompok keahlian (Frontend, Backend, ...) adalah
// "planet" yang mengorbit foto, masing-masing dikelilingi titik-titik:
// satu titik untuk satu keahlian.
// Tekan dan tahan sebuah planet: kamera memperbesar ke planet itu dan setiap
// titik berubah menjadi logo berwarna beserta namanya. Lepas untuk kembali.
//
// Datanya dibaca dari daftar di #keahlian pada index.html; logo dan warnanya
// dari ikon-keahlian.js.
//   1. SIAPKAN  buat orbit, planet, dan satelit
//   2. SUSUN    hitung ukuran orbit dari ukuran foto
//   3. GERAK    gerakkan planet, satelit, kamera, dan foto di setiap frame
//   4. PILIH    sorot atau perbesar satu planet, tampilkan kartu
// Kurung kurawal di luar menjaga nama variabel agar tidak bentrok dengan script.js.
// =====================================================================
{
  const hero = document.getElementById('hero');
  const semesta = document.getElementById('semesta');
  const foto = document.getElementById('foto-profil');
  const teks = hero.querySelector('.hero-teks');
  const tanpaGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Angka acak yang selalu sama setiap kali halaman dibuka (mulberry32),
  // supaya bentuk percikan tidak berubah-ubah saat dimuat ulang
  let benih = 20250214;
  const acak = () => {
    benih = (benih + 0x6d2b79f5) | 0;
    let t = Math.imul(benih ^ (benih >>> 15), 1 | benih);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // ----- 1. SIAPKAN --------------------------------------------------

  // Elemen SVG harus dibuat dengan namespace-nya sendiri
  const buatSvg = (nama, atribut = {}) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', nama);
    for (const [kunci, nilai] of Object.entries(atribut)) el.setAttribute(kunci, nilai);
    return el;
  };

  // Dua lapisan gambar: di belakang foto dan di depan foto. Planet pindah ke
  // lapisan depan saat melintasi sisi bawah orbit, sehingga terlihat mengitari foto.
  // Isi kedua "kamera" ikut membesar saat sebuah planet ditahan.
  const kanvas = buatSvg('svg', { class: 'semesta-garis' });
  // Bintang di latar paling belakang: tidak ikut membesar bersama kamera,
  // hanya bergeser sedikit mengikuti kursor supaya terasa sangat jauh
  const lapisBintang = buatSvg('g', { class: 'bintang', 'aria-hidden': 'true' });
  const kamera = buatSvg('g');
  const lapisOrbit = buatSvg('g', { 'aria-hidden': 'true' });
  const lapisBelakang = buatSvg('g');
  kamera.append(lapisOrbit, lapisBelakang);
  kanvas.append(lapisBintang, kamera);
  semesta.append(kanvas);

  const kanvasDepan = buatSvg('svg', { class: 'semesta-garis semesta-depan' });
  const kameraDepan = buatSvg('g');
  const lapisDepan = buatSvg('g');
  kameraDepan.append(lapisDepan);
  kanvasDepan.append(kameraDepan);
  hero.append(kanvasDepan);

  // Orbit hiasan di sekitar foto, dengan debu yang bergerak di atasnya
  // Garisnya utuh dan boleh lewat di belakang teks; hanya planet yang menghindarinya
  const SKALA_ORBIT = [1, 1.6, 2.25, 2.95, 3.8];
  const orbit = SKALA_ORBIT.map(() => {
    const el = buatSvg('ellipse');
    lapisOrbit.append(el);
    return { el, rx: 0, ry: 0 };
  });
  // Posisi bintang disimpan sebagai pecahan 0..1 lalu dikali ukuran Hero di susun()
  const bintang = Array.from({ length: 120 }, () => {
    const el = buatSvg('circle', { r: 0.35 + acak() ** 3 * 1.1 }); // kebanyakan sangat kecil
    if (acak() < 0.3) {
      el.classList.add('kelip');
      const durasi = 3 + acak() * 5;
      el.style.setProperty('--durasi', `${durasi.toFixed(2)}s`);
      el.style.setProperty('--tunda', `${(-acak() * durasi).toFixed(2)}s`);
    }
    lapisBintang.append(el);
    return { el, fx: acak(), fy: acak() };
  });
  const debu = Array.from({ length: 30 }, (_, i) => {
    const el = buatSvg('circle', { class: 'debu', r: 0.8 + acak() * 1.2 });
    lapisOrbit.append(el);
    return { el, orbit: orbit[i % orbit.length], sudut: acak() * 6.28, laju: 0.00001 + acak() * 0.00002 };
  });

  // Warna merek yang terlalu gelap tidak terlihat di tema gelap (misalnya Express
  // yang hitam). Kecerahannya dihitung supaya CSS bisa menggantinya.
  const kecerahan = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const kelompokSumber = [...document.querySelectorAll('#keahlian .kelompok')];
  const planet = kelompokSumber.map((kelompok, i) => {
    const nama = kelompok.querySelector('h3').textContent;
    const g = buatSvg('g', { class: 'planet', tabindex: '0', role: 'button' });

    // Percikan hiasan di sekitar planet, berputar pelan sebagai satu kelompok
    const percikan = buatSvg('g', { class: 'percikan', 'aria-hidden': 'true' });
    // Tempo kerlip acak untuk tiap titik: durasi berbeda, dan jeda negatif supaya
    // sejak awal tiap titik sudah berada di tengah kerlipnya masing-masing
    const tempo = (el) => {
      const durasi = 2.5 + acak() * 4;
      el.style.setProperty('--durasi', `${durasi.toFixed(2)}s`);
      el.style.setProperty('--tunda', `${(-acak() * durasi).toFixed(2)}s`);
    };
    for (let n = 0; n < 14; n++) {
      const titik = buatSvg('circle', {
        'data-jarak': 0.35 + acak() * 0.75, // dikali radius planet di susun(), tetap di dalam kelompok
        'data-sudut': acak() * 2 * Math.PI,
        r: 0.7 + acak() * 1.2,
      });
      tempo(titik);
      // Garis dari inti ke titik ini, baru tampil saat planet disorot
      percikan.append(buatSvg('line', { class: 'garis-percikan' }), titik);
    }
    const lapisGaris = buatSvg('g', { 'aria-hidden': 'true' });
    // Area tekan: lingkaran tak terlihat seluas kelompok. Tanpanya, SVG hanya
    // menerima klik tepat di bagian yang tergambar (inti dan titik-titik kecil).
    const area = buatSvg('circle', { class: 'area' });
    g.append(area, percikan, lapisGaris);

    const satelit = [...kelompok.querySelectorAll('li')].map((li) => {
      const judul = li.textContent;
      const slug = (li.dataset.proyek ?? '').split(' ');
      const proyek = PROYEK.filter((p) => p.teknologi.includes(judul) || slug.includes(p.slug));
      const data = IKON_KEAHLIAN[li.dataset.ikon];

      // .titik tampil sebelum ditahan; .wujud (logo, lingkaran, nama) saat ditahan
      const s = buatSvg('g', { class: 'satelit', 'aria-hidden': 'true' });
      const wujud = buatSvg('g', { class: 'wujud' });
      wujud.append(buatSvg('circle', { class: 'inti' }));
      if (data) {
        s.style.setProperty('--merek', data.warna);
        if (kecerahan(data.warna) < 0.12) s.dataset.gelap = '';
        if (kecerahan(data.warna) > 0.85) s.dataset.terang = '';
        wujud.append(buatSvg('path', { class: 'logo', d: data.d }));
      } else {
        const singkatan = buatSvg('text', { class: 'logo singkatan', 'text-anchor': 'middle', dy: '.35em' });
        singkatan.textContent = li.dataset.ikon ?? judul.slice(0, 3);
        wujud.append(singkatan);
      }
      const label = buatSvg('text', { class: 'nama', 'text-anchor': 'middle' });
      label.textContent = judul;
      wujud.append(label);
      // .sinar: halo lembut di belakang titik yang terus berdenyut dengan temponya
      // sendiri, jadi bulatan skill di semua planet bersinar bergantian
      tempo(s);
      s.append(
        buatSvg('circle', { class: 'sinar' }),
        buatSvg('circle', { class: 'gema', r: 3 }), // gelombang kecil saat berkedip biru
        buatSvg('circle', { class: 'titik', r: 2.4 }),
        wujud,
      );

      // Dua garis ke satelit: .garis tampil biasa, .aliran adalah kilau yang
      // mengalir dari inti ke bulatan skill saat planet disorot
      const garis = buatSvg('line');
      const aliran = buatSvg('line', { class: 'aliran' });
      lapisGaris.append(garis, aliran);
      g.append(s);
      return { g: s, garis, aliran, judul, proyek, x: 0, y: 0 };
    });

    // Inti planet: cincin untuk gelombang, lingkaran, ikon kelompok, dan nama
    const ikon = kelompok.querySelector('.ikon').cloneNode(true);
    ikon.setAttribute('class', 'ikon-planet');
    const label = buatSvg('text', { class: 'nama-planet', 'text-anchor': 'middle' });
    label.textContent = nama;
    // Satelit dipindah ke akhir supaya logo dan namanya digambar di atas inti planet
    g.append(buatSvg('circle', { class: 'cincin' }), buatSvg('circle', { class: 'inti' }), ikon, label);
    g.append(...satelit.map((s) => s.g));
    g.setAttribute('aria-label', `${nama}: ${satelit.map((s) => s.judul).join(', ')}. Tahan Enter untuk memperbesar`);
    lapisBelakang.append(g);

    return {
      g, nama, satelit, percikan, ikon, label, area,
      jarakSudut: (i / kelompokSumber.length) * 2 * Math.PI, // posisi tetap di lintasan
      putaran: acak() * 6.28, // putaran satelit di sekeliling planet
      layarX: 0, layarY: 0,
      depan: false,
      buka: 0, // 0 sampai 1: seberapa jauh satelit merenggang saat planet ditahan
      tertutup: false,
      sorot: false, // sedang disorot kursor atau fokus keyboard
      besar: 1, // skala planet; sedikit membesar saat disorot
    };
  });

  const kartu = document.createElement('div');
  kartu.className = 'semesta-kartu';
  kartu.setAttribute('aria-hidden', 'true');

  // Gerakan otomatis yang berlangsung lama harus bisa dihentikan pengunjung
  const tombolJeda = document.createElement('button');
  tombolJeda.type = 'button';
  tombolJeda.className = 'kaca bulat semesta-jeda';
  tombolJeda.hidden = tanpaGerak;
  hero.append(kartu, tombolJeda);

  // ----- 2. SUSUN ----------------------------------------------------

  const tengah = { x: 0, y: 0 };
  const jalur = { rx: 0, ry: 0, miring: 0 }; // orbit yang dilalui planet
  let radius = 60; // jarak satelit dari inti planet
  let lebarHero = 0;
  let kotakTeks = null;

  function susun() {
    if (!hero.clientWidth) return; // tersembunyi karena halaman detail terbuka
    lebarHero = hero.clientWidth;
    const tinggiHero = hero.clientHeight;
    // offsetLeft dan offsetWidth tidak terpengaruh transform pada foto
    kotakTeks = {
      kiri: teks.offsetLeft - 16,
      atas: teks.offsetTop - 16,
      kanan: teks.offsetLeft + teks.offsetWidth + 16,
      bawah: teks.offsetTop + teks.offsetHeight + 16,
    };
    const lebarFoto = foto.offsetWidth;
    const tinggiFoto = foto.offsetHeight;
    tengah.x = foto.offsetLeft + lebarFoto / 2;
    tengah.y = foto.offsetTop + tinggiFoto / 2;
    foto.style.transformOrigin = `${-foto.offsetLeft}px ${-foto.offsetTop}px`;

    const layarLebar = matchMedia('(min-width: 60rem)').matches;
    radius = !layarLebar ? 44 : lebarHero < 1200 ? 55 : 63;
    const ukuranSatelit = layarLebar ? 11 : 9.5;
    const ukuranInti = layarLebar ? 23 : 19;

    // Orbit hiasan
    const dasar = lebarFoto * 0.95 + 20;
    const skala = layarLebar ? 1 : Math.min(1, (lebarHero * 0.8) / (dasar * SKALA_ORBIT[3]));
    const pipih = layarLebar ? 0.42 : 0.5;
    orbit.forEach((o, k) => {
      o.rx = dasar * SKALA_ORBIT[k] * skala;
      o.ry = o.rx * pipih;
    });
    // Planet menumpang di orbit kedua, yang ukurannya disesuaikan dengan ruang.
    // Di layar lebar, ruangnya dari tepi kolom teks sampai tepi layar: planet
    // beserta titik-titiknya (1,1 x radius) selalu berada di samping teks, tidak
    // pernah menabraknya. Tingginya cukup untuk melewati atas dan bawah foto.
    const ruang = Math.min(tengah.x - teks.offsetLeft - teks.offsetWidth, lebarHero - tengah.x);
    const orbitPlanet = orbit[1];
    orbitPlanet.rx = layarLebar
      ? Math.max(lebarFoto / 2 + radius + 12, Math.min(360, ruang - radius * 1.1 - 16))
      : lebarHero / 2 - radius - 8;
    orbitPlanet.ry = Math.min(
      // Di layar lebar orbitnya dibuat lebih pipih supaya tetap terasa mendatar
      tinggiFoto / 2 + radius + (layarLebar ? 14 : 30),
      tengah.y - radius - 30, // jangan sampai terpotong di atas Hero
      tinggiHero - tengah.y - radius - 34, // dan tidak di bawah Hero
    );
    jalur.rx = orbitPlanet.rx;
    jalur.ry = orbitPlanet.ry;
    jalur.miring = layarLebar ? -14 : -10;
    for (const o of orbit) {
      o.el.setAttribute('rx', o.rx);
      o.el.setAttribute('ry', o.ry);
    }
    lapisOrbit.setAttribute('transform', `translate(${tengah.x} ${tengah.y}) rotate(${jalur.miring})`);
    for (const b of bintang) {
      b.el.setAttribute('cx', b.fx * lebarHero);
      b.el.setAttribute('cy', b.fy * tinggiHero);
      // Bintang di belakang tulisan disembunyikan: mudah disangka tanda baca
      const { kiri, kanan, atas, bawah } = kotakTeks;
      const x = b.fx * lebarHero;
      const y = b.fy * tinggiHero;
      b.el.style.display = x > kiri && x < kanan && y > atas && y < bawah ? 'none' : '';
    }
    semesta.style.setProperty('--pusat-x', `${tengah.x}px`);
    semesta.style.setProperty('--pusat-y', `${tengah.y}px`);

    for (const p of planet) {
      for (const el of p.g.querySelectorAll(':scope > .inti, :scope > .cincin')) el.setAttribute('r', ukuranInti);
      const u = ukuranInti * 0.95;
      Object.entries({ x: -u / 2, y: -u / 2, width: u, height: u })
        .forEach(([k, v]) => p.ikon.setAttribute(k, v));
      letakkanLabel(p);
      // Seluas titik percikan terjauh (1,1 x radius + 8) ditambah sedikit kelonggaran
      p.area.setAttribute('r', radius * 1.1 + 16);
      for (const c of p.percikan.querySelectorAll('circle')) {
        const jarak = c.dataset.jarak * radius + 8;
        const x = Math.cos(c.dataset.sudut) * jarak;
        const y = Math.sin(c.dataset.sudut) * jarak;
        c.setAttribute('cx', x);
        c.setAttribute('cy', y);
        c.previousElementSibling.setAttribute('x2', x); // garis-percikan miliknya
        c.previousElementSibling.setAttribute('y2', y);
      }
      for (const s of p.satelit) {
        s.g.querySelector('.inti').setAttribute('r', ukuranSatelit);
        s.g.querySelector('.sinar').setAttribute('r', ukuranSatelit * 0.85);
        // Logo 24 x 24 diperkecil supaya pas di dalam lingkaran satelit
        const ul = ukuranSatelit * 1.15;
        s.g.querySelector('path.logo')?.setAttribute('transform', `translate(${-ul / 2} ${-ul / 2}) scale(${ul / 24})`);
        s.g.querySelector('.nama').setAttribute('y', ukuranSatelit + 7);
      }
    }

    gambar();
    if (fokus) arahkanKamera(fokus, true);
    if (terpilih) letakkanKartu();
  }

  // ----- 3. GERAK ----------------------------------------------------

  const kursor = { x: 0, y: 0, tujuanX: 0, tujuanY: 0, terakhir: -Infinity }; // -1 sampai 1
  const kam = { s: 1, x: 0, y: 0 }; // kamera saat ini
  const tujuanKam = { s: 1, x: 0, y: 0 }; // kamera yang dituju
  let sudutLintasan = 0; // seberapa jauh kelima planet sudah berputar
  let kecepatan = 1; // turun ke 0 saat pengunjung menyorot atau menahan
  let waktuTotal = 0;

  // Planet di sisi belakang (atas) berada di atas foto: namanya ditulis di atas
  // inti supaya tidak tertutup foto. Di sisi depan (bawah), namanya di bawah inti.
  const letakkanLabel = (p) => p.label.setAttribute('y', p.depan ? radius + 14 : -(radius + 8));


  const kilau = []; // bulatan skill yang sedang berkedip biru, urut menurut waktu selesainya
  let kilauBerikutnya = 0;

  const keLayar = (x, y) => ({ x: x * kam.s + kam.x, y: y * kam.s + kam.y });

  // jeda: milidetik gerakan (0 saat dijeda); waktuNyata: milidetik sejak frame sebelumnya
  function gambar(jeda = 0, waktuNyata = jeda) {
    waktuTotal += jeda;
    // Tanpa kursor (misalnya di HP), foto bergoyang pelan dengan sendirinya
    if (performance.now() - kursor.terakhir > 2500) {
      kursor.tujuanX = Math.sin(waktuTotal * 0.0007) * 0.5;
      kursor.tujuanY = Math.cos(waktuTotal * 0.0005) * 0.4;
    }
    // Mengejar nilai tujuan sedikit demi sedikit membuat gerakannya halus.
    // Dihitung dari waktu, bukan per frame, supaya sama di layar 60 Hz maupun 120 Hz.
    const halus = (laju) => (tanpaGerak ? 1 : 1 - (1 - laju) ** (waktuNyata / 16.7));
    kursor.x += (kursor.tujuanX - kursor.x) * halus(0.06);
    kursor.y += (kursor.tujuanY - kursor.y) * halus(0.06);
    kecepatan += ((terdiam() ? 0 : 1) - kecepatan) * halus(0.15);
    if (kecepatan < 0.005) kecepatan = 0;
    for (const k of ['s', 'x', 'y']) {
      kam[k] += (tujuanKam[k] - kam[k]) * halus(0.09);
      if (Math.abs(tujuanKam[k] - kam[k]) < 0.001) kam[k] = tujuanKam[k];
    }
    for (const k of [kamera, kameraDepan]) k.setAttribute('transform', `translate(${kam.x} ${kam.y}) scale(${kam.s})`);
    foto.style.transform = `translate(${kam.x}px, ${kam.y}px) scale(${kam.s})`;
    lapisBintang.setAttribute('transform', `translate(${-kursor.x * 6} ${-kursor.y * 4})`);
    foto.style.setProperty('--mx', kursor.x.toFixed(3));
    foto.style.setProperty('--my', kursor.y.toFixed(3));

    // Satu putaran penuh lintasan sekitar 2 menit
    sudutLintasan += jeda * 0.00005 * kecepatan;
    const miring = (jalur.miring * Math.PI) / 180;
    const cos = Math.cos(miring);
    const sin = Math.sin(miring);

    planet.forEach((p, i) => {
      // Titik pada elips lintasan yang diputar sebesar kemiringannya
      const sudut = sudutLintasan + p.jarakSudut;
      const ex = Math.cos(sudut) * jalur.rx;
      const ey = Math.sin(sudut) * jalur.ry;
      // Saat diperbesar, efek kursor dimatikan supaya planet tetap di tengah
      const dalam = fokus ? 0 : 4 + (i % 3) * 3;
      p.layarX = tengah.x + ex * cos - ey * sin - kursor.x * dalam;
      p.layarY = tengah.y + ex * sin + ey * cos - kursor.y * dalam;
      // Membesar sedikit saat disorot, kembali normal saat ditahan supaya ukuran
      // tampilan perbesarnya tetap sama
      p.besar += ((p.sorot && !fokus ? 1.15 : 1) - p.besar) * halus(0.18);
      p.g.setAttribute('transform', `translate(${p.layarX} ${p.layarY}) scale(${p.besar})`);

      // Sisi bawah orbit lebih dekat ke pengunjung: planet digambar di depan foto.
      // Planet yang sedang difokus keyboard tidak dipindah, karena memindahnya
      // di dalam halaman membuat fokusnya hilang.
      const depan = Math.sin(sudut) > 0;
      if (depan !== p.depan && document.activeElement !== p.g) {
        p.depan = depan;
        (depan ? lapisDepan : lapisBelakang).append(p.g);
        letakkanLabel(p);
      }

      // Saat ditahan, satelit merenggang supaya logo dan namanya tidak bertabrakan
      p.buka += ((fokus === p ? 1 : 0) - p.buka) * halus(0.12);
      const jarakSatelit = radius * (1 + 0.4 * p.buka);
      p.putaran += jeda * 0.00012 * kecepatan;
      p.percikan.setAttribute('transform', `rotate(${(-p.putaran * 90) / Math.PI})`);
      p.satelit.forEach((s, n) => {
        const a = p.putaran + (n / p.satelit.length) * 2 * Math.PI;
        // Semua satelit di satu lingkaran dengan jarak yang sama
        s.x = Math.cos(a) * jarakSatelit;
        s.y = Math.sin(a) * jarakSatelit;
        s.g.setAttribute('transform', `translate(${s.x} ${s.y})`);
        for (const l of [s.garis, s.aliran]) {
          l.setAttribute('x2', s.x);
          l.setAttribute('y2', s.y);
        }
      });

      // Planet yang lewat di belakang teks tetap terlihat, tetapi tidak ikut
      // dinyalakan oleh putaran otomatis (lihat tur di bawah)
      const layar = keLayar(p.layarX, p.layarY);
      const tertutup = !fokus && layar.x > kotakTeks.kiri && layar.x < kotakTeks.kanan
        && layar.y > kotakTeks.atas && layar.y < kotakTeks.bawah;
      if (tertutup !== p.tertutup) {
        p.tertutup = tertutup;
        p.g.classList.toggle('tertutup', tertutup);
      }
    });


    // Kedip biru: sesekali satu bulatan skill di planet acak berkedip sebentar.
    // Memakai waktuTotal, jadi ikut berhenti saat animasi dijeda.
    if (jeda && waktuTotal > kilauBerikutnya) {
      kilauBerikutnya = waktuTotal + 500 + Math.random() * 700;
      const calon = planet.filter((p) => p !== fokus && !p.sorot);
      const p = calon[Math.floor(Math.random() * calon.length)];
      const s = p?.satelit[Math.floor(Math.random() * p.satelit.length)];
      if (s && !s.g.classList.contains('berkilau')) {
        s.g.classList.add('berkilau');
        kilau.push({ s, sampai: waktuTotal + 1800 });
      }
    }
    while (kilau.length && kilau[0].sampai < waktuTotal) kilau.shift().s.g.classList.remove('berkilau');

    for (const d of debu) {
      d.sudut += jeda * d.laju;
      d.el.setAttribute('cx', Math.cos(d.sudut) * d.orbit.rx);
      d.el.setAttribute('cy', Math.sin(d.sudut) * d.orbit.ry);
    }
  }

  const kameraDiam = () => ['s', 'x', 'y'].every((k) => kam[k] === tujuanKam[k]);

  // ----- 4. PILIH ----------------------------------------------------

  let fokus = null; // planet yang sedang diperbesar
  let terpilih = null; // { planet, satelit? } yang kartunya tampil
  let sedangDisentuh = false;
  let diamSejak = 0;

  const terdiam = () => sedangDisentuh || Boolean(fokus);

  function arahkanKamera(p, langsung = false) {
    // Planet dipindah ke tempat foto, lalu diperbesar sampai satelitnya
    // (yang merenggang 1,4 kali) berjarak sekitar 160 px dari intinya
    const s = Math.min(2.3, 115 / radius);
    tujuanKam.s = s;
    tujuanKam.x = tengah.x - p.layarX * s;
    tujuanKam.y = tengah.y - p.layarY * s;
    if (langsung) Object.assign(kam, tujuanKam);
  }

  function perbesar(p) {
    if (fokus === p) return;
    fokus?.g.classList.remove('difokus');
    fokus = p;
    p.g.classList.add('difokus');
    hero.classList.add('diperbesar');
    pilih(null);
    arahkanKamera(p);
    hidupkan();
  }

  function perkecil() {
    if (!fokus) return;
    fokus.g.classList.remove('difokus');
    fokus = null;
    hero.classList.remove('diperbesar');
    Object.assign(tujuanKam, { s: 1, x: 0, y: 0 });
    sedangDisentuh = false;
    pilih(null);
    diamSejak = performance.now();
    hidupkan();
  }

  // ringkas: kartu hanya berisi nama
  function pilih(baru, ringkas = false) {
    terpilih?.planet.g.classList.remove('menyala');
    terpilih?.satelit?.g.classList.remove('menyala');
    terpilih = baru;
    kartu.classList.toggle('tampil', Boolean(baru) && !ringkas);
    if (!baru) return;

    const { planet: p, satelit: s } = baru;
    (s ?? p).g.classList.add('menyala');
    if (ringkas) return; // putaran otomatis cukup menyalakan planetnya
    const judul = document.createElement('strong');
    judul.textContent = s ? s.judul : p.nama;
    kartu.replaceChildren(judul);
    if (s && s.proyek.length) {
      const daftar = document.createElement('ul');
      for (const proyek of s.proyek) {
        const li = document.createElement('li');
        li.textContent = proyek.judul;
        daftar.append(li);
      }
      kartu.append('Dipakai di', daftar);
    } else if (s) {
      kartu.append('Belum ada proyek di porto ini');
    } else {
      kartu.append(`Tekan dan tahan untuk melihat ${p.satelit.length} keahlian`);
    }
    letakkanKartu();
  }

  function letakkanKartu() {
    const { planet: p, satelit: s } = terpilih;
    const titik = keLayar(p.layarX + (s?.x ?? 0), p.layarY + (s?.y ?? 0));
    const jarak = s ? 14 * kam.s : radius + 16; // di atas satelit, atau di atas planet
    const { offsetWidth: lebar, offsetHeight: tinggi } = kartu;
    const kiri = Math.max(8, Math.min(titik.x - lebar / 2, lebarHero - lebar - 8));
    const diAtas = titik.y - jarak - tinggi;
    kartu.style.transform = `translate(${kiri}px, ${diAtas > 4 ? diAtas : titik.y + jarak}px)`;
  }

  // ----- Interaksi pengunjung -----
  function sentuh(isi) {
    sedangDisentuh = true;
    pilih(isi);
  }
  function lepas() {
    sedangDisentuh = false;
    diamSejak = performance.now();
    pilih(null);
  }

  // Selama planet ditahan, geser jari atau kursor ke sebuah logo untuk melihat proyeknya
  function sorotSatelitDi(x, y) {
    const el = document.elementFromPoint(x, y)?.closest('.satelit');
    const s = fokus?.satelit.find((sat) => sat.g === el);
    if (s && terpilih?.satelit !== s) pilih({ planet: fokus, satelit: s });
    else if (!s && terpilih) pilih(null);
  }

  const TAHAN = 180; // milidetik sebelum tekanan dianggap "tahan", bukan klik
  for (const p of planet) {
    let pewaktu = 0;
    let ditahan = false;

    const sorot = (nilai) => {
      p.sorot = nilai;
      p.g.classList.toggle('disorot', nilai);
    };
    p.g.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      sorot(true);
      if (!fokus) sentuh({ planet: p });
    });
    p.g.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      sorot(false);
      if (!fokus) lepas();
    });
    p.g.addEventListener('focus', () => sorot(true));
    p.g.addEventListener('blur', () => sorot(false));
    p.g.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault(); // jangan memilih teks atau menggulir
      // Semua gerakan pointer berikutnya tetap dikirim ke planet ini, walaupun keluar darinya
      p.g.setPointerCapture(e.pointerId);
      ditahan = false;
      pewaktu = setTimeout(() => {
        ditahan = true;
        perbesar(p);
      }, TAHAN);
    });
    p.g.addEventListener('pointermove', (e) => {
      if (ditahan) sorotSatelitDi(e.clientX, e.clientY);
    });
    const selesai = () => {
      clearTimeout(pewaktu);
      if (ditahan) perkecil();
      else if (!fokus) sentuh({ planet: p }); // klik atau ketuk singkat: tampilkan petunjuk
      ditahan = false;
    };
    p.g.addEventListener('pointerup', selesai);
    p.g.addEventListener('pointercancel', selesai);
    p.g.addEventListener('contextmenu', (e) => e.preventDefault()); // menu tekan lama di HP

    // Keyboard: tahan Enter atau Spasi
    p.g.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (!e.repeat) perbesar(p);
    });
    p.g.addEventListener('keyup', (e) => {
      if (e.key === 'Enter' || e.key === ' ') perkecil();
    });
    p.g.addEventListener('focus', () => { if (!fokus) sentuh({ planet: p }); });
    p.g.addEventListener('blur', () => {
      perkecil();
      lepas();
    });
  }

  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const kotak = hero.getBoundingClientRect();
    kursor.tujuanX = ((e.clientX - kotak.left) / kotak.width) * 2 - 1;
    kursor.tujuanY = ((e.clientY - kotak.top) / kotak.height) * 2 - 1;
    kursor.terakhir = performance.now();
    // Cahaya tipis yang mengikuti kursor (lihat .semesta::after di CSS)
    semesta.style.setProperty('--cahaya-x', `${e.clientX - kotak.left}px`);
    semesta.style.setProperty('--cahaya-y', `${e.clientY - kotak.top}px`);
    semesta.classList.add('disinari');
  });
  hero.addEventListener('pointerleave', () => {
    kursor.tujuanX = kursor.tujuanY = 0;
    semesta.classList.remove('disinari');
  });

  // Ketuk di tempat lain, atau tekan Esc, untuk menutup kartu petunjuk
  document.addEventListener('pointerdown', (e) => {
    if (sedangDisentuh && !fokus && !e.target.closest('.planet')) lepas();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    perkecil();
    lepas();
  });

  // ----- Putaran animasi -----
  // Saat pengunjung diam, planet menyala bergantian sebagai ajakan untuk ditahan.
  let turTerakhir = 0;
  let frameTerakhir = 0;
  let terlihat = false;
  let dijeda = tanpaGerak;
  let idFrame = 0;

  function putar(waktu) {
    // Dibatasi 50 ms supaya tidak melompat setelah tab lama ditinggalkan
    const selang = Math.min(50, waktu - frameTerakhir);
    frameTerakhir = waktu;
    gambar(dijeda ? 0 : selang, selang);
    if (!dijeda && !terdiam() && waktu - turTerakhir > 3000 && waktu - diamSejak > 1500) {
      turTerakhir = waktu;
      const calon = planet.filter((p) => !p.tertutup && p !== terpilih?.planet);
      pilih(calon.length ? { planet: calon[Math.floor(Math.random() * calon.length)] } : null, true);
    } else if (terpilih && kartu.classList.contains('tampil')) {
      letakkanKartu(); // ikuti planet atau logonya
    }
    // Saat dijeda, frame tetap berjalan sampai kamera selesai bergerak
    idFrame = terlihat && (!dijeda || !kameraDiam()) ? requestAnimationFrame(putar) : 0;
  }

  function hidupkan() {
    if (idFrame || !terlihat) return;
    idFrame = requestAnimationFrame((waktu) => {
      frameTerakhir = waktu;
      putar(waktu);
    });
  }

  function aturJeda(nilai) {
    dijeda = nilai;
    hero.classList.toggle('dijeda', dijeda);
    tombolJeda.setAttribute('aria-label', dijeda ? 'Jalankan animasi' : 'Jeda animasi');
    tombolJeda.innerHTML = `<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="${dijeda ? 'M7 4l13 8-13 8z' : 'M8 5v14M16 5v14'}"/></svg>`;
    if (dijeda && !sedangDisentuh) pilih(null);
    hidupkan();
  }
  tombolJeda.addEventListener('click', () => aturJeda(!dijeda));

  // Hanya bergerak kalau terlihat di layar, supaya hemat baterai
  new IntersectionObserver(([info]) => {
    terlihat = info.isIntersecting;
    if (!terlihat) {
      cancelAnimationFrame(idFrame);
      idFrame = 0;
    }
    hidupkan();
  }).observe(hero);

  // Susun ulang setiap kali ukuran Hero atau teks berubah (layar diputar, font termuat)
  const pengamat = new ResizeObserver(susun);
  for (const el of [hero, teks]) pengamat.observe(el);

  susun();
  aturJeda(tanpaGerak);
}
