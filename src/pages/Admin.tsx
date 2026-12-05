import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { CheckCircle2, KeyRound, Plus, Trash2, UserCheck, UserX, XCircle } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import type { UserRole } from '../context/auth'
import Modal from '../components/Modal'
import AdminRekapNilai from '../components/AdminRekapNilai'
import AdminKelolaMateri from '../components/AdminKelolaMateri'
import AdminDashboardRingkasan from '../components/AdminDashboardRingkasan'
import {
  daftarSiswaAdmin,
  hapusUserAdmin,
  resetPasswordSiswa,
  tambahUserAdmin,
  toggleAktifAdmin,
  ubahRoleAdmin,
  type DaftarSiswa,
  type SiswaAdmin,
} from '../lib/adminApi'

type TabPanel = 'dashboard' | 'users' | 'materi' | 'rekap'

export default function Admin({ defaultTab = 'dashboard' }: { defaultTab?: TabPanel }) {
  const { user, loading } = useAuth()
  const lokasi = useLocation()
  const isAdmin = user?.role === 'admin' && !user.wajibGantiPassword
  const isPengajar = user?.role === 'pengajar' && !user.wajibGantiPassword
  const bolehLihatRekap = isAdmin || isPengajar

  const tab: TabPanel = isPengajar && defaultTab === 'users' ? 'dashboard' : defaultTab
  const [notifikasi, setNotifikasi] = useState<{ tipe: 'sukses' | 'gagal'; pesan: string } | null>(null)

  // State Manajemen User
  const [pencarian, setPencarian] = useState('')
  const [filter, setFilter] = useState('')
  const [roleFilter, setRoleFilter] = useState('semua')
  const [statusFilter, setStatusFilter] = useState('semua')
  const [page, setPage] = useState(1)
  const [versi, setVersi] = useState(0)
  const [daftar, setDaftar] = useState<DaftarSiswa | null>(null)
  const [loadedKey, setLoadedKey] = useState('')
  const [error, setError] = useState('')

  // Modal Tambah User
  const [bukaTambah, setBukaTambah] = useState(false)
  const [formNama, setFormNama] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formNis, setFormNis] = useState('')
  const [formKelas, setFormKelas] = useState('')
  const [formRole, setFormRole] = useState<UserRole>('siswa')
  const [formPass, setFormPass] = useState('')
  const [sibukTambah, setSibukTambah] = useState(false)
  const [errorTambah, setErrorTambah] = useState('')

  // Modal Reset Password
  const [targetReset, setTargetReset] = useState<SiswaAdmin | null>(null)
  const [passwordAdminReset, setPasswordAdminReset] = useState('')
  const [konfirmasiReset, setKonfirmasiReset] = useState(false)
  const [sibukReset, setSibukReset] = useState(false)
  const [errorReset, setErrorReset] = useState('')
  const [sementara, setSementara] = useState('')

  // Modal Hapus User (2-langkah)
  const [targetHapus, setTargetHapus] = useState<SiswaAdmin | null>(null)
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false)
  const [passwordAdminHapus, setPasswordAdminHapus] = useState('')
  const [sibukHapus, setSibukHapus] = useState(false)
  const [errorHapus, setErrorHapus] = useState('')

  const uid = user?.id
  const userQueryKey = JSON.stringify({ uid, filter, roleFilter, statusFilter, page, versi })
  const memuat = loadedKey !== userQueryKey

  useEffect(() => {
    if (!uid || !isAdmin || tab !== 'users') return
    let aktif = true
    void daftarSiswaAdmin(uid, { cari: filter, role: roleFilter, status: statusFilter, page })
      .then((data) => {
        if (aktif) {
          setDaftar(data)
          setError('')
        }
      })
      .catch((e: unknown) => {
        if (aktif) {
          setDaftar(null)
          setError(e instanceof Error ? e.message : 'Gagal memuat daftar pengguna.')
        }
      })
      .finally(() => {
        if (aktif) setLoadedKey(userQueryKey)
      })
    return () => {
      aktif = false
    }
  }, [uid, isAdmin, tab, filter, roleFilter, statusFilter, page, versi, userQueryKey])

  function beriNotif(tipe: 'sukses' | 'gagal', pesan: string) {
    setNotifikasi({ tipe, pesan })
  }

  async function submitTambah(e: FormEvent) {
    e.preventDefault()
    if (!uid || sibukTambah) return
    if (formPass.length < 8) {
      setErrorTambah('Password minimal 8 karakter.')
      return
    }
    setSibukTambah(true)
    setErrorTambah('')
    try {
      const res = await tambahUserAdmin(uid, {
        nama: formNama.trim(),
        email: formEmail.trim(),
        nis: formNis.trim() || undefined,
        kelas: formKelas.trim() || undefined,
        password: formPass,
        role: formRole,
      })
      setBukaTambah(false)
      setFormNama('')
      setFormEmail('')
      setFormNis('')
      setFormKelas('')
      setFormPass('')
      setFormRole('siswa')
      beriNotif('sukses', res.pesan)
      setVersi((v) => v + 1)
    } catch (err) {
      setErrorTambah(err instanceof Error ? err.message : 'Gagal menambahkan pengguna.')
    } finally {
      setSibukTambah(false)
    }
  }

  async function gantiRole(target: SiswaAdmin, roleBaru: UserRole) {
    if (!uid || target.id === uid || target.role === roleBaru) return
    try {
      const res = await ubahRoleAdmin(uid, target.id, roleBaru)
      beriNotif('sukses', res.pesan)
      setVersi((v) => v + 1)
    } catch (err) {
      beriNotif('gagal', err instanceof Error ? err.message : 'Gagal mengubah role.')
    }
  }

  async function toggleStatus(target: SiswaAdmin) {
    if (!uid || target.id === uid) return
    try {
      const res = await toggleAktifAdmin(uid, target.id, !target.isActive)
      beriNotif('sukses', res.pesan)
      setVersi((v) => v + 1)
    } catch (err) {
      beriNotif('gagal', err instanceof Error ? err.message : 'Gagal mengubah status akun.')
    }
  }

  async function submitReset(e: FormEvent) {
    e.preventDefault()
    if (!uid || !targetReset || !konfirmasiReset || sibukReset) return
    setSibukReset(true)
    setErrorReset('')
    try {
      const hasil = await resetPasswordSiswa(uid, targetReset.id, passwordAdminReset)
      setSementara(hasil.passwordSementara)
      setPasswordAdminReset('')
      beriNotif('sukses', `Password sementara untuk ${targetReset.nama} telah dibuat.`)
      setVersi((v) => v + 1)
    } catch (err) {
      setErrorReset(err instanceof Error ? err.message : 'Reset gagal.')
    } finally {
      setSibukReset(false)
    }
  }

  async function submitHapus(e: FormEvent) {
    e.preventDefault()
    if (!uid || !targetHapus || !konfirmasiHapus || sibukHapus) return
    setSibukHapus(true)
    setErrorHapus('')
    try {
      const res = await hapusUserAdmin(uid, targetHapus.id, passwordAdminHapus)
      setTargetHapus(null)
      setKonfirmasiHapus(false)
      setPasswordAdminHapus('')
      beriNotif('sukses', res.pesan)
      setVersi((v) => v + 1)
    } catch (err) {
      setErrorHapus(err instanceof Error ? err.message : 'Gagal menghapus akun.')
    } finally {
      setSibukHapus(false)
    }
  }

  if (loading) return <p className="p-6 text-center text-sm text-slate-500">Memeriksa sesi...</p>
  if (!user) {
    return <Navigate to="/masuk" state={{ from: lokasi.pathname }} replace />
  }
  if (!bolehLihatRekap) {
    return (
      <div className="mx-auto max-w-xl p-6">
        <h1 className="text-2xl font-bold">Akses terbatas</h1>
        <p className="my-4">Akun ini tidak memiliki akses ke panel admin/pengajar.</p>
        <Link className="text-primary underline" to="/">
          Kembali ke beranda
        </Link>
      </div>
    )
  }

  const jumlahHalaman = Math.max(1, Math.ceil((daftar?.total ?? 0) / (daftar?.perPage ?? 20)))

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-secondary sm:text-3xl">
            {tab === 'dashboard'
              ? isAdmin
                ? 'Dashboard Admin'
                : 'Dashboard Guru'
              : tab === 'users'
                ? 'Manajemen User'
                : tab === 'materi'
                  ? 'Kelola Materi'
                  : 'Rekap Nilai Siswa'}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {tab === 'dashboard'
              ? `Selamat datang, ${user.nama}. Pantau statistik dan akses cepat panel.`
              : tab === 'users'
                ? 'Kelola akun siswa, guru, dan admin beserta hak aksesnya.'
                : tab === 'materi'
                  ? 'Perbarui konten materi modul atau kembalikan ke versi asli.'
                  : 'Pantau skor Modul 1–5, detail riwayat, dan unduh laporan nilai.'}
          </p>
        </div>

        {tab === 'users' && isAdmin && (
          <button
            type="button"
            onClick={() => {
              setErrorTambah('')
              setBukaTambah(true)
            }}
            className="ui-btn-primary shrink-0 self-start sm:self-auto"
          >
            <Plus size={16} /> Tambah User
          </button>
        )}
      </header>

      {notifikasi && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-[12px] border px-4 py-3 text-sm ${
            notifikasi.tipe === 'sukses'
              ? 'border-success/25 bg-green-50 text-green-900'
              : 'border-danger/25 bg-red-50 text-danger'
          }`}
        >
          <span className="flex items-center gap-2 font-medium">
            {notifikasi.tipe === 'sukses' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            {notifikasi.pesan}
          </span>
          <button type="button" onClick={() => setNotifikasi(null)} className="text-xs font-semibold underline">
            Tutup
          </button>
        </div>
      )}

      {tab === 'dashboard' && uid ? (
        <AdminDashboardRingkasan uid={uid} />
      ) : tab === 'materi' && uid ? (
        <AdminKelolaMateri uid={uid} />
      ) : tab === 'rekap' && uid ? (
        <AdminRekapNilai uid={uid} />
      ) : (
        <>
          <form
            className="ui-card grid gap-3 p-4 md:grid-cols-12 md:items-end"
            onSubmit={(e) => {
              e.preventDefault()
              setPage(1)
              setFilter(pencarian.trim())
            }}
          >
            <div className="md:col-span-5">
              <label htmlFor="cari-user" className="mb-1.5 block text-xs font-semibold text-muted">
                Pencarian
              </label>
              <input
                id="cari-user"
                type="search"
                maxLength={100}
                value={pencarian}
                onChange={(e) => setPencarian(e.target.value)}
                placeholder="Cari nama, NIS, email, atau kelas…"
                className="ui-input"
              />
            </div>
            <div className="md:col-span-3">
              <label htmlFor="filter-role" className="mb-1.5 block text-xs font-semibold text-muted">
                Role
              </label>
              <select
                id="filter-role"
                value={roleFilter}
                onChange={(e) => {
                  setPage(1)
                  setRoleFilter(e.target.value)
                }}
                className="ui-input"
              >
                <option value="semua">Semua Role</option>
                <option value="siswa">Siswa</option>
                <option value="pengajar">Guru</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="filter-status" className="mb-1.5 block text-xs font-semibold text-muted">
                Status
              </label>
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) => {
                  setPage(1)
                  setStatusFilter(e.target.value)
                }}
                className="ui-input"
              >
                <option value="semua">Semua Status</option>
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="ui-btn-primary w-full">
                Terapkan
              </button>
            </div>
          </form>

          <div aria-live="polite" className="space-y-3">
            {memuat ? (
              <div className="ui-card p-8 text-center text-sm text-muted">Memuat daftar pengguna…</div>
            ) : error ? (
              <p role="alert" className="rounded-[12px] border border-danger/25 bg-red-50 p-4 text-sm text-danger">
                {error}
              </p>
            ) : (
              <>
                <p className="text-xs font-medium text-muted tabular-nums">{daftar?.total ?? 0} pengguna ditemukan</p>
                <div className="ui-table-wrap">
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 text-xs font-semibold uppercase tracking-wider text-muted backdrop-blur-sm">
                      <tr>
                        <th className="px-4 py-3.5">Nama & Identitas</th>
                        <th className="px-4 py-3.5">Kelas</th>
                        <th className="px-4 py-3.5">Role</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5 text-right">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {daftar?.siswa.map((u) => {
                        const diriSendiri = u.id === uid
                        return (
                          <tr key={u.id} className={`transition-colors hover:bg-slate-50/80 ${!u.isActive ? 'bg-slate-50/70 opacity-75' : ''}`}>
                            <td className="px-4 py-3.5">
                              <div className="font-semibold text-secondary">
                                {u.nama}
                                {diriSendiri && (
                                  <span className="ml-2 rounded-[6px] bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold text-primary">
                                    Anda
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-xs text-muted tabular-nums">
                                NIS {u.nis}
                                {u.email ? ` · ${u.email}` : ''}
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-slate-700">{u.kelas}</td>
                            <td className="px-4 py-3.5">
                              <select
                                aria-label={`Role ${u.nama}`}
                                disabled={diriSendiri}
                                value={u.role}
                                onChange={(e) => void gantiRole(u, e.target.value as UserRole)}
                                className="h-9 rounded-[6px] border border-slate-900/15 bg-white px-2.5 text-xs font-semibold text-secondary focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100"
                              >
                                <option value="siswa">Siswa</option>
                                <option value="pengajar">Guru</option>
                                <option value="admin">Admin</option>
                              </select>
                            </td>
                            <td className="px-4 py-3.5">
                              {!u.isActive ? (
                                <span className="inline-flex rounded-[6px] bg-red-50 px-2 py-0.5 text-xs font-semibold text-danger">
                                  Nonaktif
                                </span>
                              ) : u.wajibGantiPassword ? (
                                <span className="inline-flex rounded-[6px] bg-amber-50 px-2 py-0.5 text-xs font-semibold text-warning">
                                  Wajib ganti password
                                </span>
                              ) : (
                                <span className="inline-flex rounded-[6px] bg-green-50 px-2 py-0.5 text-xs font-semibold text-success">
                                  Aktif
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="flex flex-wrap justify-end gap-1.5">
                                {u.role !== 'admin' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setTargetReset(u)
                                      setPasswordAdminReset('')
                                      setKonfirmasiReset(false)
                                      setSementara('')
                                      setErrorReset('')
                                    }}
                                    className="inline-flex min-h-9 items-center gap-1 rounded-[8px] border border-slate-900/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-slate-50"
                                  >
                                    <KeyRound size={14} /> Reset
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={diriSendiri}
                                  onClick={() => void toggleStatus(u)}
                                  className="inline-flex min-h-9 items-center gap-1 rounded-[8px] border border-slate-900/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {u.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                                  {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                </button>
                                <button
                                  type="button"
                                  disabled={diriSendiri}
                                  onClick={() => {
                                    setTargetHapus(u)
                                    setKonfirmasiHapus(false)
                                    setPasswordAdminHapus('')
                                    setErrorHapus('')
                                  }}
                                  className="inline-flex min-h-9 items-center gap-1 rounded-[8px] border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Trash2 size={14} /> Hapus
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                  {!daftar?.siswa.length && (
                    <div className="p-8 text-center text-sm text-muted">
                      Belum ada pengguna yang sesuai dengan filter pencarian.
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-1 text-sm">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="ui-btn-secondary"
                  >
                    Sebelumnya
                  </button>
                  <span className="text-xs font-medium text-muted tabular-nums">
                    Halaman {page} / {jumlahHalaman}
                  </span>
                  <button
                    type="button"
                    disabled={page >= jumlahHalaman}
                    onClick={() => setPage((p) => p + 1)}
                    className="ui-btn-secondary"
                  >
                    Berikutnya
                  </button>
                </div>
              </>
            )}
          </div>
        </>
      )}

      {/* Modal Tambah User Baru */}
      <Modal buka={bukaTambah} tutup={() => !sibukTambah && setBukaTambah(false)} lebar="max-w-lg">
        <h2 className="pr-8 text-xl font-bold text-secondary">Tambah User Baru</h2>
        <form className="mt-4 space-y-3.5" onSubmit={(e) => void submitTambah(e)}>
          <div>
            <label htmlFor="tambah-nama" className="mb-1 block text-xs font-semibold">
              Nama Lengkap *
            </label>
            <input
              id="tambah-nama"
              required
              minLength={2}
              maxLength={100}
              value={formNama}
              onChange={(e) => setFormNama(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
              disabled={sibukTambah}
            />
          </div>
          <div>
            <label htmlFor="tambah-email" className="mb-1 block text-xs font-semibold">
              Email (untuk login & identitas unik) *
            </label>
            <input
              id="tambah-email"
              type="email"
              required
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
              disabled={sibukTambah}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="tambah-nis" className="mb-1 block text-xs font-semibold">
                NIS / Username Angka (opsional)
              </label>
              <input
                id="tambah-nis"
                pattern="[0-9]{1,30}"
                value={formNis}
                onChange={(e) => setFormNis(e.target.value)}
                placeholder="Otomatis jika kosong"
                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                disabled={sibukTambah}
              />
            </div>
            <div>
              <label htmlFor="tambah-role" className="mb-1 block text-xs font-semibold">
                Role *
              </label>
              <select
                id="tambah-role"
                value={formRole}
                onChange={(e) => setFormRole(e.target.value as UserRole)}
                className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm"
                disabled={sibukTambah}
              >
                <option value="siswa">Siswa</option>
                <option value="pengajar">Pengajar</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="tambah-kelas" className="mb-1 block text-xs font-semibold">
                Kelas / Bagian
              </label>
              <input
                id="tambah-kelas"
                maxLength={60}
                value={formKelas}
                onChange={(e) => setFormKelas(e.target.value)}
                placeholder={formRole === 'siswa' ? 'Contoh: XI PPLG 1' : 'Contoh: Guru Basis Data'}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                disabled={sibukTambah}
              />
            </div>
            <div>
              <label htmlFor="tambah-pass" className="mb-1 block text-xs font-semibold">
                Password Awal (min. 8 karakter) *
              </label>
              <input
                id="tambah-pass"
                type="password"
                required
                minLength={8}
                maxLength={72}
                value={formPass}
                onChange={(e) => setFormPass(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                disabled={sibukTambah}
              />
            </div>
          </div>
          {errorTambah && (
            <p role="alert" className="text-sm text-danger">
              {errorTambah}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={sibukTambah}
              onClick={() => setBukaTambah(false)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={sibukTambah}
              className="rounded-xl bg-success px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
            >
              {sibukTambah ? 'Menyimpan…' : 'Simpan User'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Reset Password */}
      <Modal buka={!!targetReset} tutup={() => !sibukReset && setTargetReset(null)}>
        <h2 className="pr-8 text-xl font-bold text-secondary">
          {sementara ? 'Password sementara dibuat' : 'Reset password pengguna'}
        </h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          {targetReset?.nama} · NIS {targetReset?.nis} · {targetReset?.kelas}
        </p>
        {sementara ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm leading-6">
              Salin password berikut dan sampaikan secara pribadi kepada pengguna.
            </p>
            <label className="block text-sm font-semibold" htmlFor="password-sementara">
              Password sementara
            </label>
            <input
              id="password-sementara"
              readOnly
              value={sementara}
              onFocus={(e) => e.target.select()}
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-xl border bg-slate-50 p-3 font-mono text-base"
            />
            <button
              type="button"
              onClick={() => setTargetReset(null)}
              className="w-full rounded-xl bg-primary p-3 font-semibold text-white"
            >
              Selesai
            </button>
          </div>
        ) : (
          <form className="mt-5 space-y-4" onSubmit={(e) => void submitReset(e)}>
            <p className="text-sm leading-6 text-slate-500">
              Password lama akan diganti. Masukkan password akun admin Anda untuk melanjutkan.
            </p>
            <label className="block text-sm font-semibold" htmlFor="password-admin-reset">
              Password admin
            </label>
            <input
              id="password-admin-reset"
              type="password"
              autoComplete="current-password"
              required
              value={passwordAdminReset}
              onChange={(e) => setPasswordAdminReset(e.target.value)}
              className="w-full rounded-xl border p-3"
              disabled={sibukReset}
            />
            <label className="flex items-start gap-3 text-sm leading-6">
              <input
                type="checkbox"
                className="mt-1"
                checked={konfirmasiReset}
                onChange={(e) => setKonfirmasiReset(e.target.checked)}
                required
                disabled={sibukReset}
              />
              <span>Saya telah memeriksa identitas pengguna dan ingin mereset passwordnya.</span>
            </label>
            {errorReset && (
              <p role="alert" className="text-sm text-danger">
                {errorReset}
              </p>
            )}
            <button
              disabled={sibukReset || !konfirmasiReset}
              className="w-full rounded-xl bg-primary p-3 font-semibold text-white disabled:opacity-50"
            >
              {sibukReset ? 'Memproses...' : 'Reset password'}
            </button>
          </form>
        )}
      </Modal>

      {/* Modal Hapus User (Konfirmasi 2 Langkah) */}
      <Modal buka={!!targetHapus} tutup={() => !sibukHapus && setTargetHapus(null)}>
        <h2 className="pr-8 text-xl font-bold text-danger">Hapus Akun Permanen</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Anda akan menghapus akun <strong>{targetHapus?.nama}</strong> (NIS {targetHapus?.nis}). Seluruh data profil dan riwayat nilai akun ini akan terhapus permanen. Jika hanya ingin mencegah login tanpa menghapus nilai, gunakan tombol <strong>Nonaktifkan</strong>.
        </p>
        <form className="mt-4 space-y-4" onSubmit={(e) => void submitHapus(e)}>
          <label className="flex items-start gap-3 text-sm leading-6">
            <input
              type="checkbox"
              className="mt-1"
              checked={konfirmasiHapus}
              onChange={(e) => setKonfirmasiHapus(e.target.checked)}
              required
              disabled={sibukHapus}
            />
            <span>Saya yakin ingin menghapus akun ini secara permanen.</span>
          </label>
          <div>
            <label htmlFor="password-admin-hapus" className="mb-1 block text-sm font-semibold">
              Konfirmasi Password Admin
            </label>
            <input
              id="password-admin-hapus"
              type="password"
              required
              value={passwordAdminHapus}
              onChange={(e) => setPasswordAdminHapus(e.target.value)}
              className="w-full rounded-xl border p-3"
              disabled={sibukHapus}
            />
          </div>
          {errorHapus && (
            <p role="alert" className="text-sm text-danger">
              {errorHapus}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={sibukHapus}
              onClick={() => setTargetHapus(null)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={sibukHapus || !konfirmasiHapus}
              className="rounded-xl bg-danger px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {sibukHapus ? 'Menghapus…' : 'Hapus Permanen'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
