# Audit Anti-Slop — duBasDat

- **Mode:** Mode 2 (`after` / Audit Saja — tidak ada file kode yang diubah pada tahap ini)
- **Skill acuan:** `antislop`, `antislop-ui`, `antislop-layoutmobile`, `antislop-copywriting`, `antislop-human`, `antislop-code`, serta rule `antislop`
- **Cakupan:** Seluruh file `src/` (`index.css`, `App.tsx`, layout, komponen bersama, halaman publik, halaman siswa, dan panel admin/guru) serta `index.html`

---

## Ringkasan Eksekutif

Secara fungsional, aplikasi **duBasDat** sudah lengkap dan tidak memiliki data dummy palsu atau link navigasi mati (`R-17`, `R-18`, `R-24` relatif aman, serta tidak ada `console.log` di `src/`). Namun, dari sisi **identitas visual, konsistensi sistem desain, aksesibilitas, copywriting, dan kebersihan kode**, masih terlihat pola khas AI-generated template yang kuat—terutama pada halaman **Simulasi**, **ModulHub / FaseCard**, **SplashScreen**, serta beberapa **inkonsistensi token CSS dan kontras warna**.

---

## A & B. Daftar Temuan per Halaman/Kategori & Tingkat Keparahan

### 1. Identitas & Dokumen Sistem Desain (Global)

| No | File & Bagian | Kategori | Temuan & Aturan Terlanggar | Keparahan |
| :-: | :--- | :--- | :--- | :---: |
| **1** | Root proyek (`DESIGN.md` / `design.md` tidak ada) | Identitas / Direction (`R-37`) | Belum ada dokumen arah desain (`DESIGN.md`). Akibatnya halaman lama (`Simulasi.tsx`, `HubDefault.tsx`, `FaseCard.tsx`) memakai gaya berbeda-beda (`rounded-3xl border-2 bg-blue-100/50` vs `.ui-card` `rounded-[16px]`). | **Tinggi** |
| **2** | `src/components/SplashScreen.tsx` (baris 5, 58–61) | Identitas / Brand | Masih tersisa nama proyek lama **`EduSMK`** (`KUNCI_SESI = 'edusmk-splash-seen-v1'`, `aria-label="Selamat datang di EduSMK"`, `alt="Logo utama EduSMK"`, `alt="EduSMK — Belajar, Berlatih, Berkembang"`), padahal produk bernama **duBasDat**. | **Tinggi** |
| **3** | `src/index.css` (baris 60–67) | Visual (`R-01`, `R-06`) | `body` memakai dua `radial-gradient` glow tetap di sudut atas dan font default roster AI (`Inter Variable` + `JetBrains Mono Variable`) tanpa alasan desain terdokumentasi. | **Rendah** |

---

### 2. Visual, Layout & Komponen per Halaman

#### a. Halaman Katalog Simulasi (`src/pages/Simulasi.tsx`)
| No | File & Bagian | Kategori | Temuan & Aturan Terlanggar | Keparahan |
| :-: | :--- | :--- | :--- | :---: |
| **4** | `Simulasi.tsx` (baris 110–113) | Dekorasi (`R-04`, `R-09`) | Memakai **Eyebrow Pill Badge + ikon `Sparkles`** (`<Sparkles size={14} /> Kumpulan Praktikum Lab Interaktif`) tepat di atas `<h1>`—pola klasik AI slop. | **Tinggi** |
| **5** | `Simulasi.tsx` (baris 126–169, 23–69) | Visual & Layout (`R-01`, `R-11`, `R-14`, `R-29`) | **Copy-paste 4 kartu seragam** dengan warna border hover pelangi (`blue-500`, `indigo-500`, `emerald-500`, `violet-500`), latar `bg-blue-100/50`, `rounded-3xl border-2`, `hover:shadow-xl`, serta **floating pill badge** identik (`Rekomendasi Praktik Bengkel`) melayang di `-top-3.5` pada keempat kartu sekaligus. | **Tinggi** |
| **6** | `Simulasi.tsx` (baris 107) | Layout (`R-05`) | Membungkus konten dengan `<div className="min-h-screen bg-slate-50/50 pt-1 pb-10">` di dalam `<main>` milik `Layout.tsx`, menciptakan kotak latar bertumpuk dan padding ganda. | **Sedang** |

