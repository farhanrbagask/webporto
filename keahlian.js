// =====================================================================
// RASI KEAHLIAN
// Mengubah daftar keahlian di index.html menjadi rasi bintang interaktif.
// Alurnya:
//   1. SIAPKAN  baca daftar dari HTML, buat tombol, garis, dan kartu
//   2. SUSUN    hitung letak setiap titik sesuai lebar layar
//   3. GERAK    geser semuanya sedikit di setiap frame
//   4. PILIH    nyalakan satu titik dan tampilkan kartunya
// Kurung kurawal di luar menjaga nama variabel agar tidak bentrok dengan script.js.
// =====================================================================
{
  const rasi = document.getElementById('rasi');
  const tanpaGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ----- 1. SIAPKAN --------------------------------------------------

  // Elemen SVG harus dibuat dengan namespace-nya sendiri
  const buatSvg = (nama, atribut = {}) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', nama);
    for (const [kunci, nilai] of Object.entries(atribut)) el.setAttribute(kunci, nilai);
    return el;
  };

  const garis = buatSvg('svg', { class: 'rasi-garis', 'aria-hidden': 'true' });
  const orbit = [0.2, 0.34, 0.48, 0.62].map((skala) => ({ skala, el: buatSvg('ellipse') }));
  const debu = Array.from({ length: 8 }, (_, i) => ({
    orbit: orbit[i % orbit.length],
    sudut: i * 2.4,
    laju: 0.00003 + i * 0.000006,
    el: buatSvg('circle', { r: 1.5 + (i % 3) * 0.5 }),
  }));
  garis.append(...orbit.map((o) => o.el), ...debu.map((d) => d.el));

  const proyekYangMemakai = (nama, slugTambahan) =>
    PROYEK.filter((p) => p.teknologi.includes(nama) || slugTambahan.includes(p.slug));

  const kelompok = [...rasi.querySelectorAll('.kelompok')].map((el) => {
    const pusat = { el: el.querySelector('h3'), ikon: el.querySelector('.ikon') };
    const nama = pusat.el.textContent;

    const bintang = [...el.querySelectorAll('li')].map((li) => {
      const judul = li.textContent;
      const proyek = proyekYangMemakai(judul, (li.dataset.proyek ?? '').split(' '));

      const tombol = document.createElement('button');
      tombol.type = 'button';
      tombol.className = 'bintang';
      tombol.textContent = judul;
      if (proyek.length) {
        // Isi kartu juga tersedia untuk pembaca layar
        const keterangan = document.createElement('span');
        keterangan.className = 'khusus-pembaca-layar';
        keterangan.textContent = `, dipakai di ${proyek.map((p) => p.judul).join(' dan ')}`;
        tombol.append(keterangan);
      }
      li.replaceChildren(tombol);

      const garisnya = buatSvg('line');
      garis.append(garisnya);
      return { el: li, tombol, garis: garisnya, judul, proyek, fase: Math.random() * 6.28 };
    });

    const k = { el, nama, pusat, bintang };
    for (const b of bintang) b.kelompok = k;
    return k;
  });
  const semuaBintang = kelompok.flatMap((k) => k.bintang);

  const inti = document.createElement('div');
  inti.className = 'rasi-inti';
  inti.innerHTML = '<img src="assets/img/logo/frb.webp" alt="" width="160" height="160">';

  const kartu = document.createElement('div');
  kartu.className = 'rasi-kartu';
  kartu.setAttribute('aria-hidden', 'true');

  // Gerakan otomatis yang berlangsung lama harus bisa dihentikan pengunjung
  const tombolJeda = document.createElement('button');
  tombolJeda.type = 'button';
  tombolJeda.className = 'kaca bulat rasi-jeda';
  tombolJeda.hidden = tanpaGerak;

  rasi.prepend(garis, inti);
  rasi.append(kartu, tombolJeda);
  rasi.classList.add('hidup');

  // ----- 2. SUSUN ----------------------------------------------------

  const batasi = (nilai, min, maks) => Math.max(min, Math.min(maks, nilai));

  // Letak awal titik adalah lingkaran. Di sini titik yang bertumpuk saling
  // didorong sedikit demi sedikit. Mengembalikan true kalau semuanya mendapat ruang.
  function renggangkan(bintang, pusat, sel) {
    for (let putaran = 0; putaran < 400; putaran++) {
      let adaTumpukan = false;
      for (const a of bintang) {
        for (const b of [pusat, ...bintang]) {
          if (a === b) continue;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const tumpukX = (a.lebar + b.lebar) / 2 + 8 - Math.abs(dx);
          const tumpukY = (a.tinggi + b.tinggi) / 2 + 8 - Math.abs(dy);
          if (tumpukX <= 0 || tumpukY <= 0) continue;
          adaTumpukan = true;
          // Geser lewat jalan terpendek, kecuali ke samping sudah mentok di tepi sel
          const arahX = dx < 0 ? -1 : 1;
          const ujungX = a.x + arahX * (tumpukX + a.lebar / 2);
          const muatX = ujungX >= sel.kiri && ujungX <= sel.kanan;
          if (tumpukX < tumpukY && muatX) a.x += arahX * (tumpukX / 2 + 0.5);
          else a.y += (dy < 0 ? -1 : 1) * (tumpukY / 2 + 0.5);
        }
        const x = batasi(a.x, sel.kiri + a.lebar / 2, sel.kanan - a.lebar / 2);
        const y = batasi(a.y, sel.atas + a.tinggi / 2, sel.bawah - a.tinggi / 2);
        // Ditarik ke dalam batas bisa menimbulkan tumpukan baru, jadi periksa lagi
        if (x !== a.x || y !== a.y) adaTumpukan = true;
        a.x = x;
        a.y = y;
      }
      if (!adaTumpukan) return true;
    }
    return false;
  }

  // Cadangan untuk layar sangat sempit: baris-baris di atas dan di bawah pusat.
  // Titik terlebar ditempatkan lebih dulu, yang kecil mengisi sisa ruangnya.
  function susunBerbaris(bintang, pusat, sel) {
    const celah = 8;
    const baris = [];
    for (const b of [...bintang].sort((a, c) => c.lebar - a.lebar)) {
      let tujuan = baris.find((r) => r.lebar + celah + b.lebar <= sel.kanan - sel.kiri);
      if (!tujuan) baris.push((tujuan = { lebar: -celah, isi: [] }));
      tujuan.isi.push(b);
      tujuan.lebar += celah + b.lebar;
    }
    baris.forEach(({ lebar, isi }, i) => {
      const arah = i % 2 ? 1 : -1; // bergantian: atas, bawah, atas, ...
      const jarak = pusat.tinggi / 2 + 24 + Math.floor(i / 2) * 42;
      let kiri = pusat.x - lebar / 2;
      for (const b of isi) {
        b.x = kiri + b.lebar / 2;
        b.y = pusat.y + arah * jarak;
        kiri += b.lebar + celah;
      }
    });
  }

  const tengah = { x: 0, y: 0 };
  let lebarTerakhir = 0;

  function susun() {
    const lebar = rasi.clientWidth;
    lebarTerakhir = lebar;

    // Bidang dibagi menjadi sel: 3 kolom di desktop, 2 di tablet, 1 di HP.
    // Satu sel dipakai logo FRB, kecuali di HP karena ruangnya sempit.
    const kolom = lebar >= 900 ? 3 : lebar >= 600 ? 2 : 1;
    const tinggiSel = kolom === 1 ? 250 : 290;
    const isiSel = [...kelompok];
    inti.hidden = kolom === 1;
    if (kolom > 1) isiSel.splice(kolom === 3 ? 1 : 2, 0, 'inti');
    const lebarSel = lebar / kolom;
    const tinggi = Math.ceil(isiSel.length / kolom) * tinggiSel;
    // Di HP, sisakan baris di bawah untuk tombol jeda
    rasi.style.height = `${tinggi + (kolom === 1 ? 48 : 0)}px`;

    tengah.x = lebar / 2;
    tengah.y = tinggi / 2;

    isiSel.forEach((isi, i) => {
      const x = ((i % kolom) + 0.5) * lebarSel;
      const y = (Math.floor(i / kolom) + 0.5) * tinggiSel;
      if (isi === 'inti') {
        inti.x = x;
        inti.y = y;
        tengah.x = x;
        tengah.y = y;
        return;
      }

      const { pusat, bintang } = isi;
      Object.assign(pusat, { x, y, lebar: pusat.el.offsetWidth, tinggi: pusat.el.offsetHeight });
      for (const b of bintang) {
        b.lebar = b.el.offsetWidth;
        b.tinggi = b.el.offsetHeight;
      }
      const tepi = kolom === 1 ? 2 : 10;
      const sel = {
        kiri: x - lebarSel / 2 + tepi,
        kanan: x + lebarSel / 2 - tepi,
        atas: y - tinggiSel / 2 + 6,
        bawah: y + tinggiSel / 2 - 6,
      };
      // Kalau ada yang tidak muat, putar susunan awalnya sedikit lalu coba lagi
      let muat = false;
      for (let percobaan = 0; percobaan < 16 && !muat; percobaan++) {
        bintang.forEach((b, n) => {
          const sudut = (n / bintang.length) * 2 * Math.PI - Math.PI / 2 + i * 0.5 + percobaan * 0.4;
          b.x = x + Math.cos(sudut) * lebarSel * 0.33;
          b.y = y + Math.sin(sudut) * tinggiSel * 0.36;
        });
        muat = renggangkan(bintang, pusat, sel);
      }
      if (!muat) susunBerbaris(bintang, pusat, sel);
      for (const b of bintang) {
        b.balik = b.x < pusat.x;
        b.el.classList.toggle('balik', b.balik);
      }
    });

    for (const { skala, el } of orbit) {
      el.setAttribute('cx', tengah.x);
      el.setAttribute('cy', tengah.y);
      el.setAttribute('rx', lebar * skala * (kolom === 1 ? 1.4 : 1));
      el.setAttribute('ry', tinggi * skala * 0.8);
    }
    gambar(0);
    if (terpilih) letakkanKartu();
  }

  // ----- 3. GERAK ----------------------------------------------------

  const kursor = { x: 0, y: 0, tujuanX: 0, tujuanY: 0 }; // -1 sampai 1 dari tengah bidang

  function gambar(waktu) {
    // Mengejar kursor 6% per frame membuat gerakannya terasa halus
    kursor.x += (kursor.tujuanX - kursor.x) * 0.06;
    kursor.y += (kursor.tujuanY - kursor.y) * 0.06;

    kelompok.forEach((k, i) => {
      const dalam = 4 + (i % 3) * 3; // kelompok "lebih dekat" bergeser lebih jauh
      const geserX = -kursor.x * dalam;
      const geserY = -kursor.y * dalam;
      const { pusat } = k;
      const pusatX = pusat.x + geserX;
      const pusatY = pusat.y + geserY;
      pusat.el.style.transform = `translate(${pusatX}px, ${pusatY}px) translate(-50%, -50%)`;

      for (const b of k.bintang) {
        const x = b.x + geserX + Math.sin(waktu * 0.0007 + b.fase) * 2.5;
        const y = b.y + geserY + Math.cos(waktu * 0.0009 + b.fase) * 2.5;
        b.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
        // Garis dari tengah ikon ke titik bulat di ujung tombol
        b.garis.setAttribute('x1', pusatX);
        b.garis.setAttribute('y1', pusatY - 12);
        b.garis.setAttribute('x2', x + (b.balik ? 1 : -1) * (b.lebar / 2 - 10));
        b.garis.setAttribute('y2', y);
      }
    });

    for (const d of debu) {
      const sudut = d.sudut + waktu * d.laju;
      d.el.setAttribute('cx', tengah.x + Math.cos(sudut) * d.orbit.el.getAttribute('rx'));
      d.el.setAttribute('cy', tengah.y + Math.sin(sudut) * d.orbit.el.getAttribute('ry'));
    }

    inti.style.transform = `translate(${inti.x}px, ${inti.y}px) translate(-50%, -50%)`;
    inti.style.setProperty('--miring-x', `${-kursor.y * 18}deg`);
    inti.style.setProperty('--miring-y', `${kursor.x * 24}deg`);
  }

  // ----- 4. PILIH ----------------------------------------------------

  let terpilih = null;

  function pilih(bintang) {
    terpilih?.tombol.classList.remove('terpilih');
    terpilih = bintang;
    for (const k of kelompok) {
      const menyala = k === bintang?.kelompok;
      k.el.classList.toggle('menyala', menyala);
      for (const b of k.bintang) b.garis.classList.toggle('menyala', menyala);
    }
    kartu.classList.toggle('tampil', Boolean(bintang));
    if (!bintang) return;

    bintang.tombol.classList.add('terpilih');
    const judul = document.createElement('strong');
    judul.textContent = bintang.judul;
    kartu.replaceChildren(judul, bintang.proyek.length ? 'Dipakai di' : bintang.kelompok.nama);
    if (bintang.proyek.length) {
      const daftar = document.createElement('ul');
      for (const p of bintang.proyek) {
        const li = document.createElement('li');
        li.textContent = p.judul;
        daftar.append(li);
      }
      kartu.append(daftar);
    }
    letakkanKartu();
  }

  function letakkanKartu() {
    const { x, y, lebar, tinggi, balik, kelompok: { pusat } } = terpilih;
    const { offsetWidth: lebarKartu, offsetHeight: tinggiKartu } = kartu;
    const jarak = tinggi / 2 + 10;
    // Kartu melebar menjauhi pusat kelompok supaya tidak menutupinya
    const kiri = batasi(
      balik ? x + lebar / 2 - lebarKartu : x - lebar / 2,
      0,
      rasi.clientWidth - lebarKartu,
    );
    const diAtas = y - jarak - tinggiKartu;
    const diBawah = y + jarak;
    const lewatBawah = diBawah + tinggiKartu > rasi.clientHeight + 60;
    const atas = (y < pusat.y && diAtas > -60) || lewatBawah ? diAtas : diBawah;
    kartu.style.transform = `translate(${kiri}px, ${atas}px)`;
  }

  // ----- Interaksi pengunjung -----
  let sentuhanTerakhir = -Infinity;
  let sedangDisentuh = false;

  function sentuh(bintang) {
    sedangDisentuh = true;
    rasi.classList.add('disentuh');
    pilih(bintang);
  }
  function lepas() {
    sedangDisentuh = false;
    sentuhanTerakhir = performance.now();
    rasi.classList.remove('disentuh');
    pilih(null);
  }

  for (const b of semuaBintang) {
    b.tombol.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') sentuh(b); });
    b.tombol.addEventListener('focus', () => sentuh(b));
    b.tombol.addEventListener('click', () => sentuh(b));
    b.tombol.addEventListener('blur', lepas);
  }
  rasi.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const kotak = rasi.getBoundingClientRect();
    kursor.tujuanX = ((e.clientX - kotak.left) / kotak.width) * 2 - 1;
    kursor.tujuanY = ((e.clientY - kotak.top) / kotak.height) * 2 - 1;
  });
  rasi.addEventListener('pointerleave', (e) => {
    kursor.tujuanX = 0;
    kursor.tujuanY = 0;
    if (e.pointerType === 'mouse') lepas();
  });
  // Di HP: ketuk di luar titik, atau tekan Esc, untuk menutup kartu
  document.addEventListener('pointerdown', (e) => {
    if (sedangDisentuh && !e.target.closest('.bintang')) lepas();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sedangDisentuh) lepas(); });

  // ----- Putaran animasi -----
  // Saat pengunjung diam, keahlian yang dipakai di proyek menyala bergantian.
  const tur = semuaBintang.filter((b) => b.proyek.length);
  let turTerakhir = 0;
  let terlihat = false;
  let dijeda = tanpaGerak;
  let idFrame = 0;

  function putar(waktu) {
    gambar(waktu);
    if (!sedangDisentuh && waktu - turTerakhir > 2800 && waktu - sentuhanTerakhir > 2500) {
      turTerakhir = waktu;
      // Pilih acak dari kelompok lain supaya nyalanya berpindah-pindah
      const calon = tur.filter((b) => b.kelompok !== terpilih?.kelompok);
      pilih(calon[Math.floor(Math.random() * calon.length)]);
    }
    idFrame = requestAnimationFrame(putar);
  }

  // Hanya bergerak kalau terlihat di layar dan tidak dijeda, supaya hemat baterai
  function aturPutaran() {
    cancelAnimationFrame(idFrame);
    if (terlihat && !dijeda) idFrame = requestAnimationFrame(putar);
  }

  function aturJeda(nilai) {
    dijeda = nilai;
    tombolJeda.setAttribute('aria-label', dijeda ? 'Jalankan animasi' : 'Jeda animasi');
    tombolJeda.innerHTML = `<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="${dijeda ? 'M7 4l13 8-13 8z' : 'M8 5v14M16 5v14'}"/></svg>`;
    if (dijeda && !sedangDisentuh) pilih(null);
    aturPutaran();
  }
  tombolJeda.addEventListener('click', () => aturJeda(!dijeda));

  new IntersectionObserver(([info]) => {
    terlihat = info.isIntersecting;
    aturPutaran();
  }).observe(rasi);

  // Susun ulang kalau lebarnya berubah, dan setelah font selesai dimuat
  new ResizeObserver(() => {
    if (rasi.clientWidth !== lebarTerakhir) susun();
  }).observe(rasi);
  document.fonts.addEventListener('loadingdone', susun);

  susun();
  aturJeda(tanpaGerak);
}
