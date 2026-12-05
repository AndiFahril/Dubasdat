import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import AkunMenu from './AkunMenu'
import fullLogo from '../assets/branding/full-logo.webp'
import { useAuth } from '../context/useAuth'

const menuSiswa = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/modul', label: 'Modul', end: false },
  { to: '/simulasi', label: 'Simulasi Lab', end: false },
  { to: '/kuis', label: 'Tantangan', end: false },
  { to: '/rekap', label: 'Rekap Hasil', end: false },
]

const menuAdmin = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/users', label: 'Manajemen User', end: false },
  { to: '/admin/materi', label: 'Kelola Materi', end: false },
  { to: '/admin/rekap-nilai', label: 'Rekap Nilai Siswa', end: false },
]

const menuGuru = [
  { to: '/guru', label: 'Dashboard', end: true },
  { to: '/guru/materi', label: 'Kelola Materi', end: false },
  { to: '/guru/rekap-nilai', label: 'Rekap Nilai Siswa', end: false },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()

  const menu = user?.role === 'admin' ? menuAdmin : user?.role === 'pengajar' ? menuGuru : menuSiswa
  const homeTo = user?.role === 'admin' ? '/admin' : user?.role === 'pengajar' ? '/guru' : '/'

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-10 items-center whitespace-nowrap rounded-[10px] px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
      isActive
        ? 'bg-primary/10 font-semibold text-primary'
        : 'text-slate-600 hover:bg-slate-100/80 hover:text-secondary'
    }`

  return (
    <header className="sticky top-0 z-20 border-b border-slate-900/10 bg-white/95 shadow-[0_1px_3px_rgba(15,23,42,0.04)] backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
        <Link
          to={homeTo}
          onClick={() => setOpen(false)}
          aria-label="duBasDat — kembali ke halaman utama"
          className="relative block h-11 w-36 shrink-0 overflow-hidden rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:h-12 sm:w-44 xl:h-13 xl:w-48"
        >
          <img
            src={fullLogo}
            width={1536}
            height={1024}
            alt="duBasDat — Belajar Basis Data"
            decoding="async"
            className="absolute top-1/2 left-0 block h-auto w-full -translate-y-[48%]"
          />
        </Link>

        <nav aria-label="Navigasi utama" className="hidden shrink-0 items-center gap-1 lg:flex">
          {menu.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} className={linkClass}>
              {m.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex min-w-0 items-center justify-end gap-2">
          <AkunMenu />
          <button
            type="button"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
            aria-controls="navigasi-mobile"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="navigasi-mobile"
          aria-label="Navigasi seluler"
          className="flex flex-col gap-1 border-t border-slate-900/10 bg-white px-4 py-3 lg:hidden"
        >
          {menu.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} className={linkClass} onClick={() => setOpen(false)}>
              {m.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