#### b. Halaman Hub Modul & Kartu Fase (`src/modul/HubDefault.tsx` & `src/components/FaseCard.tsx`)
| No | File & Bagian | Kategori | Temuan & Aturan Terlanggar | Keparahan |
| :-: | :--- | :--- | :--- | :---: |
| **7** | `HubDefault.tsx` (baris 58) | Dekorasi (`R-01`, `R-31`) | `border-l-4 border-primary` (**Colored Left Stripe**) pada kartu header modul sebagai hiasan semata tanpa menandai status. | **Sedang** |
| **8** | `HubDefault.tsx` (baris 60–64) | Dekorasi (`R-09`) | Deretan **3 pill badge** di atas `<h1>` (`KOMPETENSI KEAHLIAN: RPL`, `FASE F / KELAS XI`, `Estimasi: X Jam Pelajaran`) yang menduplikasi konteks halaman. | **Sedang** |
| **9** | `HubDefault.tsx` (baris 92) | Dekorasi (`R-31`) | Status label memakai karakter titik `● {label}` berwarna hijau konstan, termasuk saat status masih `Siap Dimulai`. | **Rendah** |
| **10** | `HubDefault.tsx` (baris 109–111) & `FaseCard.tsx` (baris 37–46) | Visual (`R-09`, `R-14`, `R-29`) | Kartu Fase 1 dipaksa berlatar `bg-blue-100 text-primary` dan tombol putih, sedangkan `FaseCard` juga memiliki floating pill `"Rekomendasi Praktik Bengkel"` (`-top-3`) + `ring-1 ring-primary` + tag pill `rounded-full` yang tidak seragam dengan sistem `.ui-card` di `index.css`. | **Tinggi** |

#### c. Halaman Beranda (`src/pages/Beranda.tsx`)
| No | File & Bagian | Kategori | Temuan & Aturan Terlanggar | Keparahan |
| :-: | :--- | :--- | :--- | :---: |
| **11** | `Beranda.tsx` (baris 35, 58–66, 71–76) | Visual (`R-01`, `R-14`) | Hero memakai `bg-gradient-to-br from-primary/[0.05] via-white to-white` dan 4 `StatCard` identik (`ikon di dalam kotak berwarna` `h-11 w-11 rounded-[10px] bg-primary/10`) + kartu `Mesin SQL` dengan pola kotak ikon yang sama. | **Sedang** |
| **12** | `Beranda.tsx` (baris 204–218, 250–297) | Visual (`R-11`, `R-29`) | Modal Panduan menggunakan 3 kartu statik seragam dan daftar level (`EASY`, `MEDIUM`, `HARD`) dengan 3 warna blok berbeda. (Masih fungsional karena membedakan level, cukup dirapikan konsistensi radiusnya). | **Rendah** |

#### d. Halaman Tantangan & Kuis (`src/pages/Kuis.tsx` & `src/pages/Challenge.tsx`)
| No | File & Bagian | Kategori | Temuan & Aturan Terlanggar | Keparahan |
| :-: | :--- | :--- | :--- | :---: |
| **13** | `Kuis.tsx` (baris 37, 61–74) | Visual (`R-14`, `R-29`) | Grid **3 kolom simetris** (`EASY`, `MEDIUM`, `HARD`) dengan layout, tinggi, dan padding identik serta 3 tema warna berbeda; header memakai gradient `from-primary/[0.06]`. (Secara fungsional memang ada 3 level tantangan, jadi tata letak 3 kolom wajar, namun perlu penekanan visual pada level yang sudah terbuka vs terkunci agar tidak terasa datar). | **Rendah** |

#### e. Panel Admin & Guru (`src/pages/Admin.tsx`, `AdminDashboardRingkasan.tsx`, `AdminRekapNilai.tsx`)
| No | File & Bagian | Kategori | Temuan & Aturan Terlanggar | Keparahan |
| :-: | :--- | :--- | :--- | :---: |
| **14** | `AdminDashboardRingkasan.tsx` (baris 31–83) | Dashboard (`R-14`, `C-3`) | Pola klasik **4 stat card seragam** (`Total Siswa`, `Nilai Tertinggi`, `Nilai Terendah`, `Materi Disesuaikan`), masing-masing memakai ikon di dalam kotak berwarna `h-8 w-8 rounded-[8px]`, diikuti grid **3 kartu akses cepat** dengan kotak ikon identik + panah `ArrowRight`. | **Sedang** |
| **15** | `Admin.tsx` (baris 280–310) & `AdminRekapNilai.tsx` | Kode / Konsistensi UI | Pencampuran class primitif `.ui-card`/`.ui-btn-primary` dengan class ad-hoc `rounded-2xl`, `rounded-xl`, `rounded-lg` pada modal dan halaman lain (`Challenge.tsx`, `HubDefault.tsx`, `Kuis.tsx`, `RekapHasilPage.tsx`). | **Sedang** |

