import { Link, useLocation } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { daftarModul } from '../data/modul'
import { detailModul } from '../data/materi'

const labels: Record<string, string> = {
  modul: 'Daftar Modul',
  materi: 'Materi',
  simulasi: 'Simulasi Lab',
  kuis: 'Tantangan',
  rekap: 'Rekap Hasil',
  masuk: 'Masuk',
  admin: 'Admin',
  guru: 'Guru',
  users: 'Manajemen User',
  'rekap-nilai': 'Rekap Nilai Siswa',
  'ganti-password': 'Ganti Password',
}

function labelUntuk(bagian: string) {
  const m = daftarModul.find((x) => x.id === bagian)
  if (m) return detailModul[bagian]?.judul ?? m.judul
  return labels[bagian] ?? bagian
}

type Crumb = { label: string; to?: string }

export default function Breadcrumb() {
  const { pathname } = useLocation()
  const parts = pathname.split('/').filter(Boolean)

  // Jangan tampilkan breadcrumb di halaman utama (/), maupun di root dashboard (/admin, /guru)
  if (parts.length === 0) return null
  if ((parts[0] === 'admin' || parts[0] === 'guru') && parts.length === 1) return null

  let rootTo = '/'
  let rootLabel = 'Beranda'
  let crumbs: Crumb[]

  if (parts[0] === 'admin' || parts[0] === 'guru') {
    rootTo = `/${parts[0]}`
    rootLabel = parts[0] === 'admin' ? 'Admin' : 'Guru'
    const sub = parts[1]
    const subLabel = sub === 'materi' ? 'Kelola Materi' : labelUntuk(sub)
    crumbs = [{ label: subLabel }]
  } else if (parts[0] === 'challenge' && parts[1]) {
    const modulId = parts[1]
    crumbs = [
      { label: 'Daftar Modul', to: '/modul' },
      { label: labelUntuk(modulId), to: `/modul/${modulId}` },
      { label: 'Kuis Modul' },
    ]
  } else {
    crumbs = parts.map((p, i) => ({
      label: labelUntuk(p),
      to: i === parts.length - 1 ? undefined : '/' + parts.slice(0, i + 1).join('/'),
    }))
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted">
        <Link to={rootTo} className="transition-colors hover:text-primary">
          {rootLabel}
        </Link>
        {crumbs.map((c, idx) => (
          <span key={`${c.label}-${idx}`} className="flex items-center gap-1.5">
            <ChevronRight size={13} className="text-slate-400" />
            {c.to ? (
              <Link to={c.to} className="transition-colors hover:text-primary">
                {c.label}
              </Link>
            ) : (
              <span className="font-semibold text-secondary">{c.label}</span>
            )}
          </span>
        ))}
      </nav>
    </div>
  )
}
