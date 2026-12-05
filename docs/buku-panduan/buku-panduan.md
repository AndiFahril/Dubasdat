# BUKU PANDUAN PENGGUNAAN APLIKASI WEB DUBASDAT
**(Media Pembelajaran Interaktif Basis Data)**

**Versi 1.0**  
**Penulis:** Andi Fahril S  
**Program Studi:** Pendidikan Teknik Informatika dan Komputer  
**Fakultas/Universitas:** Fakultas Teknik, Universitas Negeri Makassar  
**Tahun:** 2026  

---

## HALAMAN JUDUL DALAM

**BUKU PANDUAN APLIKASI WEB DUBASDAT**  
**(MEDIA PEMBELAJARAN INTERAKTIF BASIS DATA)**  

Penulis:  
**ANDI FAHRIL S**  

Penerbit:  
Universitas Negeri Makassar © 2026  

---

## HALAMAN IDENTITAS BUKU

**BUKU PANDUAN APLIKASI WEB DUBASDAT (MEDIA PEMBELAJARAN INTERAKTIF BASIS DATA)**

- **Penulis:** Andi Fahril S  
- **ISBN:** -  
- **Editor / Dosen Pengampu:** [Dosen Pengampu]  
- **Tata Letak:** Andi Fahril S  
- **Desain Sampul:** Andi Fahril S  
- **Institusi:** Program Studi Pendidikan Teknik Informatika dan Komputer, Fakultas Teknik, Universitas Negeri Makassar  
- **Alamat:** Jalan Daeng Tata Raya, Parang Tambung, Makassar  
- **Terbitan Pertama:** 2026  
- **Copyright © 2026**  

> *Hak cipta dilindungi oleh undang-undang, dilarang memperbanyak sebagian atau seluruh isi buku tanpa izin tertulis dari penulis/penerbit.*

---

## KATA PENGANTAR

Assalamu’alaikum warahmatullahi wabarakatuh.

Puji syukur ke hadirat Allah Swt. atas limpahan rahmat, taufik, dan hidayah-Nya sehingga penulis dapat menyelesaikan penyusunan buku **“Buku Panduan Aplikasi Web duBasDat (Media Pembelajaran Interaktif Basis Data)”** versi 1.0 dengan baik dan tepat waktu.

Buku panduan ini disusun untuk membantu dan memudahkan peserta didik (siswa), guru (pengajar), serta administrator dalam mengoperasikan aplikasi web **duBasDat**. Selain menjelaskan langkah penggunaan teknis, buku ini juga memaparkan fungsi setiap menu, tombol navigasi, serta alur pembelajaran basis data yang tersedia di dalam sistem agar dapat dijadikan pedoman praktis baik di laboratorium sekolah maupun saat belajar mandiri.

Dalam proses penyusunan buku panduan ini, penulis menyampaikan terima kasih yang sebesar-besarnya kepada dosen pengampu mata kuliah, rekan-rekan mahasiswa Program Studi Pendidikan Teknik Informatika dan Komputer Fakultas Teknik Universitas Negeri Makassar, serta seluruh pihak yang telah memberikan dukungan dan masukan.

Penulis menyadari bahwa buku panduan ini masih jauh dari kata sempurna. Oleh karena itu, kritik dan saran yang membangun sangat penulis harapkan demi penyempurnaan buku dan pengembangan aplikasi di masa mendatang. Semoga buku ini dapat memberikan manfaat bagi seluruh pengguna.

Wassalamu’alaikum warahmatullahi wabarakatuh.

Makassar, [Tanggal] 2026  
**Penulis**

---

## DAFTAR ISI

*(Daftar isi dengan titik-titik penuntun dan nomor halaman dibuat otomatis pada dokumen DOCX dan PDF final.)*

---

## PENDAHULUAN

### A. Tujuan Pembuatan Buku Panduan
Buku Panduan Aplikasi Web **duBasDat** ini bertujuan untuk:
1. Menggambarkan dan menjelaskan cara penggunaan aplikasi web **duBasDat** kepada siswa, guru, dan administrator secara sistematis.
2. Menjadi pedoman resmi penggunaan fitur pembelajaran konseptual, simulasi laboratorium interaktif, kuis modul, tantangan studi kasus, pengelolaan materi, manajemen pengguna, serta rekapitulasi nilai.

