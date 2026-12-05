import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, KeyRound, LogOut } from 'lucide-react'
import { useAuth } from '../context/useAuth'

const labelRole: Record<string, string> = {
  admin: 'Admin',
  pengajar: 'Guru',
  siswa: 'Siswa',
}

export default function AkunMenu() {
  const { user, logout, loading } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [sibuk, setSibuk] = useState(false)
  const [error, setError] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const tutup = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', tutup)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', tutup)
      document.removeEventListener('keydown', esc)
    }
  }, [])

  if (loading) {
    return (
      <span role="status" className="text-xs font-medium text-muted">
        Memuat sesi…
      </span>
    )
  }

  if (!user) {
    return (
      <Link to="/masuk" className="ui-btn-primary">
        Masuk
      </Link>
    )
  }

  const roleTeks = labelRole[user.role] ?? user.role
  const namaSamaDenganRole = user.nama.trim().toLowerCase() === roleTeks.toLowerCase()
  const subLabel =
    user.role === 'siswa'
      ? user.kelas
      : namaSamaDenganRole
        ? ''
        : roleTeks

  const inisial = user.nama.trim().charAt(0).toUpperCase() || 'U'

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Menu akun"
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex min-h-10 items-center gap-2.5 rounded-[10px] border border-slate-900/10 bg-white px-2.5 py-1.5 text-left transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-primary"
      >
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-primary/10 text-xs font-bold text-primary">
          {inisial}
        </span>
        <span className="hidden min-w-0 sm:block">
          <span className="block max-w-36 truncate text-sm font-semibold leading-tight text-secondary">
            {user.nama}
          </span>
          {subLabel && (
            <span className="block max-w-36 truncate text-[11px] leading-tight text-muted">
              {subLabel}
            </span>
          )}
        </span>
        <ChevronDown
          size={15}
          className={`hidden text-muted transition-transform duration-150 sm:block ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="ui-overlay absolute right-0 top-12 z-30 w-56 p-1.5"
        >
          <div className="border-b border-slate-100 px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-secondary">{user.nama}</p>
            {subLabel && <p className="mt-0.5 truncate text-xs text-muted">{subLabel}</p>}
          </div>

          <div className="mt-1 space-y-0.5">
            <Link
              role="menuitem"
              to="/ganti-password"
              onClick={() => setOpen(false)}
              className="flex min-h-10 items-center gap-2.5 rounded-[8px] px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-secondary focus-visible:outline-2 focus-visible:outline-primary"
            >
              <KeyRound size={16} className="text-muted" />
              Ganti Password
            </Link>
            <button
              role="menuitem"
              type="button"
              disabled={sibuk}
              onClick={async () => {
                setSibuk(true)
                setError('')
                try {
                  await logout()
                  setOpen(false)
                  navigate('/', { replace: true })
                } catch (e) {
                  setError(e instanceof Error ? e.message : 'Logout gagal. Coba lagi.')
                } finally {
                  setSibuk(false)
                }
              }}
              className="flex min-h-10 w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <LogOut size={16} />
              {sibuk ? 'Keluar…' : 'Keluar'}
            </button>
          </div>
          {error && (
            <p role="alert" className="px-3 py-2 text-xs text-danger">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
