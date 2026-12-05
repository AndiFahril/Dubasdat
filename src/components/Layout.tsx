import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Breadcrumb from './Breadcrumb'
import Footer from './Footer'
import { useAuth } from '../context/useAuth'
import { useDataBelajar } from '../lib/useDataBelajar'
import { segarkanDataBelajar } from '../lib/dataBelajar'

function judulHalaman(pathname: string): string {
  if (pathname === '/') return 'duBasDat — Belajar Basis Data Interaktif'
  if (pathname === '/masuk') return 'Masuk & Daftar — duBasDat'
  if (pathname === '/admin') return 'Dashboard Admin — duBasDat'
  if (pathname === '/admin/users') return 'Manajemen User — duBasDat'
  if (pathname === '/admin/materi') return 'Kelola Materi — duBasDat'
  if (pathname === '/admin/rekap-nilai') return 'Rekap Nilai Siswa — duBasDat'
  if (pathname === '/guru') return 'Dashboard Guru — duBasDat'
  if (pathname === '/guru/materi') return 'Kelola Materi — duBasDat'
  if (pathname === '/guru/rekap-nilai') return 'Rekap Nilai Siswa — duBasDat'
  if (pathname.startsWith('/modul')) return 'Modul Pembelajaran — duBasDat'
  if (pathname.startsWith('/simulasi')) return 'Simulasi Lab — duBasDat'
  if (pathname.startsWith('/kuis')) return 'Tantangan Studi Kasus — duBasDat'
  if (pathname.startsWith('/challenge')) return 'Kuis Modul — duBasDat'
  if (pathname === '/rekap') return 'Rekap Hasil Belajar — duBasDat'
  if (pathname === '/ganti-password') return 'Ganti Password — duBasDat'
  return 'duBasDat — Belajar Basis Data'
}

export default function Layout() {
  const { user, loading } = useAuth()
  const lokasi = useLocation()
  const data = useDataBelajar()

  useEffect(() => {
    document.title = judulHalaman(lokasi.pathname)
  }, [lokasi.pathname])

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <Navbar />
      <Breadcrumb />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {user && data.pending > 0 && (
          <p role="status" className="mb-4 rounded-[10px] border border-primary/20 bg-primary/5 px-4 py-2.5 text-sm font-medium text-primary">
            Menyimpan perubahan ke akun…
          </p>
        )}
        {user && data.error && (
          <div role="alert" className="mb-4 rounded-[12px] border border-danger/25 bg-red-50 p-4 text-sm text-danger">
            <p className="font-semibold">{data.error}</p>
            <p className="mt-1 text-xs leading-5">
              Untuk hasil yang gagal disimpan, gunakan tombol coba simpan lagi pada latihan. Untuk progres materi/simulasi, ulangi tombol selesai setelah koneksi pulih.
            </p>
            <button type="button" onClick={() => void segarkanDataBelajar()} className="mt-2 text-xs font-bold underline">
              Muat ulang data akun
            </button>
          </div>
        )}
        {loading ? (
          <div role="status" className="ui-card mx-auto max-w-md p-8 text-center text-sm text-muted">
            Memuat sesi dan data belajar…
          </div>
        ) : user?.wajibGantiPassword && lokasi.pathname !== '/ganti-password' ? (
          <Navigate to="/ganti-password" replace />
        ) : (
          <Outlet key={user?.id ?? 'tamu'} />
        )}
      </main>
      <Footer />
    </div>
  )
}
