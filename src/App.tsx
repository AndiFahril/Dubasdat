import { Routes, Route, Link, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import ErrorBoundary from './components/ErrorBoundary'
import Beranda from './pages/Beranda'
import Masuk from './pages/Masuk'
import DaftarModul from './pages/DaftarModul'
import ModulHub from './pages/ModulHub'
import Materi from './pages/Materi'
import Simulasi from './pages/Simulasi'
import Kuis from './pages/Kuis'
import RekapHasilPage from './RekapHasilPage'
import Challenge from './pages/Challenge'
import Admin from './pages/Admin'
import GantiPassword from './pages/GantiPassword'

function HalamanTidakDitemukan() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <h1 className="text-2xl font-bold text-secondary">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-slate-500">Alamat halaman tidak tersedia atau telah dipindahkan.</p>
      <Link to="/" className="mt-5 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
        Kembali ke Beranda
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Beranda />} />
          <Route path="/masuk" element={<Masuk />} />
          <Route path="/admin" element={<Admin defaultTab="dashboard" />} />
          <Route path="/admin/users" element={<Admin defaultTab="users" />} />
          <Route path="/admin/materi" element={<Admin defaultTab="materi" />} />
          <Route path="/admin/rekap-nilai" element={<Admin defaultTab="rekap" />} />
          <Route path="/guru" element={<Admin defaultTab="dashboard" />} />
          <Route path="/guru/materi" element={<Admin defaultTab="materi" />} />
          <Route path="/guru/rekap-nilai" element={<Admin defaultTab="rekap" />} />
          <Route path="/ganti-password" element={<GantiPassword />} />

          <Route path="/modul" element={<DaftarModul />} />
          <Route path="/modul/:id" element={<ModulHub />} />
          <Route path="/modul/:id/materi" element={<Materi />} />

          <Route path="/simulasi" element={<Simulasi />} />
          <Route path="/simulasi/:id" element={<Simulasi />} />

          <Route path="/kuis" element={<Kuis />} />
          <Route path="/kuis/:id" element={<Kuis />} />
          <Route path="/challenge" element={<Navigate to="/modul" replace />} />
          <Route path="/challenge/:id" element={<Challenge />} />

          <Route path="/rekap" element={<RekapHasilPage />} />
          <Route path="*" element={<HalamanTidakDitemukan />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  )
}