---

### 3. Copywriting & Bahasa (`antislop-copywriting` / `R-02`, `R-16`)

| No | File & Bagian | Kategori | Temuan & Aturan Terlanggar | Keparahan |
| :-: | :--- | :--- | :--- | :---: |
| **16** | `index.html` (baris 9, 11, 17), `Layout.tsx` (baris 11–26), `Navbar.tsx` (baris 49, 56), `SplashScreen.tsx` (baris 61), `AdminDashboardRingkasan.tsx` (baris 40, 53, 66), `AdminRekapNilai.tsx`, `RekapCetak.tsx`, `RekapCetakAdmin.tsx`, `TantanganLevelRunner.tsx` | Copywriting (`R-02` Hard Gate) | Penggunaan karakter **em dash (`—`)** di banyak teks UI, `<title>`, meta tag, dan fallback nilai kosong. Aturan `R-02` melarang penggunaan `—` dan menyarankan koma, titik, titik dua, atau tanda kurung (`:` / `-` / `|`). | **Tinggi** |
| **17** | `Simulasi.tsx` (baris 115, 32) & `Beranda.tsx` (baris 46) | Copywriting (`R-16`) | Kalimat agak generik/marketing: *"Eksplorasi & Simulasi Laboratorium Basis Data"*, *"pelatihan praktis mandiri berbasis sistem pengujian interaktif"*, *"Eksplorasi interaktif menghubungkan entitas..."*. Lebih natural jika langsung menyebutkan tugas nyata siswa (mis. *"Praktikum Lab Interaktif Basis Data"*). | **Sedang** |
| **18** | `Navbar.tsx` / `ModulCard.tsx` / `AdminDashboardRingkasan.tsx` / `Kuis.tsx` | Dekorasi Teks (`R-08`) | Ikon panah `ArrowRight` (`→`) dipasang berulang pada hampir semua tombol/link kartu (`Mulai Belajar`, `Buka Manajemen User`, `Buka Kelola Materi`, `Buka Rekap Nilai Siswa`, `Buka Tantangan`). | **Rendah** |

---

### 4. Aksesibilitas, Kontras & Responsivitas Mobile (`antislop-human`, `antislop-layoutmobile` / `R-03`, `R-25`, `R-32`, `R-39`)

| No | File & Bagian | Kategori | Temuan & Aturan Terlanggar | Keparahan |
| :-: | :--- | :--- | :--- | :---: |
| **19** | `Modal.tsx` (baris 38), `Simulasi.tsx` (baris 139), `AdminRekapNilai.tsx`, `RekapHasilPage.tsx`, `PraktikConsole.tsx`, `ErdCanvas.tsx`, `Challenge.tsx`, `SimulasiModul01–05.tsx` | Kontras (`R-25` Hard Gate) | Pemakaian **`text-slate-400` (`#94A3B8`) pada latar putih (`#FFFFFF`)** menghasilkan rasio kontras **2.56:1** (GAGAL WCAG AA normal `4.5:1` maupun large `3.0:1`). Minimal gunakan `text-slate-600` (`#475569`) atau `--color-muted` (`#526075`, rasio **6.39:1** di putih dan **5.90:1** di `#F4F6FA`). | **Tinggi** |
| **20** | `src/index.css` (tidak ada rule global `cursor: pointer`) | Interaksi (`R-39`) | Tailwind v4 preflight membuat `<button>` memakai `cursor: default` bila tidak diberi `cursor-pointer` manual. Banyak tombol di proyek (`.ui-btn-primary`, `.ui-btn-secondary`, tombol tutup modal, tab) tidak memiliki `cursor: pointer`. | **Tinggi** |
| **21** | Beberapa file (`ErdCanvas.tsx`, `PraktikConsole.tsx`, `SoalCliKartu.tsx`, `SoalSqlKartu.tsx`, `TantanganLevelRunner.tsx`, `Admin.tsx:93`, `SimulasiModul02.tsx`, `SimulasiModul05.tsx`) | Fokus Keyboard (`R-32`, `R-34`) | Penggunaan `outline-none` pada elemen interaktif/fokus tanpa selalu memastikan ada gaya `:focus-visible` pengganti yang kontrasnya ≥ 3:1. | **Sedang** |
| **22** | `Navbar.tsx` (baris 72–81) | Mobile Nav (`R-03`) | Tombol hamburger mobile (`h-10 w-10` = 40px, sedikit di bawah target sentuh ideal 44px) hanya berupa ikon tanpa teks `"Menu"` (*Bare Hamburger*). | **Rendah** |
| **23** | Banyak komponen (`h-7`, `h-8`, `py-1`, `py-1.5`) | Tap Target (`R-03`) | Sejumlah tombol aksi sekunder, chip filter, dan tombol kecil di tabel admin/kuis memakai tinggi `< 44px` (`h-8`, `py-1.5`), kurang nyaman untuk layar sentuh mobile. | **Sedang** |