### B. Deskripsi Umum Aplikasi
**duBasDat** (Media Pembelajaran Interaktif Basis Data) merupakan aplikasi berbasis web yang dirancang untuk memudahkan pembelajaran mata pelajaran Basis Data pada jenjang SMK kelas XI (Fase F, kompetensi keahlian Rekayasa Perangkat Lunak / PPLG). Aplikasi ini mencakup lima modul pembelajaran terstruktur—mulai dari konsep dasar basis data, pengenalan tools DBMS dan terminal MySQL, perancangan Entity Relationship Diagram (ERD), normalisasi data (1NF–3NF), hingga penulisan kueri SQL dan relasi tabel (`JOIN`).

Aplikasi dikembangkan menggunakan teknologi **React**, **Vite**, **TypeScript**, dan **Tailwind CSS** di sisi antarmuka, dilengkapi mesin **WebAssembly SQL (`sql.js`)** dan kanvas diagram **React Flow (`@xyflow/react`)** sehingga seluruh praktik SQL maupun perancangan ERD dapat dijalankan langsung melalui browser tanpa instalasi server lokal tambahan. Untuk autentikasi akun, penyimpanan progres belajar, manajemen materi, dan rekap nilai, aplikasi terhubung ke layanan **Supabase** (PostgreSQL, Supabase Auth, dan Edge Function `dubasdat-api`). Aplikasi ini dikembangkan oleh **Andi Fahril S** beserta tim pengembang di Program Studi Pendidikan Teknik Informatika dan Komputer, Fakultas Teknik, Universitas Negeri Makassar.

### C. Deskripsi Buku Panduan
Buku panduan ini disusun ke dalam empat bagian utama sebagai berikut:
1. **Bagian I (Pendahuluan)**  
   Berisi tujuan pembuatan buku panduan, deskripsi umum aplikasi web **duBasDat**, serta gambaran isi buku panduan.
2. **Bagian II (Perangkat yang Dibutuhkan dan Cara Penggunaan)**  
   Berisi spesifikasi perangkat keras dan perangkat lunak yang dibutuhkan serta langkah-langkah mengakses dan masuk ke dalam aplikasi web.
3. **Bagian III (Menu dan Tampilan Aplikasi)**  
   Berisi penjelasan setiap menu utama, tabel tombol navigasi beserta ikon dan keterangannya, serta panduan tampilan aplikasi untuk role Siswa/Pengunjung, Guru, dan Administrator.
4. **Bagian IV (Profil Penulis)**  
   Berisi informasi profil dan biodata singkat penulis buku panduan.

---

## PERANGKAT YANG DIBUTUHKAN DAN CARA PENGGUNAAN

### A. Perangkat yang Dibutuhkan
Untuk menjalankan aplikasi web **duBasDat** secara optimal, pengguna memerlukan perangkat keras dan perangkat lunak dengan spesifikasi minimal sebagai berikut:
1. **Perangkat Keras:** Komputer, laptop, atau ponsel pintar dengan RAM minimal 2 GB (disarankan 4 GB untuk kenyamanan membuka kanvas ERD dan mesin SQL di browser) serta layar dengan resolusi minimal 360 px (ponsel) hingga 1366×768 px atau lebih besar (desktop).
2. **Perangkat Lunak:** Sistem operasi Windows, macOS, Linux, atau Android/iOS dengan peramban web (browser) modern versi terbaru seperti Google Chrome, Microsoft Edge, Mozilla Firefox, atau Safari yang mengaktifkan JavaScript dan WebAssembly.
3. **Koneksi Jaringan:** Koneksi internet aktif untuk mengakses alamat web hosting (atau jaringan lokal untuk pengujian `http://localhost:5173`) serta menyinkronkan sesi login dan nilai ke server Supabase.

### B. Cara Penggunaan
Langkah-langkah mengakses aplikasi web **duBasDat** adalah sebagai berikut:

