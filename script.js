// ===== TEMA =====
// Tema awal sudah dipasang oleh skrip kecil di <head> index.html.
// Di sini kita hanya menangani pergantiannya.
const akar = document.documentElement; // elemen <html>
const tombolTema = document.getElementById('tombol-tema');
const sistemGelap = matchMedia('(prefers-color-scheme: dark)');

function pasangTema(tema) {
  akar.dataset.tema = tema; // menjadi atribut data-tema, yang dibaca style.css
  const tujuan = tema === 'gelap' ? 'terang' : 'gelap';
  tombolTema.setAttribute('aria-label', `Ganti ke tema ${tujuan}`);
}

// localStorage bisa diblokir (misalnya di mode privat tertentu),
// jadi dibungkus try/catch agar tombol tetap berfungsi.
function temaTersimpan() {
  try { return localStorage.getItem('tema'); } catch { return null; }
}

tombolTema.addEventListener('click', () => {
  const baru = akar.dataset.tema === 'gelap' ? 'terang' : 'gelap';
  pasangTema(baru);
  try { localStorage.setItem('tema', baru); } catch { /* pilihan hanya berlaku sampai halaman ditutup */ }
});

// Selama pengunjung belum memilih sendiri, ikuti perubahan tema perangkat
sistemGelap.addEventListener('change', (e) => {
  if (!temaTersimpan()) pasangTema(e.matches ? 'gelap' : 'terang');
});

pasangTema(akar.dataset.tema);

// ===== NAVBAR =====
const kepala = document.getElementById('kepala');
const menu = document.getElementById('menu');
const tombolMenu = document.getElementById('tombol-menu');

function aturMenu(terbuka) {
  menu.classList.toggle('terbuka', terbuka);
  tombolMenu.setAttribute('aria-expanded', terbuka);
}
tombolMenu.addEventListener('click', () => aturMenu(!menu.classList.contains('terbuka')));

// Menu di HP menutup setelah tautannya diklik, saat mengetuk di luar, atau dengan Esc
menu.addEventListener('click', () => aturMenu(false));
document.addEventListener('pointerdown', (e) => { if (!kepala.contains(e.target)) aturMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !menu.classList.contains('terbuka')) return;
  aturMenu(false);
  tombolMenu.focus();
});

// Tandai menu dari bagian yang sedang dibaca: bagian terakhir yang
// sudah melewati garis 40% dari atas layar.
const tautanMenu = [...menu.children].map((a) => ({
  a,
  bagian: document.getElementById(a.hash.slice(1)),
}));