---

### 5. Kebersihan Kode (`antislop-code` & Dead Code)

| No | File & Bagian | Kategori | Temuan & Aturan Terlanggar | Keparahan |
| :-: | :--- | :--- | :--- | :---: |
| **24** | `src/App.css` (158 baris), `src/pages/Placeholder.tsx`, `src/components/RekapHasilPage.tsx`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg` | Dead Code / Aset Tak Terpakai | File dan aset sisa template Vite / versi lama masih tersimpan di `src/` meskipun **tidak pernah diimpor** oleh `App.tsx` atau `main.tsx`. (`src/RekapHasilPage.tsx` di root `src/` yang aktif dipakai, sedangkan `src/components/RekapHasilPage.tsx` adalah duplikat tak terpakai). | **Sedang** |
| **25** | `ErdCanvas.tsx`, `MateriDefault.tsx`, `Modul01Materi.tsx`, `Beranda.tsx`, `Challenge.tsx`, `SimulasiModul01–05.tsx`, `lib/erd.ts`, `lib/praktikNormalisasi.ts` | Komentar Kode (`antislop-code`) | Terdapat **60+ komentar pemisah dekoratif** bergaya AI banner (`// ==================== ... ====================` dan `/* ---- ... ---- */`). | **Rendah** |
| **26** | `HubDefault.tsx` (baris 86), `Challenge.tsx` (baris 70), `ErdCanvas.tsx` (baris 28), `RekapCetak.tsx`, `RekapCetakAdmin.tsx` | Inline Style | `style={{ width: ... }}` pada progress bar di `HubDefault.tsx` dan `Challenge.tsx` masih wajar untuk nilai dinamis, sedangkan `RekapCetak` khusus print layout. Tidak ada inline style statis yang berlebihan. | **Rendah** |

---

## C. Rencana Perbaikan Berurutan (Prioritas Dampak Tertinggi)

1. **Perbaiki Kontras & Aksesibilitas Dasar (`R-25`, `R-39`, `R-32`) — Dampak Tertinggi**
   - Ganti semua `text-slate-400` pada teks/ikon informatif yang berada di atas latar terang menjadi `text-slate-500` / `text-slate-600` / `text-muted` agar lolos rasio WCAG AA (≥ 4.5:1 untuk teks, ≥ 3:1 untuk ikon/kontrol).
   - Tambahkan aturan `@layer base` di `src/index.css` agar semua elemen interaktif aktif (`button:not(:disabled)`, `[role="button"]`, `summary`, `select`, `a[href]`) otomatis memakai `cursor: pointer`, dan pastikan semua elemen yang memakai `outline-none` memiliki `focus-visible:ring-2` / `focus-visible:outline-2`.

2. **Hapus Sisa Branding Lama (`EduSMK`) & Em Dash (`—`) (`R-02`)**
   - Perbarui `SplashScreen.tsx` agar memakai identitas **duBasDat** (termasuk `aria-label`, `alt`, dan `KUNCI_SESI` bila aman).
   - Hapus seluruh `—` pada `index.html`, `Layout.tsx`, `Navbar.tsx`, `AdminDashboardRingkasan.tsx`, `AdminRekapNilai.tsx`, `RekapCetak.tsx`, `RekapCetakAdmin.tsx`, dan `TantanganLevelRunner.tsx`, ganti dengan tanda baca normal (`|`, `:`, `-`, atau koma).

