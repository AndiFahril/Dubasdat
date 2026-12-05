import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function GantiPassword() {
  const { user, loading, gantiPassword } = useAuth()
  const navigate = useNavigate()
  const [lama, setLama] = useState('')
  const [baru, setBaru] = useState('')
  const [ulang, setUlang] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [error, setError] = useState('')

  if (loading) {
    return (
      <div role="status" className="ui-card mx-auto max-w-md p-6 text-center text-sm text-muted">
        Memeriksa sesi…
      </div>
    )
  }

  if (!user) {
    return (
      <section className="ui-card mx-auto max-w-md p-6 text-center">
        <h1 className="text-xl font-bold text-secondary">Masuk untuk mengganti password</h1>
        <Link to="/masuk" className="ui-btn-primary mt-4">
          Masuk ke akun
        </Link>
      </section>
    )
  }

  const tujuanKembali = user.role === 'admin' ? '/admin' : user.role === 'pengajar' ? '/guru' : '/'

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (sibuk) return
    if (baru !== ulang) {
      setError('Ulangi password baru dengan nilai yang sama.')
      return
    }
    setSibuk(true)
    setError('')
    try {
      const akun = await gantiPassword(lama, baru)
      setLama('')
      setBaru('')
      setUlang('')
      navigate(akun.role === 'admin' ? '/admin' : akun.role === 'pengajar' ? '/guru' : '/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password belum berhasil diganti.')
    } finally {
      setSibuk(false)
    }
  }

  return (
    <section className="ui-card mx-auto max-w-md p-6 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-secondary">Ganti Password</h1>
      <p className="mt-1.5 text-sm text-muted">
        {user.nama} · NIS {user.nis}
      </p>

      {user.wajibGantiPassword && (
        <p role="status" className="mt-4 rounded-[10px] border border-primary/20 bg-primary/5 p-3.5 text-sm leading-relaxed text-primary">
          Kamu masuk dengan password sementara. Buat password baru milikmu sebelum melanjutkan.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-[10px] border border-danger/25 bg-red-50 p-3.5 text-sm text-danger">
          {error}
        </p>
      )}

      <form onSubmit={(e) => void kirim(e)} className="mt-5 space-y-4">
        <div>
          <label htmlFor="password-lama" className="mb-1.5 block text-xs font-semibold text-secondary">
            Password saat ini / sementara
          </label>
          <input
            id="password-lama"
            type="password"
            required
            maxLength={64}
            autoComplete="current-password"
            value={lama}
            onChange={(e) => setLama(e.target.value)}
            disabled={sibuk}
            className="ui-input"
          />
        </div>
        <div>
          <label htmlFor="password-baru" className="mb-1.5 block text-xs font-semibold text-secondary">
            Password baru
          </label>
          <input
            id="password-baru"
            type="password"
            required
            minLength={8}
            maxLength={64}
            autoComplete="new-password"
            value={baru}
            onChange={(e) => setBaru(e.target.value)}
            disabled={sibuk}
            className="ui-input"
          />
          <p className="mt-1 text-xs text-muted">Minimal 8 karakter dan berbeda dari password lama.</p>
        </div>
        <div>
          <label htmlFor="ulang-password" className="mb-1.5 block text-xs font-semibold text-secondary">
            Ulangi password baru
          </label>
          <input
            id="ulang-password"
            type="password"
            required
            minLength={8}
            maxLength={64}
            autoComplete="new-password"
            value={ulang}
            onChange={(e) => setUlang(e.target.value)}
            disabled={sibuk}
            className="ui-input"
          />
        </div>
        <button type="submit" disabled={sibuk} className="ui-btn-primary w-full">
          {sibuk ? 'Menyimpan…' : 'Simpan Password Baru'}
        </button>
      </form>

      {!user.wajibGantiPassword && (
        <Link to={tujuanKembali} className="mt-4 block text-center text-sm font-semibold text-primary hover:underline">
          Kembali
        </Link>
      )}
    </section>
  )
}
