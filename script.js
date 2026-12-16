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