3. **Rombak Halaman `Simulasi.tsx` & `HubDefault.tsx` / `FaseCard.tsx` Agar Tidak Terlihat Template AI**
   - Di `Simulasi.tsx`: hapus eyebrow pill `Sparkles`, hapus pembungkus `bg-slate-50/50` ganda, ganti kartu `bg-blue-100/50 rounded-3xl` + floating pill `"Rekomendasi Praktik Bengkel"` + 4 border warna pelangi dengan desain `.ui-card-interactive` yang konsisten dan ringkas.
   - Di `HubDefault.tsx` & `FaseCard.tsx`: hapus `border-l-4` dekoratif, gabungkan info kompetensi/fase/JP secara natural tanpa 3 pill bertumpuk, hapus floating pill badge di `FaseCard`, dan samakan gaya kartu dengan sistem desain utama.

4. **Rapikan Konsistensi Komponen, Tap Target Mobile (`R-03`), dan Copywriting (`R-16`)**
   - Samakan tombol & kartu di `Kuis.tsx`, `Challenge.tsx`, dan `Admin.tsx` menggunakan primitif `.ui-card`, `.ui-btn-primary`, `.ui-btn-secondary`.
   - Tingkatkan target sentuh tombol kecil (`min-h-11` / `44px` di mobile) dan tambahkan label `"Menu"` pada tombol hamburger di `Navbar.tsx`.
   - Sederhanakan kalimat yang terasa generik pada `Simulasi.tsx` dan `Beranda.tsx`, serta kurangi pengulangan `ArrowRight` pada kartu non-CTA utama.

5. **Bersihkan Dead Code & Komentar Banner (`antislop-code`)**
   - Hapus file/aset yang benar-benar tidak terpakai (`src/App.css`, `src/pages/Placeholder.tsx`, `src/components/RekapHasilPage.tsx`, `src/assets/hero.png`, `react.svg`, `vite.svg`) setelah memastikan tidak ada referensi tersisa.
   - Rapikan komentar banner `// ====================` menjadi komentar satu baris ringkas hanya pada bagian yang membutuhkan penjelasan.

---

## D. Risiko (Bagian yang Bisa Merusak Fitur Bila Diubah)

1. **`src/components/RekapCetak.tsx`, `RekapCetakAdmin.tsx`, `rekap-cetak.css`, `rekap-cetak-admin.css`**
   - Inline style dan layout cetak PDF memakai aturan `@media print` serta `flushSync` untuk mencetak portal. Mengubah struktur DOM atau CSS cetak tanpa uji *Print Preview* dapat merusak tata letak laporan PDF formal.
2. **Komponen Praktik & Penilaian (`ErdCanvas.tsx`, `PraktikConsole.tsx`, `SoalCliKartu.tsx`, `SoalNormalisasiKartu.tsx`, `SoalSqlKartu.tsx`, `TantanganLevelRunner.tsx`)**
   - Komponen ini terikat dengan logika fokus aksesibilitas (`judulTampilan`, `judulSoal`), auto-advance kuis, dan React Flow (`@xyflow/react`). Pengubahan elemen `<button>` / container atau penghapusan `ref` / `tabIndex` bisa mengganggu alur pengerjaan soal.
3. **`Admin.tsx`, `AdminKelolaMateri.tsx`, `AdminRekapNilai.tsx` & Route `/admin/*`, `/guru/*`**
   - Jangan mengubah nama route, struktur `form`/`input` (`id`, `name`, `value`, `onChange`), atau query/state API karena terhubung langsung ke Supabase Edge Function (`dubasdat-api`).
4. **Pengubahan `KUNCI_SESI` di `SplashScreen.tsx`**
   - Jika `edusmk-splash-seen-v1` diganti ke `dubasdat-splash-seen-v1`, pengguna yang sedang berada dalam sesi browser aktif akan melihat splash screen sekali lagi saat reload berikutnya (dampak minor, tidak merusak data belajar).
5. **Penghapusan `src/components/RekapHasilPage.tsx`**
   - Pastikan tidak tertukar dengan `src/RekapHasilPage.tsx` yang menjadi target route `/rekap` di `src/App.tsx`.

---

*Audit selesai. Menunggu persetujuan Anda mengenai poin nomor berapa saja yang ingin dieksekusi pada Tahap 2.*