1. Buka peramban web (misalnya Google Chrome atau Microsoft Edge) pada perangkat Anda.
2. Ketik alamat web **duBasDat** pada bilah alamat browser (misalnya alamat hosting atau `http://localhost:5173` pada mode lokal), lalu tekan tombol **Enter**. Setelah layar pembuka (*splash screen*) selesai dimuat, halaman **Beranda** akan tampil.  
   *(Gambar: `3-01-beranda.png`)*
3. Untuk menyimpan progres belajar, nilai kuis, atau mengakses panel pengelolaan, klik tombol **Masuk** pada pojok kanan atas bilah navigasi untuk membuka halaman login.  
   *(Gambar: `3-03-login-kosong.png`)*
4. Masukkan **NIS atau Email** beserta **Password** akun demo Anda, lalu klik tombol **Masuk**. Jika belum memiliki akun siswa, klik tautan **Belum punya akun? Daftar di sini** untuk mengisi formulir pendaftaran akun siswa baru.  
   *(Gambar: `3-04-daftar-akun.png`)*

---

## MENU DAN TAMPILAN APLIKASI

### A. Menu
Bagian ini menjelaskan menu utama yang tersedia pada bilah navigasi aplikasi **duBasDat**:

1. **Menu Beranda** (`btn-beranda.png`)  
   Menu **Beranda** mengarahkan siswa atau pengunjung ke halaman utama yang memuat ringkasan statistik pembelajaran, daftar kartu modul, serta tombol akses cepat Panduan Praktikum.
2. **Menu Modul** (`btn-modul.png`)  
   Menu **Modul** menampilkan silabus lengkap lima modul pembelajaran teori dan praktik beserta satu kartu evaluasi tantangan studi kasus mandiri.
3. **Menu Simulasi Lab** (`btn-simulasi.png`)  
   Menu **Simulasi Lab** membuka katalog laboratorium interaktif berbasis browser untuk mencoba langsung terminal MySQL CLI, perancangan kanvas ERD, lembar kerja normalisasi data, dan SQL Editor Sandbox.
4. **Menu Tantangan** (`btn-tantangan.png`)  
   Menu **Tantangan** mengarahkan siswa ke halaman **Tantangan Studi Kasus** dengan tiga tingkat kesulitan (*Easy*, *Medium*, dan *Hard*) yang terbuka berdasarkan capaian bintang dan poin kuis modul.
5. **Menu Rekap Hasil** (`btn-rekap.png`)  
   Menu **Rekap Hasil** menampilkan laporan akumulasi nilai, perolehan bintang, ketuntasan KKM per modul, riwayat tantangan terbaru, serta tombol cetak laporan ke format PDF.
6. **Menu Khusus Guru dan Admin** (`btn-dashboard.png`, `btn-kelola-materi.png`, `btn-manajemen-user.png`, `btn-rekap-nilai.png`)  
   Bagi pengguna dengan role **Guru (`pengajar`)**, bilah navigasi khusus menampilkan menu **Dashboard**, **Kelola Materi**, dan **Rekap Nilai Siswa**. Bagi pengguna dengan role **Administrator (`admin`)**, bilah navigasi menampilkan menu **Dashboard**, **Manajemen User**, **Kelola Materi**, dan **Rekap Nilai Siswa**.

### B. Tombol Navigasi
Tabel berikut memuat seluruh tombol dan ikon navigasi utama pada antarmuka aplikasi **duBasDat**:

