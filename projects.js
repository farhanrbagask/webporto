// =====================================================================
// DATA PROYEK
// Satu-satunya tempat menulis isi proyek. Kartu di halaman utama, jumlah
// di tombol filter, dan halaman detail semuanya dibuat dari daftar ini.
//
// Menambah proyek: salin satu blok { ... }, ubah isinya, simpan gambarnya
// di assets/img/<slug>/. Urutan di sini = urutan tampil di halaman.
//
//   slug       nama unik untuk URL (huruf kecil, tanpa spasi)
//   kategori   "data-ai" atau "web-sistem" (lihat KATEGORI)
//   ringkasan  satu kalimat untuk kartu
//   deskripsi  daftar paragraf untuk halaman detail
//   fitur      daftar poin untuk halaman detail
//   github     hapus baris ini kalau kodenya tidak dipublikasikan
//   slide      [nama berkas, keterangan]; slide pertama menjadi sampul
// =====================================================================

const KATEGORI = [
  { id: 'semua', label: 'Semua' },
  { id: 'data-ai', label: 'Data & AI' },
  { id: 'web-sistem', label: 'Web & Sistem' },
];

const PROYEK = [
  {
    slug: 'comment-analyzer',
    judul: 'Media Comment Insight Analyzer',
    kategori: 'data-ai',
    ringkasan: 'Mengubah ribuan komentar Instagram dan TikTok menjadi sentimen, topik, dan rekomendasi untuk evaluasi komunikasi publik Satlantas Polres Gresik.',
    deskripsi: [
      'Membaca komentar satu per satu memakan waktu, dan penilaiannya bisa berbeda antarorang. Aplikasi ini menerima ekspor komentar berformat CSV, membersihkan datanya, lalu mengelompokkan setiap komentar menjadi positif, netral, atau negatif dengan model IndoBERT.',
      'Sistemnya terdiri dari tiga bagian yang berjalan terpisah: antarmuka React, REST API Express dengan PostgreSQL, dan layanan machine learning FastAPI. Analisis berjalan di latar belakang, sehingga halaman tetap bisa dipakai selama komentar diproses.',
    ],
    fitur: [
      'Pratinjau CSV sebelum dianalisis, lengkap dengan deteksi baris kosong dan komentar ganda',
      'Analisis sentimen Bahasa Indonesia dengan IndoBERT',
      'Pengelompokan topik dengan BERTopic dan kata kunci dominan dengan TF-IDF',
      'Ringkasan dan rekomendasi otomatis yang disusun dari aturan dan statistik, bukan dikarang AI generatif',
      'Dashboard tren sentimen, riwayat analisis, dan pencarian komentar',
    ],
    teknologi: ['React', 'TypeScript', 'Express', 'PostgreSQL', 'Python', 'FastAPI', 'IndoBERT', 'BERTopic'],
    github: 'https://github.com/farhanrbagask/media-comment-insight-analyzer',
    slide: [
      ['dashboard', 'Dashboard dengan ringkasan sentimen dari 1.012 komentar'],
      ['impor-data', 'Unggah CSV dan pilih platform asal komentar'],
      ['riwayat', 'Riwayat analisis per unggahan media sosial'],
      ['detail-sentimen', 'Distribusi sentimen dan topik pada satu unggahan'],
      ['detail-insight', 'Kata kunci teratas beserta ringkasan dan rekomendasi'],
      ['login', 'Halaman masuk administrator'],
    ],
  },
  {
    slug: 'cnn-xception',
    judul: 'Deteksi Gambar Buatan AI dengan CNN Xception',
    kategori: 'data-ai',
    ringkasan: 'Aplikasi web untuk melatih dan menguji model deep learning yang membedakan gambar asli dari gambar buatan AI.',
    deskripsi: [
      'Pengguna mengunggah dataset ZIP berisi gambar asli dan gambar buatan AI, lalu memilih pembagian data latih 70, 80, atau 90 persen. Laravel menjalankan pelatihan di latar belakang dan menampilkan hasil evaluasinya setelah selesai.',
      'Modelnya memakai transfer learning dari Xception yang sudah dilatih dengan ImageNet. Pelatihan berlangsung dua tahap: melatih lapisan klasifikasi lebih dulu, kemudian menyesuaikan 30 lapisan terakhir Xception.',
    ],
    fitur: [
      'Unggah dataset dan latih model langsung dari browser',
      'Evaluasi akurasi, presisi, recall, F1-score, AUC-ROC, dan confusion matrix',
      'Perbandingan hasil antarrasio pembagian data',
      'Uji satu gambar dengan tingkat keyakinan untuk setiap kelas',
    ],
    teknologi: ['Laravel', 'PHP', 'MySQL', 'Python', 'TensorFlow', 'OpenCV', 'Scikit-learn'],
    github: 'https://github.com/farhanrbagask/cnn-xception-detection-image-generated-by-ai',
    slide: [
      ['uji-gambar', 'Hasil uji satu gambar beserta tingkat keyakinannya'],
      ['dashboard', 'Dashboard perbandingan hasil antarrasio data'],
      ['unggah-dataset', 'Unggah dataset dan pilih rasio data latih'],
      ['hasil', 'Metrik evaluasi dan confusion matrix'],
    ],
  },
  {
    slug: 'pusaka',
    judul: 'Pusaka, Pusat Alat Tulis Kantor HIMATIF',
    kategori: 'web-sistem',
    ringkasan: 'Situs badan usaha HIMATIF untuk layanan alat tulis, cetak, dan fotokopi, lengkap dengan kalkulator harga dan artikel.',
    deskripsi: [
      'Pusaka adalah badan usaha HIMATIF yang melayani alat tulis, cetak, fotokopi, dan kebutuhan administrasi. Situs ini membantu mahasiswa dan masyarakat melihat layanan serta memperkirakan biayanya sebelum datang.',
      'Pengunjung memilih layanan, ukuran kertas, mode cetak, dan finishing. Kalkulator lalu menampilkan estimasi biaya, dan pemesanan dilanjutkan lewat WhatsApp. Pengurus mengelola artikel melalui halaman admin.',
    ],
    fitur: [
      'Kalkulator harga untuk cetak, fotokopi, dan pindai',
      'Pemesanan lewat WhatsApp',
      'Artikel dan dokumentasi kegiatan',
      'Halaman admin dengan login untuk menulis, mengubah, dan menghapus artikel',
    ],
    teknologi: ['PHP Native', 'MySQL', 'JavaScript', 'HTML', 'CSS'],
    github: 'https://github.com/farhanrbagask/web-pusaka',
    slide: [
      ['beranda', 'Beranda situs Pusaka Himatif'],
      ['kalkulator-layanan', 'Kalkulator harga: pilihan layanan, kertas, dan mode cetak'],
      ['kalkulator-estimasi', 'Estimasi biaya dan tombol pesan lewat WhatsApp'],
      ['aktivitas', 'Dokumentasi kegiatan Pusaka'],
      ['artikel', 'Daftar artikel'],
      ['admin', 'Dashboard admin untuk mengelola artikel'],
    ],
  },
  {
    slug: 'wma',
    judul: 'Peramalan Penjualan Kedai Kopi',
    kategori: 'data-ai',
    ringkasan: 'Memperkirakan penjualan kopi hari berikutnya dengan metode Weighted Moving Average, sekaligus memantau stok bahan baku.',
    deskripsi: [
      'Aplikasi ini membantu kedai kopi memperkirakan jumlah cangkir yang terjual keesokan hari berdasarkan data tujuh hari terakhir. Bobot terbesar diberikan pada hari yang sama di minggu sebelumnya, disusul penjualan kemarin.',
      'Setiap hasil prediksi dibandingkan dengan penjualan sebenarnya menggunakan MAPE (Mean Absolute Percentage Error). Kebutuhan bahan baku juga dihitung, dan sistem memberi peringatan saat stok kopi di bawah batas aman.',
    ],
    fitur: [
      'Pencatatan penjualan harian serta impor dan ekspor Excel',
      'Prediksi penjualan hari berikutnya dengan jendela tujuh hari',
      'Evaluasi kesalahan prediksi per hari (APE) dan keseluruhan (MAPE)',
      'Grafik perbandingan penjualan aktual dan hasil prediksi',
      'Pemantauan stok dengan peringatan batas aman',
    ],
    teknologi: ['Laravel', 'PHP', 'MySQL', 'JavaScript', 'Laravel Excel'],
    github: 'https://github.com/farhanrbagask/weighted-moving-average-forecasting',
    slide: [
      ['dashboard', 'Dashboard tren penjualan dan prediksi esok hari'],
      ['data-penjualan', 'Riwayat penjualan dengan impor dan ekspor Excel'],
      ['proses-prediksi', 'Bobot dan proses perhitungan WMA'],
      ['stok', 'Pemantauan stok bahan baku dan peringatan stok kritis'],
      ['login', 'Halaman masuk aplikasi'],
    ],
  },
  {
    slug: 'naive-bayes',
    judul: 'Prediksi Kerusakan Laptop',
    kategori: 'data-ai',
    ringkasan: 'Memperkirakan jenis kerusakan laptop dari 10 gejala dengan algoritma Naive Bayes yang ditulis sendiri dalam PHP.',
    deskripsi: [
      'Mengenali kerusakan laptop biasanya bergantung pada pengalaman teknisi. Aplikasi ini mempelajari pola dari data latih, lalu mengelompokkan kerusakan ke dalam lima kategori: RAM, hard disk atau SSD, layar, sistem operasi, dan panas berlebih.',
      'Algoritmanya ditulis langsung dalam PHP tanpa library machine learning, dengan Laplace smoothing agar gejala yang belum pernah muncul tidak membuat peluangnya menjadi nol. Setiap langkah perhitungan bisa dilihat pengguna.',
    ],
    fitur: [
      'Pengelolaan data latih dan data uji, termasuk impor dari Excel',
      'Prediksi untuk satu data, semua data, atau data terbaru',
      'Rincian perhitungan prior, likelihood, dan posterior',
      'Evaluasi akurasi, presisi, recall, dan F1-score',
    ],
    teknologi: ['Laravel', 'PHP', 'SQLite', 'Tailwind CSS', 'Chart.js'],
    github: 'https://github.com/farhanrbagask/prediksi-kerusakan-laptop',
    slide: [
      ['dashboard', 'Dashboard ringkasan data dan evaluasi'],
      ['data-latih', 'Pengelolaan data latih'],
      ['data-uji', 'Data uji dengan nilai 10 gejala'],
      ['hasil', 'Halaman hasil prediksi'],
      ['login', 'Halaman masuk aplikasi'],
    ],
  },
  {
    slug: 'mdm',
    judul: 'Pengelolaan Perangkat Android (MDM)',
    kategori: 'web-sistem',
    ringkasan: 'Mengelola perangkat Android di 16 Polsek secara terpusat: konfigurasi, kebijakan keamanan, aplikasi, dan pemantauan status.',
    deskripsi: [
      'Di Satlantas Polres Gresik, saya mengelola perangkat Android yang dipakai 16 Polsek melalui Mobile Device Management (MDM). Semua perangkat disiapkan dan diatur dari satu tempat, tanpa perlu mendatangi setiap lokasi.',
      'Pekerjaan ini memakai layanan AirDroid Business. Peran saya adalah mengonfigurasi dan mengoperasikannya, bukan membuat aplikasinya.',
    ],
    fitur: [
      'Pendaftaran dan konfigurasi perangkat secara terpusat',
      'Penerapan kebijakan keamanan dan mode kiosk',
      'Pengelolaan aplikasi dan akses pengguna',
      'Pemantauan status dan kepatuhan perangkat',
    ],
    teknologi: ['AirDroid Business', 'Android Enterprise'],
    slide: [
      ['monitor', 'Pemantauan status perangkat'],
      ['kebijakan', 'Konfigurasi kebijakan dan kiosk (nomor seri disamarkan)'],
      ['perangkat', 'Daftar perangkat terdaftar (nomor seri disamarkan)'],
    ],
  },
];
