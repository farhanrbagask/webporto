// =====================================================================
// HALAMAN DETAIL PROYEK DAN PENAMPIL GAMBAR
//
// GitHub Pages hanya menyajikan file yang benar-benar ada, jadi alamat seperti
// /webporto/proyek/pusaka akan 404. Bagian setelah tanda # tidak dikirim ke
// server, sehingga #/proyek/pusaka aman dipakai sebagai "alamat halaman".
//
// PROYEK berasal dari projects.js; alamatGambar dan daftarProyek dari script.js.
// =====================================================================

const halamanUtama = document.getElementById('beranda');
const halamanDetail = document.getElementById('detail');
const judulSitus = document.title;
const kurangiGerak = matchMedia('(prefers-reduced-motion: reduce)');

// ===== PENAMPIL GAMBAR =====
const penampil = document.getElementById('penampil');
const jalur = penampil.querySelector('.penampil-jalur');
const kendali = penampil.querySelector('.penampil-kendali');
const nomorGambar = penampil.querySelector('.penampil-nomor');
const tombolMundur = penampil.querySelector('[data-aksi="mundur"]');
const tombolMaju = penampil.querySelector('[data-aksi="maju"]');

// Geseran jari memakai scroll bawaan browser, jadi nomor gambar dihitung dari posisi scroll
const gambarSekarang = () => Math.round(jalur.scrollLeft / jalur.clientWidth);

function perbaruiKendali() {
  const i = gambarSekarang();
  const jumlah = jalur.children.length;
  const teks = `${i + 1} / ${jumlah}`;
  if (nomorGambar.textContent !== teks) nomorGambar.textContent = teks;
  tombolMundur.disabled = i === 0;
  tombolMaju.disabled = i === jumlah - 1;
}

function geserKe(i, langsung = false) {
  jalur.scrollTo({
    left: i * jalur.clientWidth,
    behavior: langsung || kurangiGerak.matches ? 'instant' : 'smooth',
  });
}

// daftar: [{ src, keterangan }, ...]
function bukaPenampil(daftar, mulai = 0) {
  jalur.replaceChildren(...daftar.map(({ src, keterangan }) => {
    const li = document.createElement('li');
    const gambar = document.createElement('img');
    gambar.src = src;
    gambar.alt = '';
    const teks = document.createElement('p');
    teks.textContent = keterangan;
    li.append(gambar, teks);
    return li;
  }));
  kendali.hidden = daftar.length < 2;
  penampil.showModal();
  geserKe(mulai, true);
  perbaruiKendali();
  jalur.focus();
}

jalur.addEventListener('scroll', perbaruiKendali, { passive: true });

// Foto penghargaan di halaman utama memakai penampil yang sama
for (const tombol of document.querySelectorAll('.penghargaan-foto')) {
  tombol.addEventListener('click', () => {
    const gambar = tombol.querySelector('img');
    const judul = tombol.closest('.penghargaan').querySelector('h3').textContent;
    bukaPenampil([{ src: gambar.currentSrc || gambar.src, keterangan: judul }]);
  });
}

penampil.addEventListener('click', (e) => {
  const aksi = e.target.closest('button')?.dataset.aksi;
  if (aksi === 'mundur') geserKe(gambarSekarang() - 1);
  else if (aksi === 'maju') geserKe(gambarSekarang() + 1);
  // Tombol tutup, atau area kosong di sekitar gambar
  else if (aksi === 'tutup' || !e.target.closest('img, p, .penampil-kendali')) penampil.close();
});

penampil.addEventListener('keydown', (e) => {
  const arah = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!arah) return;
  e.preventDefault();
  geserKe(gambarSekarang() + arah);
});

// Setelah layar diputar, kembalikan ke gambar yang sama
let gambarSebelumUbah = 0;
jalur.addEventListener('scrollend', () => { gambarSebelumUbah = gambarSekarang(); });
window.addEventListener('resize', () => { if (penampil.open) geserKe(gambarSebelumUbah, true); });

document.getElementById('foto-profil').addEventListener('click', () => {
  bukaPenampil([{ src: 'assets/img/profil-besar.webp', keterangan: 'Farhan Rizqullah Bagaskara' }]);
});

// ===== ISI HALAMAN DETAIL =====
const bagian = (pemilih) => halamanDetail.querySelector(pemilih);

// Membuat banyak elemen sejenis dari daftar teks
const buatDaftar = (tag, daftarTeks) => daftarTeks.map((teks) => {
  const el = document.createElement(tag);
  el.textContent = teks;
  return el;
});

