import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function Masuk() {
  const { user, login, daftar, loading, error: errorSesi, periksaSesi } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from

  function tujuanSetelahMasuk(akun: { role: string; wajibGantiPassword?: boolean }) {
    if (akun.wajibGantiPassword) return '/ganti-password'
    if (akun.role === 'admin') {
      return from?.startsWith('/admin') || from?.startsWith('/guru') ? from : '/admin'
    }
    if (akun.role === 'pengajar') {
      return from?.startsWith('/guru') ? from : '/guru'
    }
    return from && !from.startsWith('/admin') && !from.startsWith('/guru') && from !== '/masuk' ? from : '/'
  }
  const [mode, setMode] = useState<'masuk' | 'daftar'>('masuk')
  const [nama, setNama] = useState('')
  const [nis, setNis] = useState('')
  const [kelas, setKelas] = useState('')
  const [password, setPassword] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [pesan, setPesan] = useState('')
  const [error, setError] = useState('')

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (sibuk || loading) return
    setSibuk(true)
    setError('')
    setPesan('')
    try {
      if (mode === 'daftar') {
        setPesan(await daftar({ nama: nama.trim(), nis: nis.trim(), kelas: kelas.trim(), password }))
        setMode('masuk')
        setPassword('')
      } else {
        const akun = await login(nis.trim(), password)
        setPassword('')
        navigate(tujuanSetelahMasuk(akun), { replace: true })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Permintaan gagal. Silakan coba lagi.')
    } finally {
      setSibuk(false)
    }
  }

  if (loading) {
    return (
      <div role="status" className="ui-card mx-auto max-w-md p-6 text-center text-sm text-muted">
        Memeriksa sesi akun…
      </div>
    )
  }

  if (user) {
    const tujuan = user.wajibGantiPassword
      ? '/ganti-password'
      : user.role === 'admin'
        ? '/admin'
        : user.role === 'pengajar'
          ? '/guru'
          : '/'
    const labelTujuan = user.wajibGantiPassword
      ? 'Ganti password sementara'
      : user.role === 'admin'
        ? 'Buka Dashboard Admin'
        : user.role === 'pengajar'
          ? 'Buka Dashboard Guru'
          : 'Kembali ke Beranda'

    return (
      <section className="ui-card mx-auto max-w-md p-6 text-center sm:p-8">
        <h1 className="text-2xl font-bold text-secondary">Kamu sudah masuk</h1>
        <p className="mt-2 text-sm text-muted">
          {user.nama} · NIS {user.nis} · {user.kelas}
        </p>
        <Link to={tujuan} className="ui-btn-primary mt-5">
          {labelTujuan}
        </Link>
      </section>
    )
  }

  return (
    <section className="ui-card mx-auto max-w-md p-6 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-secondary">
        {mode === 'masuk' ? 'Masuk ke akun' : 'Daftar akun siswa'}
      </h1>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        {mode === 'masuk'
          ? 'Gunakan NIS atau email dan password akunmu.'
          : 'Isi data siswa. NIS digunakan sebagai identitas untuk masuk.'}
      </p>

      {errorSesi && (
        <div role="alert" className="mt-4 rounded-[10px] border border-danger/25 bg-red-50 p-3.5 text-sm text-danger">
          <p>{errorSesi}</p>
          <button type="button" onClick={() => void periksaSesi()} className="mt-2 text-xs font-bold underline">
            Coba hubungkan kembali
          </button>
        </div>
      )}
      {pesan && (
        <p role="status" className="mt-4 rounded-[10px] border border-success/25 bg-green-50 p-3.5 text-sm text-success">
          {pesan}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-[10px] border border-danger/25 bg-red-50 p-3.5 text-sm text-danger">
          {error}
        </p>
      )}

      <form onSubmit={(e) => void kirim(e)} className="mt-5 space-y-4">
        {mode === 'daftar' && (
          <div>
            <label htmlFor="nama" className="mb-1.5 block text-xs font-semibold text-secondary">
              Nama lengkap
            </label>
            <input
              id="nama"
              name="nama"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
              maxLength={100}
              autoComplete="name"
              disabled={sibuk}
              className="ui-input"
            />
          </div>
        )}

        <div>
          <label htmlFor="nis" className="mb-1.5 block text-xs font-semibold text-secondary">
            {mode === 'masuk' ? 'NIS atau Email' : 'NIS'}
          </label>
          <input
            id="nis"
            name="nis"
            value={nis}
            onChange={(e) => setNis(e.target.value)}
            required
            pattern={mode === 'daftar' ? '[0-9]{1,30}' : undefined}
            maxLength={mode === 'daftar' ? 30 : 120}
            inputMode={mode === 'daftar' ? 'numeric' : undefined}
            autoComplete="username"
            disabled={sibuk}
            className="ui-input"
          />
          {mode === 'daftar' && (
            <p className="mt-1 text-xs text-muted">Angka nol di depan tetap ditulis.</p>
          )}
        </div>

        {mode === 'daftar' && (
          <div>
            <label htmlFor="kelas" className="mb-1.5 block text-xs font-semibold text-secondary">
              Nama kelas
            </label>
            <input
              id="kelas"
              name="kelas"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              required
              maxLength={50}
              placeholder="Contoh: XI PPLG 1"
              disabled={sibuk}
              className="ui-input"
            />
          </div>
        )}

        <div>
          <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-secondary">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={mode === 'daftar' ? 8 : undefined}
            maxLength={64}
            autoComplete={mode === 'daftar' ? 'new-password' : 'current-password'}
            disabled={sibuk}
            className="ui-input"
          />
          {mode === 'daftar' && (
            <p className="mt-1 text-xs text-muted">
              Gunakan minimal 8 karakter. Password tidak perlu diberitahukan kepada orang lain.
            </p>
          )}
        </div>

        <button type="submit" disabled={sibuk || !!errorSesi} className="ui-btn-primary w-full">
          {sibuk ? 'Memproses…' : mode === 'masuk' ? 'Masuk' : 'Daftar'}
        </button>
      </form>

      <button
        type="button"
        disabled={sibuk}
        onClick={() => {
          setMode(mode === 'masuk' ? 'daftar' : 'masuk')
          setPassword('')
          setError('')
          setPesan('')
        }}
        className="mt-5 min-h-10 w-full text-sm font-semibold text-primary hover:underline"
      >
        {mode === 'masuk' ? 'Belum punya akun? Daftar di sini' : 'Sudah punya akun? Masuk di sini'}
      </button>
    </section>
  )
}
