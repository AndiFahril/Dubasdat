import type { ModulDetail } from './types'

export const modul01: ModulDetail = {
  id: 'mod-01',
  judul: 'Modul 1: Konsep Dasar Basis Data',
  deskripsi:
    'Memahami hakikat data, informasi, sistem basis data versus sistem berkas tradisional, komponen utama DBMS, serta peranan basis data dalam rekayasa perangkat lunak modern.',
  fase1: {
    judul: 'Analogi & Konsep Sistem Berkas vs DBMS',
    deskripsi:
      'Pelajari keterbatasan sistem file konvensional (redundansi & inkonsistensi) dan bagaimana DBMS mengatasinya dengan abstraksi data terstruktur.',
    checklist: ['Redundansi data & anomali berkas', 'Definisi Data, Basis Data, dan Metadata'],
  },
  fase3: {
    judul: 'Kuis Pemahaman Dasar',
    deskripsi:
      'Uji logika dan pemahaman teori dasar basis data melalui 5 studi kasus skenario nyata sekolah dan minimarket.',
    checklist: [],
    tingkat: 'Tingkat Dasar (L1)',
    kkm: 75,
  },
  peta: {
    kd: 'Penyelarasan Kompetensi Dasar KD-3.1 (Memahami konsep sistem basis data) & KD-4.1 (Mempresentasikan komponen sistem basis data).',
    poin: [
      { judul: 'INTEGRITAS DATA', isi: 'Mencegah duplikasi data tidak terkontrol dan menjaga konsistensi nilai antar entitas penyimpanan.' },
      { judul: 'INDEPENDENSI DATA', isi: 'Kemandirian data fisik dan logika sehingga perubahan penyimpanan tidak merusak aplikasi.' },
      { judul: 'KEAMANAN & AKSES', isi: 'Pengaturan hak otorisasi multi-user dan kontrol akses terpusat pada server basis data.' },
      { judul: 'KOMPONEN DBMS', isi: 'Perangkat keras, sistem operasi, DBMS engine, skema basis data, dan pengguna (DBA, programmer, end-user).' },
    ],
  },
  materi: {
    judul: 'Analogi & Konsep Sistem Berkas vs DBMS',
    deskripsi:
      'Memahami pergeseran paradigma dari arsip map lemari konvensional atau spreadsheet terpisah ke sistem manajemen basis data relasional modern yang terpusat dan berintegrasi tinggi.',
    kd: 'KD 3.1 Teori & Konsep',
    estimasiMenit: 15,
    video: { youtubeId: 'DmtEBxiwzKw', durasi: '05:26' }, // isi ID video YouTube, misalnya 'dQw4w9WgXcQ'
    intisari: {
      judul: 'Mengapa Kita Memerlukan DBMS?',
      isi: 'Dalam dunia perangkat lunak, kamu mungkin terbiasa menyimpan data sederhana di file data.json atau siswa.csv. Namun saat sistem menangani jutaan transaksi seperti E-Commerce atau SIM Sekolah, sistem berkas konvensional runtuh akibat keterbatasan strukturalnya.',
      analogi: {
        judul: 'Analogi Lemari Arsip',
                isi: 'Bayangkan lemari arsip di ruang TU sekolah. Lemari adalah basis data, laci adalah tabel (misalnya tabel siswa), map di dalam laci adalah satu baris data (satu siswa), dan label di map adalah kolom (nama, kelas, alamat). Dengan 5 dokumen, mencari map itu cepat. Tetapi dengan 10.000 dokumen yang tersebar di banyak lemari tanpa aturan, mencari satu map jadi merepotkan dan data yang sama bisa tersimpan berulang. DBMS adalah petugas arsip yang tahu persis di mana setiap map disimpan, sehingga kamu cukup bertanya dan data langsung ditemukan.',
      },
    },
    pendalaman: {
      judul: 'Konsep Inti & Hierarki Basis Data',
      pengantar: 'Pelajari perbedaan data mentah dengan informasi, struktur penyusun tabel, serta fungsi utama DBMS sebelum melangkah ke kuis.',
      subbagian: [
        {
          judul: '1. Data Mentah vs Informasi',
          paragraf: [
            'Data adalah fakta mentah yang belum diolah, seperti angka "15000", kode barang "899123", atau tanggal transaksi. Data sendiri belum cukup untuk mengambil keputusan.',
            'Informasi adalah data yang telah diolah, dikelompokkan, atau diringkas sehingga bermakna—misalnya laporan bahwa "Susu adalah barang terlaris minggu ini".',
          ],
          contoh: {
            judul: 'Contoh Kasus Minimarket',
            isi: 'Catatan kasir "Susu, 2, 15000" adalah data mentah. Ketika DBMS menjumlahkan penjualan sepekan dan menampilkan peringkat barang terlaris, hasilnya adalah informasi.',
          },
        },
        {
          judul: '2. Hierarki Penyusun Basis Data Relasional',
          paragraf: [
            'Di dalam RDBMS, data disusun berjenjang agar rapi dan mudah dicari:',
          ],
          poin: [
            'Field (Kolom): unit terkecil yang menyimpan satu jenis atribut, misalnya kolom nis, nama, atau id_jurusan.',
            'Record (Baris): kumpulan beberapa field yang menggambarkan satu objek utuh, misalnya seluruh data milik satu siswa.',
            'Tabel (File): kumpulan record sejenis, misalnya tabel tb_siswa.',
            'Basis Data: kumpulan tabel yang saling berelasi beserta aturan integritasnya.',
          ],
        },
        {
          judul: '3. Integritas Referensial, Konkurensi, dan Independensi Data',
          paragraf: [
            'Selain menghilangkan redundansi dan inkonsistensi, DBMS menjaga kevalidan data dengan Foreign Key (integritas referensial). Nilai NIS pada tabel nilai tidak boleh diisi sembarang jika NIS tersebut tidak terdaftar di tabel siswa.',
            'DBMS juga mendukung konkurensi (multi-user): staf TU dan wali kelas dapat mengakses data bersamaan secara aman, serta independensi data sehingga perubahan struktur tabel tidak langsung merusak seluruh kode aplikasi.',
          ],
        },
      ],
      tabelRingkasan: {
        judul: 'Ringkasan Istilah Penting Modul 1',
        header: ['Istilah', 'Arti Singkat', 'Contoh'],
        baris: [
          ['Field / Kolom', 'Satu jenis atribut data', 'nis, nama, alamat'],
          ['Record / Baris', 'Satu kesatuan data milik satu objek', '(2401, "Ahmad", "XI PPLG 1")'],
          ['Redundansi', 'Data sama tersimpan berulang di banyak tempat', 'Alamat siswa ditulis di file TU & BK'],
          ['Inkonsistensi', 'Data sama berbeda isi karena pembaruan tidak merata', 'Alamat baru di TU, alamat lama di BK'],
          ['Integritas Referensial', 'Aturan FK harus merujuk PK yang valid', 'NIS di tabel nilai harus ada di tb_siswa'],
        ],
      },
    },
    
    perbandingan: {
      judul: 'Sistem Berkas Konvensional vs RDBMS',
      tag: 'Studi Kasus: Sistem Sekolah SMK',
      pengantar: 'Pelajari perbedaan mendasar ketika data siswa dan nilai diorganisasi menggunakan berkas terisolasi dan database terpusat:',
      kiri: {
        judul: 'Lemari Berkas / File CSV',
        label: 'Konvensional',
        butir: [
          { judul: 'Data Ganda (Redundan)', isi: 'Nama siswa dicatat manual berulang di file BK, file TU, dan file Wali Kelas.' },
          { judul: 'Rawan Inkonsisten', isi: 'Alamat siswa pindah di file TU, tetapi tidak otomatis terupdate di file BK.' },
          { judul: 'Akses Lambat', isi: 'Harus membuka file satu per satu tanpa bahasa pencarian terstruktur.' },
          { judul: 'Locking Lemah', isi: 'Jika file Excel dibuka staf TU, staf BK tidak bisa mengedit bersamaan.' },
        ],
      },
      kanan: {
        judul: 'Relational DBMS',
        label: 'Modern & Aman',
        butir: [
          { judul: 'Single Source of Truth', isi: 'Identitas siswa cukup dicatat satu kali pada tabel master tb_siswa.' },
          { judul: 'Integritas Terjaga', isi: 'Foreign Key memastikan data nilai tidak bisa mengacu ke NIS yang tidak ada.' },
          { judul: 'Kueri Standar (SQL)', isi: 'Mengambil ribuan data cukup dengan perintah SELECT.' },
          { judul: 'Konkurensi & ACID', isi: 'Ratusan pengguna dapat mengakses dan memperbarui data secara aman bersamaan.' },
        ],
      },
    },
    poin: {
      judul: '3 Masalah Fatal Sistem Berkas',
      daftar: [
        { judul: 'Redundansi & Inkonsistensi Data', isi: 'Duplikasi data yang tidak terkontrol. Ketika alamat Ahmad berubah, perubahan di file TU tidak tersinkron ke file Bimbingan Konseling (BK), sehingga data menjadi membingungkan.' },
        { judul: 'Kesulitan Mengakses Data', isi: 'Tanpa bahasa penelusuran standar (Structured Query Language), developer harus menulis logika perulangan beratus baris hanya untuk memfilter nilai di atas KKM.' },
        { judul: 'Keamanan & Integritas Bersama', isi: 'Tidak ada mekanisme kontrol transaksi simultan. Risiko race condition tinggi ketika dua program menulis file secara bersamaan.' },
      ],
    },
    cek: {
      pertanyaan: 'Manakah skenario nyata yang mencerminkan terjadinya “Inkonsistensi Data” akibat sistem berkas konvensional?',
      pilihan: [
        'Data siswa berukuran sangat besar sehingga menghabiskan kapasitas harddisk server sekolah.',
        'Nomor HP siswa telah diperbarui staf TU pada file siswa, namun data lama tetap muncul di laporan wali kelas.',
        'Staf BK lupa kata sandi komputer sehingga tidak bisa membuka file siswa.',
        'File CSV siswa terhapus tanpa sengaja saat membersihkan folder.',
      ],
      benar: 1,
      pembahasan:
        'Inkonsistensi terjadi ketika data yang sama tersimpan di lebih dari satu tempat dan hanya sebagian yang diperbarui, sehingga nilainya saling bertentangan.',
      xp: 25,
    },
  },
  tujuan: {
  sapaan: 'Halo! Sebelum mulai, kenalan dulu sama tujuan Modul 1 ya. Setelah belajar ini, kamu bakal bisa:',
  poin: [
    'Ngerti bedanya data, informasi, dan basis data tanpa bikin pusing',
    'Jelasin kenapa file biasa (CSV atau Excel) gampang bermasalah kalau datanya makin banyak',
    'Kenal komponen utama DBMS dan tugasnya masing-masing',
    'Paham kenapa hampir semua aplikasi zaman sekarang butuh basis data',
  ],
  penutup: 'Santai aja, belajarnya pelan-pelan. Materinya boleh dibuka kapan saja.',
},
}