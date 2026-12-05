# Analisis Fitur Aplikasi Web duBasDat

Dokumen ini merupakan hasil analisis menyeluruh terhadap struktur kode proyek `Multimedia_Pembelajaran` (**duBasDat — Belajar Basis Data**) sebagai dasar penyusunan Buku Panduan Penggunaan Web.

---

## 1. Informasi Umum & Teknologi yang Digunakan

| Komponen | Teknologi / Pustaka | Keterangan |
| --- | --- | --- |
| Framework Frontend | React 19.3.1 + Vite 8.3.5 + TypeScript 5.9 | Single Page Application (SPA) |
| Styling UI | Tailwind CSS v4 (`@tailwindcss/vite`) | Desain responsif desktop dan mobile |
| Routing | `react-router-dom` v7.18.5 | Navigasi client-side dengan fallback `vercel.json` & `netlify.toml` |
| Ikon Antarmuka | `lucide-react` v1.63.0 | Seluruh ikon navigasi dan aksi |
| Diagram Interaktif | `@xyflow/react` v12.12.1 | Kanvas perancangan ERD (Modul 3 & Simulasi) |
| Mesin SQL Lokal | `sql.js` v1.15.2 (WebAssembly) | Eksekusi kueri SQL langsung di browser |
| Backend & Database | Supabase (PostgreSQL + Supabase Auth + Edge Function Deno `dubasdat-api`) | Autentikasi, penyimpanan nilai, riwayat, materi, dan manajemen pengguna |
| Keamanan Data | Row Level Security (RLS) + RPC PostgreSQL + Edge Function | Pengecekan role dan kepemilikan data di sisi server |

---

## 2. Role Pengguna & Hak Akses

Aplikasi memiliki 3 role pengguna terdaftar (ditambah pengunjung/tamu sebelum masuk):

1. **Tamu (Belum Login)**:
   - Dapat membuka halaman Beranda (`/`), Daftar Modul (`/modul`), Detail Modul (`/modul/:id`), Materi (`/modul/:id/materi`), Simulasi Lab (`/simulasi`, `/simulasi/:id`), dan Tantangan (`/kuis`).
   - Progres dan skor kuis modul tidak tersimpan ke akun hingga pengguna masuk.
2. **Siswa (`siswa`)**:
   - Mengakses seluruh fitur pembelajaran: Beranda, Modul (Materi, Simulasi, Kuis Modul 1–5), Tantangan Studi Kasus (Easy/Medium/Hard), Rekap Hasil Saya (`/rekap` beserta Cetak PDF), dan Ganti Password (`/ganti-password`).
   - Hanya dapat melihat nilai dan rekap miliknya sendiri.
3. **Guru / Pengajar (`pengajar`)**:
   - Setelah masuk, langsung diarahkan ke **Dashboard Guru** (`/guru`).
   - Menu khusus Guru: **Dashboard** (`/guru`), **Kelola Materi** (`/guru/materi`), dan **Rekap Nilai Siswa** (`/guru/rekap-nilai`), serta menu akun **Ganti Password** & **Keluar**.
   - Tidak menampilkan menu pembelajaran siswa (`Modul`, `Simulasi Lab`, `Tantangan`, `Rekap Hasil`).
4. **Administrator (`admin`)**:
   - Setelah masuk, langsung diarahkan ke **Dashboard Admin** (`/admin`).
   - Menu khusus Admin: **Dashboard** (`/admin`), **Manajemen User** (`/admin/users`), **Kelola Materi** (`/admin/materi`), dan **Rekap Nilai Siswa** (`/admin/rekap-nilai`), serta **Ganti Password** & **Keluar**.
   - Tidak menampilkan menu pembelajaran siswa (`Modul`, `Simulasi Lab`, `Tantangan`, `Rekap Hasil`).

---

## 3. Daftar Lengkap Halaman / Route (`src/App.tsx`)