| No. | Icon | Keterangan |
| --- | --- | --- |
| 1. | `btn-beranda.png` | Berfungsi untuk menuju ke halaman Beranda siswa. |
| 2. | `btn-modul.png` | Berfungsi untuk membuka halaman Daftar Modul pembelajaran. |
| 3. | `btn-simulasi.png` | Berfungsi untuk membuka katalog Simulasi Lab interaktif. |
| 4. | `btn-tantangan.png` | Berfungsi untuk membuka halaman Tantangan Studi Kasus. |
| 5. | `btn-rekap.png` | Berfungsi untuk membuka halaman Rekap Hasil belajar siswa. |
| 6. | `btn-masuk.png` | Berfungsi untuk membuka halaman login atau pendaftaran akun. |
| 7. | `btn-mulai-belajar.png` | Berfungsi untuk masuk ke halaman Hub Modul yang dipilih. |
| 8. | `btn-buka-materi.png` | Berfungsi untuk membuka halaman Materi Fase 1 pada suatu modul. |
| 9. | `btn-mulai-simulasi.png` | Berfungsi untuk membuka halaman Simulasi Lab Fase 2 pada suatu modul. |
| 10. | `btn-ikuti-kuis.png` | Berfungsi untuk membuka dialog pengantar sebelum mengerjakan Kuis Modul. |
| 11. | `btn-cek-rekap.png` | Berfungsi untuk membuka modal rekap skor, jawaban peserta, dan kunci jawaban per modul. |
| 12. | `btn-submit.png` | Berfungsi untuk mengumpulkan seluruh jawaban kuis setelah konfirmasi. |
| 13. | `btn-dashboard.png` | Berfungsi untuk menuju ke Dashboard Admin atau Dashboard Guru. |
| 14. | `btn-manajemen-user.png` | Berfungsi untuk membuka halaman Manajemen User (khusus Admin). |
| 15. | `btn-kelola-materi.png` | Berfungsi untuk membuka halaman Kelola Materi (Admin dan Guru). |
| 16. | `btn-rekap-nilai.png` | Berfungsi untuk membuka halaman Rekap Nilai Siswa dan ekspor laporan PDF/CSV. |
| 17. | `btn-keluar.png` | Berfungsi untuk mengakhiri sesi login dan keluar dari akun. |

### C. Tampilan Aplikasi

#### Kelompok I: Pengunjung dan Siswa

1. **Tampilan Beranda** (`3-01-beranda.png`)  
   Halaman Beranda merupakan tampilan utama saat siswa membuka aplikasi. Bagian atas menampilkan judul aplikasi, informasi mesin SQL di browser, serta empat kartu statistik (*Total Modul*, *Evaluasi Akhir*, *Alokasi Waktu*, dan *KKM Kelulusan*). Di bagian tengah terdapat grid kartu **Daftar Modul & Praktikum Laboratorium** dengan tombol **Mulai Belajar** atau **Mulai Tantangan**, diikuti panel **Panduan Praktikum** di bagian bawah.

2. **Tampilan Popup Panduan Praktikum** (`3-02-beranda-modal-panduan.png`)  
   Ketika pengguna menekan salah satu tombol pada panel Panduan Praktikum (seperti **Panduan**, **Template Praktikum**, **Standar Penilaian**, atau **Akses Tantangan Studi Kasus**), muncul jendela popup berisi informasi ringkas petunjuk laboratorium, format tugas, bobot penilaian, atau syarat membuka tantangan. Klik tombol **Tutup** atau ikon **X** untuk kembali ke Beranda.

3. **Tampilan Login (Masuk ke Akun)** (`3-03-login-kosong.png`)  
   Halaman `/masuk` menyediakan kolom **NIS atau Email** serta **Password**, lalu tombol **Masuk**. Jika NIS/email atau password salah, sistem menampilkan pesan peringatan berwarna merah. Jika akun dinonaktifkan oleh admin, sistem menampilkan pesan bahwa akun telah dinonaktifkan.

4. **Tampilan Daftar Akun Siswa** (`3-04-daftar-akun.png`)  
   Klik tautan **Belum punya akun? Daftar di sini** pada halaman Masuk untuk membuka formulir pendaftaran siswa baru. Pengguna wajib mengisi **Nama lengkap** (2–100 karakter), **NIS** (1–30 digit angka, angka nol di depan tetap ditulis), **Nama kelas**, dan **Password** (minimal 8 karakter), lalu menekan tombol **Daftar**.

5. **Tampilan Daftar Modul** (`3-05-daftar-modul.png`)  
   Halaman `/modul` menampilkan daftar lima modul pembelajaran (*MOD-01* hingga *MOD-05*) dan satu kartu *Evaluasi Kasus*. Setiap kartu memuat kode modul, kategori, judul, ilustrasi, deskripsi singkat, estimasi jam pelajaran (JP), dan tombol **Mulai Belajar**.