function isiDetail(proyek) {
  const slide = proyek.slide.map(([nama, keterangan]) => ({
    src: alamatGambar(proyek, nama),
    keterangan,
  }));

  bagian('h1').textContent = proyek.judul;
  bagian('.detail-ringkasan').textContent = proyek.ringkasan;
  bagian('.detail-deskripsi').replaceChildren(...buatDaftar('p', proyek.deskripsi));
  bagian('.detail-fitur').replaceChildren(...buatDaftar('li', proyek.fitur));
  bagian('.detail-teknologi').textContent = proyek.teknologi.join(', ');

  const kode = bagian('.detail-kode');
  kode.hidden = !proyek.github;
  if (proyek.github) kode.href = proyek.github;

  const sampul = bagian('.sampul');
  sampul.firstElementChild.src = slide[0].src;
  sampul.firstElementChild.alt = `${slide[0].keterangan}. Perbesar gambar`;
  sampul.onclick = () => bukaPenampil(slide, 0);

  // Sampul sudah tampil di atas, jadi galeri dimulai dari slide kedua
  bagian('.galeri').replaceChildren(...slide.slice(1).map(({ src, keterangan }, i) => {
    const li = document.createElement('li');
    const tombol = document.createElement('button');
    tombol.type = 'button';
    tombol.className = 'sampul';
    tombol.setAttribute('aria-label', `Perbesar: ${keterangan}`);
    tombol.addEventListener('click', () => bukaPenampil(slide, i + 1));
    const gambar = document.createElement('img');
    gambar.src = src;
    gambar.alt = '';
    gambar.loading = 'lazy';
    tombol.append(gambar);
    li.append(tombol, ...buatDaftar('p', [keterangan]));
    return li;
  }));
  bagian('.galeri').scrollLeft = 0;

  const berikutnya = PROYEK[(PROYEK.indexOf(proyek) + 1) % PROYEK.length];
  bagian('.detail-berikutnya').href = `#/proyek/${berikutnya.slug}`;
  bagian('.detail-berikutnya strong').textContent = berikutnya.judul;
}

// ===== PERPINDAHAN HALAMAN (ROUTER) =====
let proyekTerbuka = null;
let posisiBeranda = 0;

// Posisi scroll diatur sendiri karena kedua halaman berbagi satu dokumen
history.scrollRestoration = 'manual';
window.addEventListener('scroll', () => {
  if (!proyekTerbuka) posisiBeranda = scrollY;
}, { passive: true });

const proyekDariAlamat = () => {
  const slug = location.hash.match(/^#\/proyek\/([\w-]+)$/)?.[1];
  return PROYEK.find((p) => p.slug === slug) ?? null;
};

const tautanKartu = (proyek) =>
  daftarProyek.querySelector(`a[href="#/proyek/${proyek.slug}"]`);

const gulirKe = (top) => window.scrollTo({ top, behavior: 'instant' });

function gantiHalaman(tujuan) {
  const asal = proyekTerbuka;
  proyekTerbuka = tujuan;
  if (penampil.open) penampil.close();

  halamanUtama.hidden = Boolean(tujuan);
  halamanDetail.hidden = !tujuan;

  if (tujuan) {
    isiDetail(tujuan);
    document.title = `${tujuan.judul} | Farhan Rizqullah Bagaskara`;
    gulirKe(0);
    bagian('h1').focus({ preventScroll: true });
    return;
  }

  document.title = judulSitus;
  // "Semua proyek" (#proyek) dan tombol Back mengembalikan posisi semula;
  // tautan menu lain menuju bagiannya.
  const bagianTujuan = location.hash !== '#proyek' && document.getElementById(location.hash.slice(1));
  if (bagianTujuan) return bagianTujuan.scrollIntoView({ behavior: 'instant' });

  const kartu = asal && tautanKartu(asal);
  if (location.href.endsWith('#')) gulirKe(0); // klik logo
  else if (posisiBeranda) gulirKe(posisiBeranda);
  else document.getElementById('proyek').scrollIntoView({ behavior: 'instant' }); // detail dibuka langsung dari tautan
  kartu?.focus({ preventScroll: true });
}

function ikutiAlamat() {
  const tujuan = proyekDariAlamat();
  const asal = proyekTerbuka;
  if (tujuan === asal) {
    // Tetap di halaman utama. Browser sudah bergulir saat menu diklik, tetapi tidak
    // saat tombol Back ditekan, karena scrollRestoration kita atur manual.
    if (tujuan) return;
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0 });
    return;
  }

  // Animasi hanya antara kartu dan detail. Browser tanpa fitur ini langsung berpindah.
  const bisaAnimasi = document.startViewTransition && !kurangiGerak.matches && !(asal && tujuan);
  if (!bisaAnimasi) return gantiHalaman(tujuan);

  // Kartu yang diklik diberi nama yang sama dengan sampul di halaman detail (lihat style.css)
  const beriNama = (nama) => {
    const sampul = tautanKartu(tujuan ?? asal)?.closest('article').querySelector('.sampul');
    if (sampul) sampul.style.viewTransitionName = nama;
  };
  if (tujuan) beriNama('sampul');
  const transisi = document.startViewTransition(() => {
    gantiHalaman(tujuan);
    if (!tujuan) beriNama('sampul');
  });
  transisi.ready.catch(() => {}); // dilewati browser kalau pengunjung berpindah sangat cepat
  transisi.finished.finally(() => beriNama(''));
}

window.addEventListener('hashchange', ikutiAlamat);

// ----- Saat halaman pertama dibuka -----
const KUNCI_POSISI = 'posisi-beranda';
window.addEventListener('pagehide', () => {
  try { sessionStorage.setItem(KUNCI_POSISI, posisiBeranda); } catch { /* tidak apa-apa */ }
});

if (proyekDariAlamat()) {
  gantiHalaman(proyekDariAlamat());
} else if (performance.getEntriesByType('navigation')[0]?.type !== 'navigate') {
  // Halaman dimuat ulang: kembalikan posisi scroll terakhir
  try { gulirKe(Number(sessionStorage.getItem(KUNCI_POSISI))); } catch { /* mulai dari atas */ }
}