| Route | Halaman / Komponen | Role yang Mengakses |
| --- | --- | --- |
| `/` | `Beranda` (otomatis redirect ke `/admin` atau `/guru` jika login sebagai admin/pengajar) | Tamu, Siswa |
| `/masuk` | `Masuk` (Login dengan NIS/Email & Pendaftaran Akun Siswa) | Tamu (mengalihkan jika sudah login) |
| `/ganti-password` | `GantiPassword` (Wajib saat password baru direset admin) | Siswa, Guru, Admin |
| `/modul` | `DaftarModul` (Silabus 5 modul + 1 evaluasi kasus) | Tamu, Siswa |
| `/modul/:id` | `ModulHub` / `HubDefault` (Ringkasan modul, 3 fase belajar, peta kompetensi, cek rekap hasil) | Tamu, Siswa |
| `/modul/:id/materi` | `Materi` (`Modul01Materi` untuk Modul 1, `MateriDefault` untuk Modul 2–5) | Tamu, Siswa |
| `/simulasi` & `/simulasi/:id` | `Simulasi` (`SimulasiModul01` s.d. `SimulasiModul05`) | Tamu, Siswa |
| `/kuis` & `/kuis/:id` | `Kuis` (Tantangan Studi Kasus Easy/Medium/Hard) | Tamu, Siswa |
| `/challenge/:id` | `Challenge` (Kuis per Modul 1–5 dengan tombol Submit, konfirmasi, draf otomatis, & Cek Rekap Hasil) | Siswa |
| `/rekap` | `RekapHasilPage` (Rekap nilai pribadi & Cetak PDF `RekapCetak`) | Siswa |
| `/admin` | `Admin` tab `dashboard` (`AdminDashboardRingkasan`) | Admin |
| `/admin/users` | `Admin` tab `users` (Manajemen User lengkap) | Admin |
| `/admin/materi` | `Admin` tab `materi` (`AdminKelolaMateri`) | Admin |
| `/admin/rekap-nilai` | `Admin` tab `rekap` (`AdminRekapNilai` + `RekapCetakAdmin` PDF) | Admin |
| `/guru` | `Admin` tab `dashboard` (`AdminDashboardRingkasan`) | Guru (`pengajar`) |
| `/guru/materi` | `Admin` tab `materi` (`AdminKelolaMateri`) | Guru (`pengajar`) |
| `/guru/rekap-nilai` | `Admin` tab `rekap` (`AdminRekapNilai` + `RekapCetakAdmin` PDF) | Guru (`pengajar`) |
| `*` | `HalamanTidakDitemukan` (404 ramah pengguna) | Semua |

---

## 4. Daftar Fitur Per Role

### A. Role Siswa
1. **Registrasi & Login (`/masuk`)**:
   - Daftar akun siswa baru: Nama Lengkap, NIS (1–30 digit), Nama Kelas, Password (minimal 8 karakter).
   - Login menggunakan NIS atau Email + Password.
2. **Beranda (`/`)**:
   - Hero, statistik ringkas (Total Modul, Evaluasi Akhir, Alokasi Waktu, KKM), Daftar Modul & Praktikum, serta 4 modal Panduan Praktikum (`Panduan`, `Template Praktikum`, `Standar Penilaian`, `Akses Tantangan Studi Kasus`).
3. **Daftar Modul & Hub Modul (`/modul`, `/modul/:id`)**:
   - Popup **Tujuan Belajar**, indikator progres (`%` dan `X dari Y Selesai`), kartu Fase 1 (**Buka Materi**), Fase 2 (**Mulai Simulasi** untuk Modul 2–5), Fase 3 (**Ikuti Kuis**, **Cek Rekap Hasil**, syarat KKM), dan **Peta Kompetensi**.
4. **Materi Pembelajaran (`/modul/:id/materi`)**:
   - Rail/bar urutan baca (Tonton → Pahami → Pendalaman → Jelajahi [Modul 2] → Bandingkan → Rangkum/Waspadai → Uji), pemutar video YouTube, analogi interaktif (`AnalogiLemari` di Modul 1), tabel ringkasan, Cek Pemahaman Kilat, serta tombol lanjut ke Simulasi/Kuis.
5. **Simulasi Lab (`/simulasi`, `/simulasi/:id`)**:
   - Modul 1: Simulasi kasus lemari arsip vs RDBMS.
   - Modul 2: Terminal MySQL CLI interaktif.
   - Modul 3: Kanvas ERD interaktif (`@xyflow/react`).
   - Modul 4: Lembar kerja normalisasi data (1NF–3NF).
   - Modul 5: Side-by-Side SQL Editor Sandbox (`sql.js`).
6. **Kuis Per Modul (`/challenge/:id`)**:
   - Soal campuran pilihan ganda & praktik (CLI di Modul 2, ERD di Modul 3, Normalisasi di Modul 4, SQL di Modul 5).
   - Penyimpanan draf otomatis di `localStorage` sebelum submit.
   - Tombol **Submit Jawaban** dengan dialog konfirmasi dan peringatan soal yang belum dijawab.
   - Tombol **Cek Rekap Hasil** (modal `RekapKuisModulModal`) untuk melihat skor, jumlah benar/sebagian/salah, jawaban peserta, dan kunci jawaban + pembahasan per modul.
7. **Tantangan Studi Kasus (`/kuis`)**:
   - Tiga tingkat kesulitan (`Easy`, `Medium`, `Hard`) yang terbuka berdasarkan akumulasi bintang dan poin kuis modul.
8. **Rekap Hasil Saya & Cetak PDF (`/rekap`)**:
   - Ringkasan bintang (`/20`), poin (`/500`), ketuntasan KKM per modul, riwayat tantangan, dan tombol **Cetak / Simpan PDF**.
9. **Ganti Password (`/ganti-password`) & Keluar**.

