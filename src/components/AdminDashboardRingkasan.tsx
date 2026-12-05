import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, BookOpen, TrendingUp, Users } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { daftarRekapNilaiAdmin, type RekapStatistik } from '../lib/adminApi'
import { snapshotMateri } from '../lib/materiStore'

export default function AdminDashboardRingkasan({ uid }: { uid: number }) {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const basePath = isAdmin ? '/admin' : '/guru'
  const [stat, setStat] = useState<RekapStatistik | null>(null)
  const jumlahCustom = Object.keys(snapshotMateri()).length

  useEffect(() => {
    let aktif = true
    void daftarRekapNilaiAdmin(uid, { page: 1 })
      .then((res) => {
        if (aktif) setStat(res.statistik)
      })
      .catch(() => {
        /* abaikan jika statistik gagal dimuat */
      })
    return () => {
      aktif = false
    }
  }, [uid])

  return (
    <div className="space-y-6">
      <section aria-label="Ringkasan statistik" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="ui-card border-primary/20 bg-gradient-to-br from-primary/[0.06] to-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Total Siswa</p>
            <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-primary/10 text-primary">
              <Users size={16} />
            </span>
          </div>
          <p className="mt-3 font-sans text-3xl font-bold tabular-nums text-secondary">
            {stat ? stat.totalSiswa : '—'}
          </p>
          <p className="mt-1 text-xs text-muted">Akun siswa terdaftar</p>
        </div>

        <div className="ui-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Nilai Tertinggi</p>
            <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-green-50 text-success">
              <TrendingUp size={16} />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tabular-nums text-success">
            {stat?.nilaiTertinggi != null ? stat.nilaiTertinggi : '—'}
          </p>
          <p className="mt-1 text-xs text-muted">Skor terbaik keseluruhan</p>
        </div>

        <div className="ui-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Nilai Terendah</p>
            <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-red-50 text-danger">
              <TrendingUp size={16} />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tabular-nums text-danger">
            {stat?.nilaiTerendah != null ? stat.nilaiTerendah : '—'}
          </p>
          <p className="mt-1 text-xs text-muted">Skor terendah tercatat</p>
        </div>

        <div className="ui-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Materi Disesuaikan</p>
            <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-amber-50 text-warning">
              <BookOpen size={16} />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tabular-nums text-secondary">
            {jumlahCustom} <span className="text-base font-medium text-muted">/ 5</span>
          </p>
          <p className="mt-1 text-xs text-muted">Modul dengan versi editan</p>
        </div>
      </section>

      <section aria-label="Akses cepat" className={`grid gap-4 ${isAdmin ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {isAdmin && (
          <Link to="/admin/users" className="ui-card-interactive group flex flex-col justify-between p-6">
            <div>
              <div className="grid h-10 w-10 place-items-center rounded-[10px] bg-primary/10 text-primary">
                <Users size={20} />
              </div>
              <h2 className="mt-4 text-lg font-bold text-secondary">Manajemen User</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Tambah akun siswa, guru, atau admin, atur role, nonaktifkan akun, dan reset password.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:underline">
              Buka Manajemen User <ArrowRight size={15} />
            </span>
          </Link>
        )}

        <Link to={`${basePath}/materi`} className="ui-card-interactive group flex flex-col justify-between p-6">
          <div>
            <div className="grid h-10 w-10 place-items-center rounded-[10px] bg-primary/10 text-primary">
              <BookOpen size={20} />
            </div>
            <h2 className="mt-4 text-lg font-bold text-secondary">Kelola Materi</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Perbarui konten modul pembelajaran atau kembalikan ke materi asli kapan saja.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:underline">
            Buka Kelola Materi <ArrowRight size={15} />
          </span>
        </Link>

        <Link to={`${basePath}/rekap-nilai`} className="ui-card-interactive group flex flex-col justify-between p-6">
          <div>
            <div className="grid h-10 w-10 place-items-center rounded-[10px] bg-primary/10 text-primary">
              <BarChart3 size={20} />
            </div>
            <h2 className="mt-4 text-lg font-bold text-secondary">Rekap Nilai Siswa</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Pantau skor Modul 1–5, detail riwayat pengerjaan, dan unduh laporan PDF formal.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:underline">
            Buka Rekap Nilai Siswa <ArrowRight size={15} />
          </span>
        </Link>
      </section>
    </div>
  )
}
