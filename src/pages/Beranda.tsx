import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CheckCircle,
  Clock,
  Cpu,
  FileText,
  HelpCircle,
  Star,
  Trophy,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'
import Modal from '../components/Modal'
import StatCard from '../components/StatCard'
import ModulCard from '../components/ModulCard'
import { daftarModul } from '../data/modul'

const jumlahModul = daftarModul.filter((m) => m.jenis === 'modul').length
const totalJP = daftarModul.reduce((total, m) => total + (m.jp ?? 0), 0)

export default function Beranda() {
  const { user } = useAuth()
  const [activeModal, setActiveModal] = useState<'panduan' | 'template' | 'penilaian' | 'tantangan' | null>(null)

  if (user?.role === 'admin') return <Navigate to="/admin" replace />
  if (user?.role === 'pengajar') return <Navigate to="/guru" replace />

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="ui-card border-primary/15 bg-gradient-to-br from-primary/[0.05] via-white to-white p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight text-secondary sm:text-4xl">
              Pembelajaran Interaktif Basis Data
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Pelajari fondasi basis data relasional, perancangan ERD, normalisasi data, hingga praktik query SQL langsung di browser tanpa instalasi server.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/modul" className="ui-btn-primary">
                Mulai Belajar <ArrowRight size={16} />
              </Link>
              <Link to="/simulasi" className="ui-btn-secondary">
                Buka Simulasi Lab
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-[12px] border border-slate-900/10 bg-white p-4 shadow-sm lg:min-w-64">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-primary/10 text-primary">
              <Cpu size={20} />
            </div>
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">Mesin SQL</p>
              <p className="text-sm font-bold text-secondary">SQL di Browser (WebAssembly)</p>
            </div>
          </div>
        </div>
      </section>

      {/* Statistik */}
      <section aria-label="Ringkasan kurikulum" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard ikon={BookOpen} label="Total Modul" nilai={`${jumlahModul} Modul Teori & Praktik`} />
        <StatCard ikon={BadgeCheck} label="Evaluasi Akhir" nilai="3 Level Challenge Studi Kasus" />
        <StatCard ikon={Clock} label="Alokasi Waktu" nilai={`${totalJP} Jam Pelajaran (JP)`} />
        <StatCard ikon={Star} label="KKM Kelulusan" nilai="≥ 75 / 375 Poin" />
      </section>

      {/* Daftar modul */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-secondary">
              Daftar Modul & Praktikum Laboratorium
            </h2>
          </div>
          <p className="flex items-center gap-2 text-xs text-muted">
            Tahun Ajaran 2026/2027
            <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
            <span className="font-semibold text-success">Semester Ganjil</span>
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {daftarModul.map((m) => (
            <ModulCard key={m.id} modul={m} />
          ))}
        </div>
      </section>

      {/* Panduan Praktikum */}
      <section className="ui-card p-6">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-secondary">Panduan Praktikum</h2>
          <p className="mt-1 text-sm text-muted">
            Pilih tombol di bawah ini untuk melihat rincian pelaksanaan laboratorium, format laporan, dan standar penilaian.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => setActiveModal('panduan')} className="ui-btn-secondary">
            <HelpCircle size={17} className="text-primary" />
            Panduan
          </button>

          <button type="button" onClick={() => setActiveModal('template')} className="ui-btn-secondary">
            <FileText size={17} className="text-primary" />
            Template Praktikum
          </button>

          <button type="button" onClick={() => setActiveModal('penilaian')} className="ui-btn-secondary">
            <CheckCircle size={17} className="text-primary" />
            Standar Penilaian
          </button>

          <button type="button" onClick={() => setActiveModal('tantangan')} className="ui-btn-secondary">
            <Trophy size={17} className="text-warning" />
            Akses Tantangan Studi Kasus
          </button>
        </div>
      </section>

      {/* ==================== POPUP / MODAL ==================== */}
      <Modal buka={!!activeModal} tutup={() => setActiveModal(null)} lebar="max-w-2xl">
        {activeModal === 'panduan' && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 pr-8">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-primary/10 text-primary">
                <HelpCircle size={20} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-secondary">Panduan Siswa</h3>
                <p className="text-xs text-muted">Mata Pelajaran Basis Data Kelas XI</p>
              </div>
            </div>

            <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1 text-sm leading-relaxed text-slate-600">
              <p className="font-semibold text-secondary">Petunjuk Pelaksanaan Laboratorium:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>Semua simulasi dan eksekusi query SQL berjalan langsung di browser tanpa perlu mengunduh MySQL atau XAMPP.</li>
                <li>Siswa diharapkan menyelesaikan seluruh tugas modul teori dan lab interaktif sesuai jadwal semester.</li>
                <li>Setiap kendala teknis dapat dikonsultasikan secara langsung dengan guru pengampu.</li>
              </ul>
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-4">
              <button type="button" onClick={() => setActiveModal(null)} className="ui-btn-secondary">
                Tutup
              </button>
            </div>
          </div>
        )}

        {activeModal === 'template' && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 pr-8">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-primary/10 text-primary">
                <FileText size={20} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-secondary">Template Laporan Praktikum</h3>
                <p className="text-xs text-muted">Format Resmi Penyusunan Laporan Praktikum</p>
              </div>
            </div>

            <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1 text-sm text-slate-600">
              <p className="font-semibold text-secondary">Struktur Penulisan Laporan:</p>
              <div className="space-y-1.5 rounded-[10px] border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-700">
                <p className="font-bold text-secondary">LAPORAN PRAKTIKUM BASIS DATA</p>
                <p>----------------------------------</p>
                <p>I. IDENTITAS (Nama, NISN, Kelas)</p>
                <p>II. JUDUL MODUL & TANGGAL</p>
                <p>III. LANDASAN TEORI</p>
                <p>IV. SINTAKS QUERY SQL & HASIL EXECUTE</p>
                <p>V. KESIMPULAN & PEMBAHASAN</p>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-4">
              <button type="button" onClick={() => setActiveModal(null)} className="ui-btn-secondary">
                Tutup
              </button>
            </div>
          </div>
        )}

        {activeModal === 'penilaian' && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 pr-8">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-primary/10 text-primary">
                <CheckCircle size={20} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-secondary">Standar & Rubrik Penilaian</h3>
                <p className="text-xs text-muted">Kriteria Evaluasi Pembelajaran</p>
              </div>
            </div>

            <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1 text-sm text-slate-600">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-3.5 text-center">
                  <p className="text-xs font-semibold text-muted">TUGAS MODUL</p>
                  <p className="mt-2.5 text-3xl font-bold tabular-nums text-primary">30%</p>
                </div>
                <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-3.5 text-center">
                  <p className="text-xs font-semibold text-muted">PRAKTIKUM LAB</p>
                  <p className="mt-1.5 text-2xl font-bold tabular-nums text-primary">30%</p>
                  <p className="mt-1 text-[11px] italic text-muted">Dinilai Manual Oleh Guru</p>
                </div>
                <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-3.5 text-center">
                  <p className="text-xs font-semibold text-muted">EVALUASI AKHIR</p>
                  <p className="mt-2.5 text-3xl font-bold tabular-nums text-primary">40%</p>
                </div>
              </div>
              <p className="text-xs text-muted">
                * Catatan: Nilai ketuntasan minimal (KKM) untuk mata pelajaran ini adalah <strong>75 / 375 Poin</strong>.
              </p>
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-4">
              <button type="button" onClick={() => setActiveModal(null)} className="ui-btn-secondary">
                Tutup
              </button>
            </div>
          </div>
        )}

        {activeModal === 'tantangan' && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 pr-8">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-amber-50 text-warning">
                <Trophy size={20} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-secondary">Syarat Akses Tantangan</h3>
                <p className="text-xs text-muted">Ketentuan Pembukaan Level Kuis Studi Kasus</p>
              </div>
            </div>

            <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1 text-sm text-slate-600">
              <p className="text-xs text-muted">
                Kumpulkan bintang dan akumulasi poin dari latihan modul praktikum untuk membuka akses tingkat kesulitan kuis berikutnya:
              </p>

              <div className="grid gap-3">
                <div className="flex items-center justify-between rounded-[10px] border border-green-200 bg-green-50/60 p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="rounded-[6px] bg-success px-2.5 py-1 text-xs font-bold text-white">EASY</span>
                    <div>
                      <p className="text-sm font-bold text-secondary">Level Mudah</p>
                      <p className="text-xs text-muted">Studi Kasus Dasar SQL & Tabel</p>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="flex items-center justify-end gap-1 text-sm font-bold text-secondary">
                      <Star size={15} className="fill-amber-400 text-amber-400" /> 8 Bintang
                    </p>
                    <p className="text-xs text-muted">Min. 200 Poin</p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-[10px] border border-amber-200 bg-amber-50/60 p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="rounded-[6px] bg-warning px-2.5 py-1 text-xs font-bold text-white">MEDIUM</span>
                    <div>
                      <p className="text-sm font-bold text-secondary">Level Menengah</p>
                      <p className="text-xs text-muted">Relasi JOIN & Normalisasi 2NF/3NF</p>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="flex items-center justify-end gap-1 text-sm font-bold text-secondary">
                      <Star size={15} className="fill-amber-400 text-amber-400" /> 14 Bintang
                    </p>
                    <p className="text-xs text-muted">Min. 350 Poin</p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-[10px] border border-red-200 bg-red-50/60 p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="rounded-[6px] bg-danger px-2.5 py-1 text-xs font-bold text-white">HARD</span>
                    <div>
                      <p className="text-sm font-bold text-secondary">Level Sulit</p>
                      <p className="text-xs text-muted">Kompleks Agregasi & Studi Kasus Terintegrasi</p>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="flex items-center justify-end gap-1 text-sm font-bold text-secondary">
                      <Star size={15} className="fill-amber-400 text-amber-400" /> 18 Bintang
                    </p>
                    <p className="text-xs text-muted">Min. 450 Poin</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-4">
              <button type="button" onClick={() => setActiveModal(null)} className="ui-btn-secondary">
                Tutup
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