6. **Tampilan Popup Tujuan Belajar** (`3-06-tujuan-belajar.png`)  
   Saat pertama kali membuka halaman Hub Modul (`/modul/:id`), muncul popup **Tujuan Belajar** yang merangkum kompetensi yang akan dicapai siswa pada modul tersebut. Klik tombol tutup/mulai untuk melanjutkan ke halaman Hub Modul.

7. **Tampilan Hub Modul (Tiga Fase Belajar)** (`3-07-hub-modul.png`)  
   Halaman Hub Modul menampilkan tajuk kompetensi, indikator persentase **Status Belajar**, tiga kartu fase belajar (**Konseptual / Buka Materi**, **Interaktif & Simulasi / Mulai Simulasi**, dan **Kuis / Ikuti Kuis**), tombol **Cek Rekap Hasil**, serta **Peta Kompetensi** di bagian bawah.

8. **Tampilan Halaman Materi** (`3-08-materi-modul.png`)  
   Halaman `/modul/:id/materi` disusun dalam satu jalur baca vertikal dengan navigasi langkah di sisi kiri (*Tonton*, *Pahami*, *Pendalaman*, *Jelajahi*, *Bandingkan*, *Waspadai/Rangkum*, dan *Uji*). Terdapat pemutar video YouTube, penjelasan konsep, analogi interaktif, tabel ringkasan, dan tombol lanjut ke simulasi/kuis di bagian akhir.

9. **Tampilan Cek Pemahaman Kilat** (`3-09-materi-cek-pemahaman.png`)  
   Pada bagian akhir halaman materi (*Uji*), siswa dapat menjawab satu pertanyaan latihan pilihan ganda untuk menguji pemahaman awal dan langsung melihat pembahasannya setelah memilih opsi.

10. **Tampilan Katalog Simulasi Lab** (`3-10-simulasi-katalog.png`)  
    Halaman `/simulasi` menampilkan kartu simulasi laboratorium interaktif yang dapat dipilih langsung, mencakup Simulasi CLI MySQL (Modul 2), Pemetaan ERD (Modul 3), Dekomposisi & Normalisasi (Modul 4), dan SQL Editor Sandbox (Modul 5).

11. **Tampilan Simulasi SQL Editor Sandbox** (`3-11-simulasi-sql.png`)  
    Pada halaman `/simulasi/mod-05`, siswa dapat menulis kueri SQL pada editor kode dan menjalankannya langsung di browser menggunakan mesin `sql.js`. Hasil kueri maupun pesan kesalahan sintaks langsung ditampilkan di panel hasil di sebelah/bawah editor.

12. **Tampilan Simulasi Perancangan ERD** (`3-15-simulasi-erd.png`)  
    Pada halaman `/simulasi/mod-03`, siswa berlatih membuat entitas, menambahkan atribut (*Primary Key* dan *Foreign Key*), serta menarik garis relasi antar entitas dengan kardinalitas `1:1`, `1:N`, atau `N:M` di atas kanvas interaktif.

13. **Tampilan Simulasi Normalisasi Data** (`3-16-simulasi-normalisasi.png`)  
    Pada halaman `/simulasi/mod-04`, siswa berlatih memecah nilai bertumpuk (1NF) dan mendekomposisi tabel beserta penetapan *Primary Key* menuju 2NF dan 3NF pada lembar kerja interaktif.

14. **Tampilan Tantangan Studi Kasus** (`3-12-tantangan-level.png`)  
    Halaman `/kuis` menampilkan tiga kartu level tantangan (**Easy**, **Medium**, dan **Hard**), akumulasi bintang, dan poin modul siswa. Level yang belum memenuhi syarat akan menampilkan ikon gembok dan tombol **Lihat Syarat Akses**.

15. **Tampilan Popup Syarat Akses Tantangan** (`3-13-tantangan-syarat.png`)  
    Klik tombol **Syarat akses** untuk melihat rincian minimal bintang dan poin modul yang dibutuhkan untuk membuka masing-masing tingkat kesulitan (*Easy*: 8 bintang & 200 poin, *Medium*: 14 bintang & 350 poin, *Hard*: 18 bintang & 450 poin).

