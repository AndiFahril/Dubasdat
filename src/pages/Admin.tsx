import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, CheckCircle2, KeyRound, Plus, Trash2, UserCheck, UserX, Users, XCircle } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import type { UserRole } from '../context/auth'
import Modal from '../components/Modal'
import AdminRekapNilai from '../components/AdminRekapNilai'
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

export default function Admin({ defaultTab = 'users' }: { defaultTab?: 'users' | 'rekap' }) {
  const { user, loading } = useAuth()
  const isAdmin = user?.role === 'admin' && !user.wajibGantiPassword
  const isPengajar = user?.role === 'pengajar' && !user.wajibGantiPassword
  const bolehLihatRekap = isAdmin || isPengajar

  const [tabPilihan, setTabPilihan] = useState<'users' | 'rekap'>(defaultTab)
  const tab = isPengajar ? 'rekap' : tabPilihan
  const setTab = (t: 'users' | 'rekap') => setTabPilihan(t)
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
    return (
      <div className="mx-auto max-w-xl p-6">
        <h1 className="text-2xl font-bold">Masuk sebagai admin atau pengajar</h1>
        <p className="my-4">Halaman ini hanya dapat diakses akun admin atau pengajar.</p>
        <Link className="text-primary underline" to="/masuk">
          Buka halaman masuk
        </Link>
      </div>
    )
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
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-secondary sm:text-3xl">
            {tab === 'users' ? 'Manajemen Pengguna' : 'Rekap Nilai Siswa'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {tab === 'users'
              ? 'Kelola akun siswa, pengajar, dan admin: tambah akun, ubah role, aktif/nonaktifkan, reset password, dan hapus akun.'
              : 'Pantau nilai kuis Modul 1–5, rata-rata, progres, dan riwayat percobaan siswa.'}
          </p>
        </div>

        <div className="flex gap-2 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {isAdmin && (
            <button
              type="button"
              onClick={() => setTab('users')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                tab === 'users' ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Users size={16} /> Manajemen User
            </button>
          )}
          <button
            type="button"
            onClick={() => setTab('rekap')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === 'rekap' ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BarChart3 size={16} /> Rekap Nilai Siswa
          </button>
        </div>
      </div>

      {notifikasi && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
            notifikasi.tipe === 'sukses'
              ? 'border-success/30 bg-green-50 text-green-900'
              : 'border-danger/30 bg-red-50 text-danger'
          }`}
        >
          <span className="flex items-center gap-2 font-semibold">
            {notifikasi.tipe === 'sukses' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            {notifikasi.pesan}
          </span>
          <button type="button" onClick={() => setNotifikasi(null)} className="text-xs font-bold underline">
            Tutup
          </button>
        </div>
      )}

      {tab === 'rekap' && uid ? (
        <AdminRekapNilai uid={uid} />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <form
              className="flex flex-1 flex-wrap items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                setPage(1)
                setFilter(pencarian.trim())
              }}
            >
              <input
                type="search"
                maxLength={100}
                value={pencarian}
                onChange={(e) => setPencarian(e.target.value)}
                placeholder="Cari nama, NIS, email, atau kelas…"
                className="min-w-48 flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <select
                aria-label="Filter role"
                value={roleFilter}
                onChange={(e) => {
                  setPage(1)
                  setRoleFilter(e.target.value)
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
              >
                <option value="semua">Semua Role</option>
                <option value="siswa">Siswa</option>
                <option value="pengajar">Pengajar</option>
                <option value="admin">Admin</option>
              </select>
              <select
                aria-label="Filter status"
                value={statusFilter}
                onChange={(e) => {
                  setPage(1)
                  setStatusFilter(e.target.value)
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
              >
                <option value="semua">Semua Status</option>
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
              <button className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                Cari
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setErrorTambah('')
                setBukaTambah(true)
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-success px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
            >
              <Plus size={16} /> Tambah User Baru
            </button>
          </div>

          <div aria-live="polite">
            {memuat ? (
              <p className="py-6 text-center text-slate-500">Memuat daftar pengguna...</p>
            ) : error ? (
              <p role="alert" className="rounded-xl bg-red-50 p-4 text-danger">
                {error}
              </p>
            ) : (
              <>
                <p className="mb-3 text-sm text-slate-500">{daftar?.total ?? 0} pengguna ditemukan</p>
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                      <tr>
                        <th className="p-4">Nama / Identitas</th>
                        <th className="p-4">Kelas</th>
                        <th className="p-4">Role</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {daftar?.siswa.map((u) => {
                        const diriSendiri = u.id === uid
                        return (
                          <tr key={u.id} className={!u.isActive ? 'bg-slate-50/80 opacity-75' : ''}>
                            <td className="p-4">
                              <div className="font-semibold text-secondary">
                                {u.nama}{' '}
                                {diriSendiri && (
                                  <span className="ml-1 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                                    Anda
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-xs text-slate-500">
                                NIS: {u.nis} {u.email ? `· ${u.email}` : ''}
                              </div>
                            </td>
                            <td className="p-4 text-xs">{u.kelas}</td>
                            <td className="p-4">
                              <select
                                aria-label={`Role ${u.nama}`}
                                disabled={diriSendiri}
                                value={u.role}
                                onChange={(e) => void gantiRole(u, e.target.value as UserRole)}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:bg-slate-100"
                              >
                                <option value="siswa">Siswa</option>
                                <option value="pengajar">Pengajar</option>
                                <option value="admin">Admin</option>
                              </select>
                            </td>
                            <td className="p-4">
                              {!u.isActive ? (
                                <span className="inline-flex rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-danger">
                                  Nonaktif
                                </span>
                              ) : u.wajibGantiPassword ? (
                                <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                                  Wajib ganti password
                                </span>
                              ) : (
                                <span className="inline-flex rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-success">
                                  Aktif
                                </span>
                              )}
                            </td>
                            <td className="p-4">
                              <div className="flex flex-wrap gap-1.5">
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
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-slate-50"
                                  >
                                    <KeyRound size={13} /> Reset
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={diriSendiri}
                                  onClick={() => void toggleStatus(u)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {u.isActive ? <UserX size={13} /> : <UserCheck size={13} />}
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
                                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-danger hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Trash2 size={13} /> Hapus
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                  {!daftar?.siswa.length && <p className="p-6 text-center text-slate-500">Tidak ada pengguna yang sesuai.</p>}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 text-sm">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-lg border px-3 py-2 disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>
                  <span>
                    Halaman {page} / {jumlahHalaman}
                  </span>
                  <button
                    type="button"
                    disabled={page >= jumlahHalaman}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border px-3 py-2 disabled:opacity-40"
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