### B. Role Guru (`pengajar`)
1. **Dashboard Guru (`/guru`)**: Ringkasan total siswa, nilai tertinggi/terendah, jumlah materi yang diedit, dan kartu akses cepat.
2. **Kelola Materi (`/guru/materi`)**: Memilih Modul 1–5, mengubah judul/deskripsi/video/intisari/analogi, menambah/mengedit/menghapus subbagian pendalaman & poin ringkasan, menyimpan perubahan ke Supabase (`materi_modul`), dan tombol **Kembalikan ke Materi Asli**.
3. **Rekap Nilai Siswa (`/guru/rekap-nilai`)**: Statistik per modul, pencarian, filter modul/status, pengurutan, modal **Detail** riwayat per siswa, dan modal **Unduh** (pilih Seluruh Siswa atau Siswa Tertentu → **Cetak / Simpan PDF Formal** atau **Unduh CSV**).
4. **Ganti Password & Keluar**.

### C. Role Admin (`admin`)
1. **Dashboard Admin (`/admin`)**: Ringkasan statistik dan kartu akses cepat ke 3 menu utama.
2. **Manajemen User (`/admin/users`)**: Pencarian, filter role/status, **Tambah User** (siswa/pengajar/admin), dropdown ubah role (melarang ubah role sendiri), **Aktifkan / Nonaktifkan** akun (soft delete), **Reset Password** (menghasilkan password sementara + wajib ganti password), dan **Hapus** akun (konfirmasi 2 langkah dengan password admin).
3. **Kelola Materi (`/admin/materi`)**: Sama seperti fitur Kelola Materi Guru.
4. **Rekap Nilai Siswa (`/admin/rekap-nilai`)**: Sama seperti fitur Rekap Nilai Siswa Guru.
5. **Ganti Password & Keluar**.

---

## 5. Daftar Tombol & Ikon Navigasi Antarmuka

| Elemen / Ikon (`lucide-react`) | Lokasi | Fungsi |
| --- | --- | --- |
| Logo `duBasDat` | Navbar kiri atas | Kembali ke Beranda (Siswa) atau Dashboard (Admin/Guru) |
| Menu `Beranda`, `Modul`, `Simulasi Lab`, `Tantangan`, `Rekap Hasil` | Navbar (Siswa/Tamu) | Berpindah halaman utama pembelajaran |
| Menu `Dashboard`, `Manajemen User`, `Kelola Materi`, `Rekap Nilai Siswa` | Navbar & Tab Panel (Admin) | Berpindah antar modul pengelolaan Admin |
| Menu `Dashboard`, `Kelola Materi`, `Rekap Nilai Siswa` | Navbar & Tab Panel (Guru) | Berpindah antar modul pengelolaan Guru |
| Tombol `Masuk` / Ikon `User` (`AkunMenu`) | Navbar kanan atas | Membuka halaman login atau dropdown menu akun |
| Ikon `Menu` / `X` | Navbar mobile | Membuka/menutup menu navigasi pada layar kecil |
| `Mulai Belajar` / `Mulai Tantangan` (`ArrowRight`, `Play`) | `ModulCard` | Membuka Hub Modul atau halaman Tantangan |
| `Buka Materi`, `Mulai Simulasi`, `Ikuti Kuis` | `FaseCard` (`HubDefault`) | Membuka fase belajar konseptual, interaktif, atau evaluasi |
| `Tujuan Belajar` (`Target`) | `HubDefault` | Menampilkan popup tujuan pembelajaran modul |
| `Cek Rekap Hasil` (`ClipboardCheck`) | `HubDefault` & `Challenge` | Membuka modal rekap nilai, jawaban peserta, dan kunci jawaban modul |
| `Submit Jawaban` (`Send`) | `Challenge` | Membuka dialog konfirmasi pengumpulan jawaban kuis |
| `Ulangi Kuis` (`RotateCcw`) | `Challenge` | Mengulang pengerjaan kuis modul dari awal |
| `Kembali ke Modul` (`ArrowLeft`) | `Materi` & `Challenge` | Kembali ke halaman Hub Modul |
| `Cetak / Simpan PDF` (`Download`) | `RekapHasilPage` | Mencetak atau menyimpan laporan hasil belajar siswa ke PDF |
| `Tambah User` (`Plus`), `Reset` (`KeyRound`), `Nonaktifkan/Aktifkan` (`UserX`/`UserCheck`), `Hapus` (`Trash2`) | `Admin` (`Manajemen User`) | Mengelola akun pengguna |
| `Filter`, `Detail` (`Eye`), `Unduh` (`Download`), `Cetak / Simpan PDF Formal` (`FileText`), `Unduh CSV` (`FileSpreadsheet`) | `AdminRekapNilai` | Menyaring, memeriksa detail nilai, dan mengunduh laporan formal |
| `Tambah Subbagian` (`Plus`), `Hapus` (`Trash2`), `Simpan Perubahan Materi` (`Save`), `Kembalikan ke Materi Asli` (`RotateCcw`) | `AdminKelolaMateri` | Mengelola konten materi pembelajaran per modul |
| `Ganti Password`, `Keluar` (`LogOut`) | `AkunMenu` | Mengganti password akun dan keluar dari sesi |