16. **Tampilan Kuis Modul & Rekap Hasil** (`3-14-rekap-belum-login.png`)  
    Untuk mengerjakan **Kuis Modul** (`/challenge/:id`) maupun membuka **Rekap Hasil** (`/rekap`), pengguna wajib masuk ke akun siswa terlebih dahulu. Pada halaman kuis modul, jawaban tersimpan sebagai draf otomatis di browser dan baru dinilai setelah siswa menekan tombol **Submit Jawaban** dan mengonfirmasi pengiriman. Setelah dikumpulkan, siswa dapat membuka modal **Cek Rekap Hasil** kapan saja untuk melihat skor, jumlah benar/salah, jawaban yang dikirim, serta kunci jawaban dan pembahasan tiap soal.

#### Kelompok II: Guru / Pengajar (`pengajar`)
Pengguna dengan role Guru setelah login langsung diarahkan ke `/guru`:
1. **Dashboard Guru (`/guru`)**: Menampilkan ringkasan total siswa, nilai tertinggi, nilai terendah, jumlah modul yang materinya telah disesuaikan, serta kartu akses cepat menuju **Kelola Materi** dan **Rekap Nilai Siswa**.
2. **Kelola Materi (`/guru/materi`)**: Memilih Modul 1–5, mengubah judul, deskripsi, link/ID YouTube, intisari, analogi, menambah/mengubah/menghapus subbagian pendalaman dan poin ringkasan, lalu menyimpan perubahan ke database (`materi_modul`). Materi bawaan tetap aman dan dapat dipulihkan kapan saja melalui tombol **Kembalikan ke Materi Asli**.
3. **Rekap Nilai Siswa (`/guru/rekap-nilai`)**: Menampilkan statistik rata-rata dan persentase ketuntasan per modul, tabel nilai seluruh siswa, pencarian/filter/urutkan, modal **Detail** riwayat percobaan per siswa, serta modal **Unduh** untuk mencetak laporan PDF formal atau mengekspor CSV (baik seluruh siswa maupun siswa terpilih).

#### Kelompok III: Administrator (`admin`)
Pengguna dengan role Administrator setelah login langsung diarahkan ke `/admin` dan memiliki seluruh akses Guru ditambah pengelolaan akun:
1. **Dashboard Admin (`/admin`)**: Menampilkan ringkasan statistik dan kartu akses cepat menuju **Manajemen User**, **Kelola Materi**, dan **Rekap Nilai Siswa**.
2. **Manajemen User (`/admin/users`)**: Menyediakan pencarian pengguna, filter role (`siswa`, `pengajar`, `admin`) dan status (`aktif`, `nonaktif`), tombol **Tambah User** (validasi email unik & password minimal 8 karakter), dropdown ubah role (admin tidak dapat menurunkan rolenya sendiri), tombol **Nonaktifkan / Aktifkan** akun, tombol **Reset** password sementara, dan tombol **Hapus** permanen dengan konfirmasi dua langkah.
3. **Kelola Materi (`/admin/materi`)** dan **Rekap Nilai Siswa (`/admin/rekap-nilai`)**: Memiliki antarmuka dan fungsi yang sama dengan panel Guru.

---

## PROFIL PENULIS

**PROFIL PENULIS**

*Andi Fahril S*

[Foto Penulis — simpan di `/docs/buku-panduan/aset/` atau isi data tambahan]

**Andi Fahril S** merupakan mahasiswa Program Studi Pendidikan Teknik Informatika dan Komputer, Fakultas Teknik, Universitas Negeri Makassar. Penulis memiliki minat yang mendalam di bidang pendidikan, teknologi informasi, serta penelitian dan pengembangan media pembelajaran interaktif berbasis web. [isi data tambahan]

---

## COVER TUTUP

**Buku Panduan Aplikasi Web duBasDat**  
*(Media Pembelajaran Interaktif Basis Data)*  

**Andi Fahril S**  
Program Studi Pendidikan Teknik Informatika dan Komputer  
Fakultas Teknik, Universitas Negeri Makassar  
**2026**
