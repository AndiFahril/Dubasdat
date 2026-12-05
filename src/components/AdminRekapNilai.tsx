import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Download, Eye, FileSpreadsheet, FileText, Search, TrendingUp, Users } from 'lucide-react'
import Modal from './Modal'
import RekapCetakAdmin from './RekapCetakAdmin'
import { useAuth } from '../context/useAuth'
import {
  daftarRekapNilaiAdmin,
  detailRekapNilaiAdmin,
  type DaftarRekapSiswa,
  type DetailRekapSiswa,
  type RekapSiswaRow,
} from '../lib/adminApi'

function formatTanggal(iso: string | null) {
  if (!iso) return '-'
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

function formatSkor(v: number | null) {
  return v == null ? 'Belum dikerjakan' : String(v)
}

function escapeCsv(val: string | number | null | undefined) {
  const s = val == null ? '' : String(val)
  return `"${s.replace(/"/g, '""')}"`
}

export default function AdminRekapNilai({ uid }: { uid: number }) {
  const { user } = useAuth()
  const [pencarian, setPencarian] = useState('')
  const [cari, setCari] = useState('')
  const [modulFilter, setModulFilter] = useState('semua')
  const [statusFilter, setStatusFilter] = useState('semua')
  const [sortBy, setSortBy] = useState('nama_asc')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<DaftarRekapSiswa | null>(null)
  const [loadedKey, setLoadedKey] = useState('')
  const [error, setError] = useState('')

  const queryKey = JSON.stringify({ uid, cari, modulFilter, statusFilter, sortBy, page })
  const memuat = loadedKey !== queryKey

  // State Modal Detail
  const [detailTarget, setDetailTarget] = useState<RekapSiswaRow | null>(null)
  const [detailData, setDetailData] = useState<DetailRekapSiswa | null>(null)
  const [memuatDetail, setMemuatDetail] = useState(false)
  const [errorDetail, setErrorDetail] = useState('')

  // State Modal Unduh (PDF Formal / CSV)
  const [bukaUnduh, setBukaUnduh] = useState(false)
  const [modeCakupan, setModeCakupan] = useState<'semua' | 'tertentu'>('semua')
  const [semuaSiswaList, setSemuaSiswaList] = useState<RekapSiswaRow[]>([])
  const [memuatPilihan, setMemuatPilihan] = useState(false)
  const [cariSiswaUnduh, setCariSiswaUnduh] = useState('')
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [mengunduh, setMengunduh] = useState(false)
  const [errorUnduh, setErrorUnduh] = useState('')

  // State Print PDF Portal
  const [printPayload, setPrintPayload] = useState<{
    rows: RekapSiswaRow[]
    keterangan: string
    waktu: Date
  } | null>(null)

  useEffect(() => {
    let aktif = true
    void daftarRekapNilaiAdmin(uid, { cari, modulFilter, statusFilter, sortBy, page })
      .then((res) => {
        if (aktif) {
          setData(res)
          setError('')
        }
      })
      .catch((e: unknown) => {
        if (aktif) {
          setData(null)
          setError(e instanceof Error ? e.message : 'Gagal memuat rekap nilai siswa.')
        }
      })
      .finally(() => {
        if (aktif) setLoadedKey(queryKey)
      })
    return () => {
      aktif = false
    }
  }, [uid, cari, modulFilter, statusFilter, sortBy, page, queryKey])

  async function bukaDetail(row: RekapSiswaRow) {
    setDetailTarget(row)
    setDetailData(null)
    setErrorDetail('')
    setMemuatDetail(true)
    try {
      const res = await detailRekapNilaiAdmin(uid, row.userId)
      setDetailData(res)
    } catch (e) {
      setErrorDetail(e instanceof Error ? e.message : 'Gagal memuat detail nilai siswa.')
    } finally {
      setMemuatDetail(false)
    }
  }

  async function bukaPopupUnduh() {
    setBukaUnduh(true)
    setErrorUnduh('')
    setCariSiswaUnduh('')
    setMemuatPilihan(true)
    try {
      const res = await daftarRekapNilaiAdmin(uid, { cari, modulFilter, statusFilter, sortBy, all: true })
      setSemuaSiswaList(res.rekap)
      setSelectedIds((prev) => (prev.length ? prev : res.rekap.map((r) => r.userId)))
    } catch (e) {
      setErrorUnduh(e instanceof Error ? e.message : 'Gagal memuat daftar siswa untuk diunduh.')
    } finally {
      setMemuatPilihan(false)
    }
  }

  function ambilRowsTerpilih(): RekapSiswaRow[] {
    if (modeCakupan === 'semua') return semuaSiswaList
    const idSet = new Set(selectedIds)
    return semuaSiswaList.filter((r) => idSet.has(r.userId))
  }

  function unduhPdf() {
    const rows = ambilRowsTerpilih()
    if (!rows.length) {
      setErrorUnduh('Pilih minimal satu siswa untuk dicetak ke PDF.')
      return
    }
    const keterangan =
      modeCakupan === 'semua'
        ? cari || modulFilter !== 'semua' || statusFilter !== 'semua'
          ? 'Seluruh Siswa (Sesuai Filter)'
          : 'Seluruh Siswa'
        : `${rows.length} Siswa Terpilih`

    setBukaUnduh(false)
    flushSync(() => {
      setPrintPayload({ rows, keterangan, waktu: new Date() })
    })
    document.body.classList.add('admin-print-active')
    const cleanup = () => {
      document.body.classList.remove('admin-print-active')
      setPrintPayload(null)
      window.removeEventListener('afterprint', cleanup)
    }
    window.addEventListener('afterprint', cleanup)
    window.print()
  }

  function unduhCsv() {
    if (mengunduh) return
    const rows = ambilRowsTerpilih()
    if (!rows.length) {
      setErrorUnduh('Pilih minimal satu siswa untuk diunduh ke CSV.')
      return
    }
    setMengunduh(true)
    try {
      const header = [
        'Nama',
        'NIS',
        'Email',
        'Kelas',
        'Status Akun',
        'Modul 1',
        'Modul 2',
        'Modul 3',
        'Modul 4',
        'Modul 5',
        'Rata-rata',
        'Modul Dikerjakan',
        'Total Percobaan',
        'Terakhir Dikerjakan',
      ]
      const lines = [
        header.map(escapeCsv).join(','),
        ...rows.map((r) =>
          [
            r.nama,
            r.nis,
            r.email ?? '-',
            r.kelas,
            r.isActive ? 'Aktif' : 'Nonaktif',
            r.skorMod01 ?? 'Belum dikerjakan',
            r.skorMod02 ?? 'Belum dikerjakan',
            r.skorMod03 ?? 'Belum dikerjakan',
            r.skorMod04 ?? 'Belum dikerjakan',
            r.skorMod05 ?? 'Belum dikerjakan',
            r.rataRata ?? '-',
            `${r.jumlahModulDikerjakan}/5`,
            r.totalPercobaan,
            formatTanggal(r.terakhirDikerjakan),
          ]
            .map(escapeCsv)
            .join(','),
        ),
      ]
      const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `rekap-nilai-siswa-${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      setBukaUnduh(false)
    } finally {
      setMengunduh(false)
    }
  }

  const stat = data?.statistik
  const jumlahHalaman = Math.max(1, Math.ceil((data?.total ?? 0) / (data?.perPage ?? 20)))
  const filteredPilihan = semuaSiswaList.filter((r) => {
    const q = cariSiswaUnduh.trim().toLowerCase()
    if (!q) return true
    return (
      r.nama.toLowerCase().includes(q) ||
      r.nis.toLowerCase().includes(q) ||
      r.kelas.toLowerCase().includes(q) ||
      (r.email ?? '').toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      {printPayload && (
        <RekapCetakAdmin
          rows={printPayload.rows}
          pencetak={user ? `${user.nama} (${user.role.toUpperCase()})` : 'Admin'}
          keteranganCakupan={printPayload.keterangan}
          waktu={printPayload.waktu}
        />
      )}

      {/* Statistik Ringkasan */}
      {stat && (
        <section aria-label="Statistik nilai siswa" className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="ui-card border-primary/20 bg-gradient-to-br from-primary/[0.06] to-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">Total Siswa</p>
                <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-primary/10 text-primary">
                  <Users size={16} />
                </span>
              </div>
              <p className="mt-2.5 text-3xl font-bold tabular-nums text-secondary">{stat.totalSiswa}</p>
            </div>
            <div className="ui-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Nilai Tertinggi</p>
                <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-green-50 text-success">
                  <TrendingUp size={16} />
                </span>
              </div>
              <p className="mt-2.5 text-3xl font-bold tabular-nums text-success">
                {stat.nilaiTertinggi != null ? stat.nilaiTertinggi.toFixed(1) : '—'}
              </p>
            </div>
            <div className="ui-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Nilai Terendah</p>
                <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-red-50 text-danger">
                  <TrendingUp size={16} />
                </span>
              </div>
              <p className="mt-2.5 text-3xl font-bold tabular-nums text-danger">
                {stat.nilaiTerendah != null ? stat.nilaiTerendah.toFixed(1) : '—'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {(['mod-01', 'mod-02', 'mod-03', 'mod-04', 'mod-05'] as const).map((m, idx) => (
              <div key={m} className="ui-card p-4">
                <p className="font-mono text-xs font-bold text-primary">MODUL {idx + 1}</p>
                <p className="mt-1.5 text-2xl font-bold tabular-nums text-secondary">
                  {stat.rataRataPerModul[m] != null ? stat.rataRataPerModul[m]!.toFixed(1) : '—'}
                </p>
                <p className="mt-1 text-xs text-muted tabular-nums">
                  Selesai: {stat.persentaseSelesaiPerModul[m] ?? 0}% siswa
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filter & Pencarian */}
      <form
        className="ui-card grid gap-3 p-4 md:grid-cols-12 md:items-end"
        onSubmit={(e) => {
          e.preventDefault()
          setPage(1)
          setCari(pencarian.trim())
        }}
      >
        <div className="md:col-span-4">
          <label htmlFor="cari-rekap" className="mb-1.5 block text-xs font-semibold text-muted">
            Pencarian
          </label>
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="cari-rekap"
              type="search"
              value={pencarian}
              onChange={(e) => setPencarian(e.target.value)}
              placeholder="Cari nama, NIS, email, atau kelas…"
              className="ui-input pl-9"
            />
          </div>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="filter-modul-rekap" className="mb-1.5 block text-xs font-semibold text-muted">
            Modul
          </label>
          <select
            id="filter-modul-rekap"
            value={modulFilter}
            onChange={(e) => {
              setPage(1)
              setModulFilter(e.target.value)
            }}
            className="ui-input"
          >
            <option value="semua">Semua Modul</option>
            <option value="mod-01">Modul 1</option>
            <option value="mod-02">Modul 2</option>
            <option value="mod-03">Modul 3</option>
            <option value="mod-04">Modul 4</option>
            <option value="mod-05">Modul 5</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="filter-status-rekap" className="mb-1.5 block text-xs font-semibold text-muted">
            Status
          </label>
          <select
            id="filter-status-rekap"
            value={statusFilter}
            onChange={(e) => {
              setPage(1)
              setStatusFilter(e.target.value)
            }}
            className="ui-input"
          >
            <option value="semua">Semua Status</option>
            <option value="sudah">Sudah Mengerjakan</option>
            <option value="belum">Belum Mengerjakan</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="sort-rekap" className="mb-1.5 block text-xs font-semibold text-muted">
            Urutkan
          </label>
          <select
            id="sort-rekap"
            value={sortBy}
            onChange={(e) => {
              setPage(1)
              setSortBy(e.target.value)
            }}
            className="ui-input"
          >
            <option value="nama_asc">Nama (A–Z)</option>
            <option value="nama_desc">Nama (Z–A)</option>
            <option value="rata_desc">Nilai Tertinggi</option>
            <option value="rata_asc">Nilai Terendah</option>
          </select>
        </div>
        <div className="flex gap-2 md:col-span-2">
          <button type="submit" className="ui-btn-primary flex-1">
            Filter
          </button>
          <button type="button" onClick={() => void bukaPopupUnduh()} className="ui-btn-secondary flex-1">
            <Download size={15} /> Unduh
          </button>
        </div>
      </form>

      {/* Tabel Rekap */}
      {memuat ? (
        <div role="status" className="ui-card p-8 text-center text-sm text-muted">
          Memuat rekap nilai siswa…
        </div>
      ) : error ? (
        <p role="alert" className="rounded-[12px] border border-danger/25 bg-red-50 p-4 text-sm text-danger">
          {error}
        </p>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-medium text-muted tabular-nums">{data?.total ?? 0} siswa ditemukan</p>
          <div className="ui-table-wrap">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 text-xs font-semibold uppercase tracking-wider text-muted backdrop-blur-sm">
                <tr>
                  <th className="px-4 py-3.5">Siswa</th>
                  <th className="px-3 py-3.5 text-center">Mod 1</th>
                  <th className="px-3 py-3.5 text-center">Mod 2</th>
                  <th className="px-3 py-3.5 text-center">Mod 3</th>
                  <th className="px-3 py-3.5 text-center">Mod 4</th>
                  <th className="px-3 py-3.5 text-center">Mod 5</th>
                  <th className="px-3 py-3.5 text-right">Rata-rata</th>
                  <th className="px-3 py-3.5 text-center">Selesai</th>
                  <th className="px-4 py-3.5">Terakhir</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.rekap.map((r) => (
                  <tr key={r.userId} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-secondary">{r.nama}</p>
                      <p className="mt-0.5 text-xs text-muted tabular-nums">
                        {r.email ?? `NIS ${r.nis}`} · {r.kelas}
                      </p>
                    </td>
                    {[r.skorMod01, r.skorMod02, r.skorMod03, r.skorMod04, r.skorMod05].map((skor, idx) => (
                      <td key={idx} className="whitespace-nowrap px-3 py-3.5 text-center font-mono text-xs tabular-nums">
                        {skor == null ? (
                          <span className="text-slate-400" title="Belum dikerjakan">
                            —
                          </span>
                        ) : (
                          <span className={skor >= 75 ? 'font-bold text-success' : 'font-bold text-warning'}>
                            {skor.toFixed(1)}
                          </span>
                        )}
                      </td>
                    ))}
                    <td className="px-3 py-3.5 text-right font-mono font-bold tabular-nums text-primary">
                      {r.rataRata != null ? r.rataRata.toFixed(1) : '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-center text-xs tabular-nums">
                      {r.jumlahModulDikerjakan} / 5
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted">
                      {formatTanggal(r.terakhirDikerjakan)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => void bukaDetail(r)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-[8px] border border-slate-900/15 bg-white px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-slate-50"
                      >
                        <Eye size={14} /> Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data?.rekap.length && (
              <p className="p-8 text-center text-sm text-muted">Belum ada data siswa yang sesuai filter.</p>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 pt-1 text-sm">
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
        </div>
      )}

      {/* Modal Pilihan Unduh Laporan (PDF Formal / CSV) */}
      <Modal buka={bukaUnduh} tutup={() => !mengunduh && setBukaUnduh(false)} lebar="max-w-2xl">
        <h2 className="pr-8 text-xl font-extrabold text-secondary">Unduh Laporan Nilai Siswa</h2>
        <p className="mt-1 text-sm text-slate-500">
          Pilih cakupan data siswa dan format laporan yang ingin diunduh.
        </p>

        <div className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition ${
                modeCakupan === 'semua' ? 'border-primary bg-primary/5' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name="cakupan-unduh"
                checked={modeCakupan === 'semua'}
                onChange={() => setModeCakupan('semua')}
                className="mt-1"
              />
              <div>
                <p className="font-bold text-secondary">Seluruh Siswa</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Mencakup {semuaSiswaList.length} siswa sesuai filter saat ini.
                </p>
              </div>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition ${
                modeCakupan === 'tertentu' ? 'border-primary bg-primary/5' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name="cakupan-unduh"
                checked={modeCakupan === 'tertentu'}
                onChange={() => setModeCakupan('tertentu')}
                className="mt-1"
              />
              <div>
                <p className="font-bold text-secondary">Siswa Tertentu</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Pilih manual satu atau beberapa siswa dari daftar.
                </p>
              </div>
            </label>
          </div>

          {modeCakupan === 'tertentu' && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="search"
                  value={cariSiswaUnduh}
                  onChange={(e) => setCariSiswaUnduh(e.target.value)}
                  placeholder="Cari nama / NIS / kelas siswa…"
                  className="min-w-44 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                />
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedIds(semuaSiswaList.map((r) => r.userId))}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-primary hover:bg-slate-100"
                  >
                    Pilih Semua
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Kosongkan
                  </button>
                </div>
              </div>

              {memuatPilihan ? (
                <p className="py-4 text-center text-xs text-slate-500">Memuat daftar siswa…</p>
              ) : (
                <div className="mt-3 max-h-48 space-y-1.5 overflow-y-auto pr-1">
                  {filteredPilihan.map((r) => {
                    const checked = selectedIds.includes(r.userId)
                    return (
                      <label
                        key={r.userId}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-lg bg-white px-3 py-2 text-xs hover:bg-slate-100"
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              if (e.target.checked) setSelectedIds((prev) => [...prev, r.userId])
                              else setSelectedIds((prev) => prev.filter((id) => id !== r.userId))
                            }}
                          />
                          <span className="font-semibold text-secondary">{r.nama}</span>
                          <span className="text-slate-500">({r.nis})</span>
                        </span>
                        <span className="text-slate-500">{r.kelas}</span>
                      </label>
                    )
                  })}
                  {filteredPilihan.length === 0 && (
                    <p className="py-3 text-center text-xs text-slate-500">Siswa tidak ditemukan.</p>
                  )}
                </div>
              )}
              <p className="mt-2 text-xs font-semibold text-primary">
                Terpilih: {selectedIds.length} dari {semuaSiswaList.length} siswa
              </p>
            </div>
          )}

          {errorUnduh && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs font-semibold text-danger">
              {errorUnduh}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setBukaUnduh(false)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={memuatPilihan || mengunduh}
              onClick={unduhCsv}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-secondary hover:bg-slate-50 disabled:opacity-50"
            >
              <FileSpreadsheet size={16} /> Unduh CSV
            </button>
            <button
              type="button"
              disabled={memuatPilihan || mengunduh}
              onClick={unduhPdf}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <FileText size={16} /> Cetak / Simpan PDF Formal
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal Detail Nilai Siswa */}
      <Modal buka={!!detailTarget} tutup={() => setDetailTarget(null)} lebar="max-w-3xl">
        <h2 className="pr-8 text-xl font-extrabold text-secondary">Detail Nilai: {detailTarget?.nama}</h2>
        <p className="mt-1 text-xs text-slate-500">
          NIS {detailTarget?.nis} {detailTarget?.email ? `· ${detailTarget.email}` : ''} · {detailTarget?.kelas}
        </p>

        {memuatDetail ? (
          <p className="py-6 text-center text-sm text-slate-500">Memuat detail nilai…</p>
        ) : errorDetail ? (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-danger">
            {errorDetail}
          </p>
        ) : detailData ? (
          <div className="mt-5 max-h-[65vh] space-y-5 overflow-y-auto pr-1">
            <div>
              <h3 className="text-sm font-bold text-secondary">Ringkasan Per Modul</h3>
              <div className="mt-2 space-y-2">
                {(['mod-01', 'mod-02', 'mod-03', 'mod-04', 'mod-05'] as const).map((m, idx) => {
                  const p = detailData.progres.find((x) => x.modulId === m)
                  const jumlahPercobaan = detailData.riwayat.filter((r) => r.modulId === m).length
                  return (
                    <div key={m} className="rounded-xl border border-slate-200 p-4 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold">Modul {idx + 1}</span>
                        <span className="font-mono font-bold text-primary">
                          {p?.kuisSelesai ? `${formatSkor(p.skorTerbaik)} / 100` : 'Belum dikerjakan'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Percobaan: {jumlahPercobaan} kali · Terakhir diperbarui:{' '}
                        {p ? formatTanggal(p.updatedAt) : '-'}
                      </p>
                      {p?.detailKuis && (
                        <div className="mt-2 flex flex-wrap gap-2 text-xs">
                          <span className="rounded bg-green-50 px-2 py-0.5 text-success">
                            Benar: {p.detailKuis.benar}
                          </span>
                          <span className="rounded bg-primary/10 px-2 py-0.5 text-primary">
                            Sebagian: {p.detailKuis.sebagian}
                          </span>
                          <span className="rounded bg-red-50 px-2 py-0.5 text-danger">
                            Salah: {p.detailKuis.salah}
                          </span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">
                            Total Soal: {p.detailKuis.total}
                          </span>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-secondary">Riwayat Percobaan Kuis</h3>
              {detailData.riwayat.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">Belum ada riwayat pengumpulan kuis.</p>
              ) : (
                <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="p-3">Modul</th>
                        <th className="p-3">Nilai</th>
                        <th className="p-3">Benar/Sebagian/Salah</th>
                        <th className="p-3">Waktu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {detailData.riwayat.map((r) => (
                        <tr key={r.id}>
                          <td className="p-3 font-mono uppercase">{r.modulId}</td>
                          <td className="p-3 font-bold">{r.nilai}</td>
                          <td className="p-3">
                            {r.benar} / {r.sebagian} / {r.salah} (dari {r.total})
                          </td>
                          <td className="p-3 text-slate-500">{formatTanggal(r.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