function tandaiMenu() {
  let aktif;
  if (document.getElementById('beranda').hidden) {
    aktif = tautanMenu.find(({ a }) => a.hash === '#proyek'); // sedang di halaman detail
  } else if (scrollY > 0 && scrollY + innerHeight >= akar.scrollHeight - 4) {
    aktif = tautanMenu.at(-1); // mentok di bawah, bagian terakhir mungkin terlalu pendek
  } else {
    aktif = tautanMenu.findLast(({ bagian }) => bagian.getBoundingClientRect().top < innerHeight * 0.4);
  }
  for (const { a } of tautanMenu) {
    if (a === aktif?.a) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', tandaiMenu, { passive: true });
new ResizeObserver(tandaiMenu).observe(document.body); // tinggi halaman berubah, atau pindah ke detail

// ===== PENGALAMAN: JALUR CAHAYA DAN BUKA-TUTUP =====
const langkah = [...document.querySelectorAll('.linimasa > li')];
const kurangGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Jalur menyala dari atas sampai garis 60% tinggi layar. --isi (0 sampai 1) dibaca CSS;
// .tercapai ditandai pada planet yang sudah dilewati garis itu.
function nyalakanJalur() {
  const garis = innerHeight * 0.6;
  for (const li of langkah) {
    const { top, height } = li.getBoundingClientRect();
    const isi = Math.min(1, Math.max(0, (garis - (top + 40)) / (height - 40)));
    li.style.setProperty('--isi', isi.toFixed(3));
    li.classList.toggle('tercapai', garis > top + 20);
  }
}
window.addEventListener('scroll', nyalakanJalur, { passive: true });
new ResizeObserver(nyalakanJalur).observe(document.body);

// <details> membuka dan menutup seketika. Agar tingginya beranimasi, kliknya
// dicegat: tinggi akhir diukur, lalu tingginya digeser dengan Web Animations API.
for (const d of document.querySelectorAll('.linimasa details')) {
  const ringkasan = d.querySelector('summary');
  let gerak = null;
  let tujuan = d.open; // true = sedang atau akan terbuka
  d.dataset.buka = d.open;

  ringkasan.addEventListener('click', (e) => {
    e.preventDefault();
    tujuan = !tujuan;
    d.dataset.buka = tujuan;
    if (kurangGerak) { d.open = tujuan; return; }

    const awal = d.offsetHeight; // tinggi saat ini, juga di tengah animasi lain
    gerak?.cancel();
    d.open = true; // ukur tinggi terbuka, lalu tutup lagi untuk mengukur tinggi tertutup
    const terbuka = d.offsetHeight;
    d.open = false;
    const tertutup = d.offsetHeight;
    d.open = true;
    d.style.overflow = 'hidden';
    gerak = d.animate(
      { height: [`${awal}px`, `${tujuan ? terbuka : tertutup}px`] },
      { duration: 350, easing: 'cubic-bezier(.2, .7, .2, 1)' },
    );
    gerak.onfinish = () => {
      d.open = tujuan;
      d.style.overflow = '';
      gerak = null;
    };
  });
}

// ===== KEAHLIAN TERSEMBUNYI =====
// Tombol di dasar halaman membuka dan menutup daftar keahlian. aria-expanded
// memberi tahu pembaca layar keadaannya, dan CSS memakainya untuk animasi.
const tombolLipat = document.querySelector('.lipat-tombol');
tombolLipat.addEventListener('click', () => {
  tombolLipat.setAttribute('aria-expanded', tombolLipat.getAttribute('aria-expanded') !== 'true');
});

// ===== PROYEK =====
// Datanya (PROYEK dan KATEGORI) berasal dari projects.js.
const JUMLAH_AWAL = 3; // sisanya muncul setelah "Tampilkan semua" diklik

const wadahFilter = document.getElementById('filter-proyek');
const daftarProyek = document.getElementById('daftar-proyek');
const templatKartu = document.getElementById('templat-kartu');
const tombolSemua = document.getElementById('tampilkan-semua');
const statusProyek = document.getElementById('status-proyek');

// "State": dua nilai yang menentukan apa yang tampil.
// Polanya selalu sama: ubah state, lalu panggil tampilkanProyek().
let kategoriAktif = 'semua';
let semuaTampil = false;

const alamatGambar = (proyek, nama) => `assets/img/${proyek.slug}/${nama}.webp`;

const proyekDalam = (kategori) =>
  PROYEK.filter((p) => kategori === 'semua' || p.kategori === kategori);

function buatKartu(proyek) {
  const kartu = templatKartu.content.cloneNode(true);
  const [sampul, keterangan] = proyek.slide[0];

  const gambar = kartu.querySelector('img');
  gambar.src = alamatGambar(proyek, sampul);
  gambar.alt = keterangan;

  // textContent memperlakukan isi sebagai teks biasa, jadi lebih aman daripada innerHTML
  const tautan = kartu.querySelector('h3 a');
  tautan.textContent = proyek.judul;
  tautan.href = `#/proyek/${proyek.slug}`; // dibuka oleh detail.js
  kartu.querySelector('.ringkasan').textContent = proyek.ringkasan;
  kartu.querySelector('.teknologi').textContent = proyek.teknologi.join(', ');

  return kartu;
}

function tampilkanProyek() {
  const cocok = proyekDalam(kategoriAktif);
  const tampil = semuaTampil ? cocok : cocok.slice(0, JUMLAH_AWAL);

  daftarProyek.replaceChildren(...tampil.map(buatKartu));

  tombolSemua.hidden = tampil.length === cocok.length;
  tombolSemua.textContent = `Tampilkan semua (${cocok.length})`;
  statusProyek.textContent = `Menampilkan ${tampil.length} dari ${cocok.length} proyek`;

  for (const tombol of wadahFilter.children) {
    tombol.setAttribute('aria-pressed', tombol.dataset.kategori === kategoriAktif);
  }
  geserPil();
}

// Beri tahu CSS letak dan lebar tombol aktif; CSS yang menganimasikan pilnya
function geserPil() {
  const aktif = wadahFilter.querySelector('[aria-pressed="true"]');
  wadahFilter.style.setProperty('--x', `${aktif.offsetLeft}px`);
  wadahFilter.style.setProperty('--lebar', `${aktif.offsetWidth}px`);
}

for (const { id, label } of KATEGORI) {
  const tombol = document.createElement('button');
  tombol.type = 'button';
  tombol.dataset.kategori = id;

  const jumlah = document.createElement('span');
  jumlah.className = 'jumlah';
  jumlah.textContent = proyekDalam(id).length;

  tombol.append(label, ' ', jumlah);
  wadahFilter.append(tombol);
}

// Satu listener di wadah untuk semua tombol ("event delegation")
wadahFilter.addEventListener('click', (e) => {
  const tombol = e.target.closest('button');
  if (!tombol || tombol.dataset.kategori === kategoriAktif) return;
  kategoriAktif = tombol.dataset.kategori;
  semuaTampil = false;
  tampilkanProyek();

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    daftarProyek.animate(
      [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }],
      { duration: 200, easing: 'ease-out' },
    );
  }
});

tombolSemua.addEventListener('click', () => {
  semuaTampil = true;
  tampilkanProyek();
  // Tombolnya baru saja hilang, jadi pindahkan fokus ke proyek pertama yang baru muncul
  daftarProyek.children[JUMLAH_AWAL].querySelector('a').focus({ preventScroll: true });
});

tampilkanProyek();

// Lebar tombol berubah saat font selesai dimuat atau layar diputar
new ResizeObserver(geserPil).observe(wadahFilter);
