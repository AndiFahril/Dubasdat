import { useEffect, useState } from 'react'
import { Download, Eye, Search, TrendingUp, Users } from 'lucide-react'
import Modal from './Modal'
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
  const [pencarian, setPencarian] = useState('')
  const [cari, setCari] = useState('')
  const [modulFilter, setModulFilter] = useState('semua')
  const [statusFilter, setStatusFilter] = useState('semua')
  const [sortBy, setSortBy] = useState('nama_asc')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<DaftarRekapSiswa | null>(null)
  const [loadedKey, setLoadedKey] = useState('')
  const [error, setError] = useState('')
  const [mengunduh, setMengunduh] = useState(false)

  const queryKey = JSON.stringify({ uid, cari, modulFilter, statusFilter, sortBy, page })
  const memuat = loadedKey !== queryKey

  const [detailTarget, setDetailTarget] = useState<RekapSiswaRow | null>(null)
  const [detailData, setDetailData] = useState<DetailRekapSiswa | null>(null)
  const [memuatDetail, setMemuatDetail] = useState(false)
  const [errorDetail, setErrorDetail] = useState('')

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

  async function unduhCsv() {
    if (mengunduh) return
    setMengunduh(true)
    try {
      const res = await daftarRekapNilaiAdmin(uid, { cari, modulFilter, statusFilter, sortBy, all: true })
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
        ...res.rekap.map((r) =>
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
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mengunduh CSV.')
    } finally {
      setMengunduh(false)
    }
  }

  const stat = data?.statistik
  const jumlahHalaman = Math.max(1, Math.ceil((data?.total ?? 0) / (data?.perPage ?? 20)))

  return (
    <div className="space-y-6">
      {/* Statistik Ringkasan */}
      {stat && (
        <section className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Users size={15} className="text-primary" /> TOTAL SISWA
              </p>
              <p className="mt-2 text-2xl font-extrabold text-secondary">{stat.totalSiswa}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <TrendingUp size={15} className="text-success" /> NILAI TERTINGGI
              </p>
              <p className="mt-2 text-2xl font-extrabold text-success">
                {stat.nilaiTertinggi != null ? stat.nilaiTertinggi : '-'}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <TrendingUp size={15} className="text-danger" /> NILAI TERENDAH
              </p>
              <p className="mt-2 text-2xl font-extrabold text-danger">
                {stat.nilaiTerendah != null ? stat.nilaiTerendah : '-'}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-5">
            {(['mod-01', 'mod-02', 'mod-03', 'mod-04', 'mod-05'] as const).map((m, idx) => (
              <div key={m} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
                <p className="font-mono text-xs font-bold text-primary">MODUL {idx + 1}</p>
                <p className="mt-1 text-lg font-extrabold text-secondary">
                  {stat.rataRataPerModul[m] != null ? stat.rataRataPerModul[m] : '-'}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Selesai: {stat.persentaseSelesaiPerModul[m] ?? 0}% siswa
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filter & Pencarian */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <form
          className="flex flex-wrap items-center gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            setPage(1)
            setCari(pencarian.trim())
          }}
        >
          <div className="relative min-w-52 flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={pencarian}
              onChange={(e) => setPencarian(e.target.value)}
              placeholder="Cari nama, NIS, email, atau kelas…"
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm"
            />
          </div>
          <select
            aria-label="Filter modul"
            value={modulFilter}
            onChange={(e) => {
              setPage(1)
              setModulFilter(e.target.value)
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
          >
            <option value="semua">Semua Modul</option>
            <option value="mod-01">Modul 1</option>
            <option value="mod-02">Modul 2</option>
            <option value="mod-03">Modul 3</option>
            <option value="mod-04">Modul 4</option>
            <option value="mod-05">Modul 5</option>
          </select>
          <select
            aria-label="Filter status pengerjaan"
            value={statusFilter}
            onChange={(e) => {
              setPage(1)
              setStatusFilter(e.target.value)
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
          >
            <option value="semua">Semua Status</option>
            <option value="sudah">Sudah Mengerjakan</option>
            <option value="belum">Belum Mengerjakan</option>
          </select>
          <select
            aria-label="Urutkan"
            value={sortBy}
            onChange={(e) => {
              setPage(1)
              setSortBy(e.target.value)
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
          >
            <option value="nama_asc">Nama (A–Z)</option>
            <option value="nama_desc">Nama (Z–A)</option>
            <option value="rata_desc">Nilai Tertinggi</option>
            <option value="rata_asc">Nilai Terendah</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Terapkan
          </button>
          <button
            type="button"
            disabled={mengunduh}
            onClick={() => void unduhCsv()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-secondary hover:bg-slate-50 disabled:opacity-50"
          >
            <Download size={15} /> {mengunduh ? 'Mengunduh…' : 'Unduh Rekap (CSV)'}
          </button>
        </form>
      </div>

      {/* Tabel Rekap */}
      {memuat ? (
        <p role="status" className="py-8 text-center text-sm text-slate-500">
          Memuat rekap nilai siswa…
        </p>
      ) : error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-danger">
          {error}
        </p>
      ) : (
        <>
          <p className="text-sm text-slate-500">{data?.total ?? 0} siswa ditemukan</p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="p-3.5">Siswa</th>
                  <th className="p-3.5">Mod 1</th>
                  <th className="p-3.5">Mod 2</th>
                  <th className="p-3.5">Mod 3</th>
                  <th className="p-3.5">Mod 4</th>
                  <th className="p-3.5">Mod 5</th>
                  <th className="p-3.5">Rata-rata</th>
                  <th className="p-3.5">Dikerjakan</th>
                  <th className="p-3.5">Terakhir</th>
                  <th className="p-3.5">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.rekap.map((r) => (
                  <tr key={r.userId} className="hover:bg-slate-50/70">
                    <td className="p-3.5">
                      <p className="font-semibold text-secondary">{r.nama}</p>
                      <p className="text-xs text-slate-500">
                        {r.email ?? r.nis} · {r.kelas}
                      </p>
                    </td>
                    {[r.skorMod01, r.skorMod02, r.skorMod03, r.skorMod04, r.skorMod05].map((skor, idx) => (
                      <td key={idx} className="whitespace-nowrap p-3.5 font-mono text-xs">
                        {skor == null ? (
                          <span className="text-slate-400" title="Belum dikerjakan">
                            -
                          </span>
                        ) : (
                          <span className={skor >= 75 ? 'font-bold text-success' : 'font-bold text-amber-600'}>
                            {skor}
                          </span>
                        )}
                      </td>
                    ))}
                    <td className="p-3.5 font-mono font-bold text-primary">
                      {r.rataRata != null ? r.rataRata : '-'}
                    </td>
                    <td className="whitespace-nowrap p-3.5 text-xs">{r.jumlahModulDikerjakan} / 5</td>
                    <td className="whitespace-nowrap p-3.5 text-xs text-slate-500">
                      {formatTanggal(r.terakhirDikerjakan)}
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => void bukaDetail(r)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/5"
                      >
                        <Eye size={14} /> Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data?.rekap.length && (
              <p className="p-6 text-center text-sm text-slate-500">Tidak ada data siswa yang sesuai filter.</p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 text-sm">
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
                    <div key={m} className="rounded-xl border border-slate-200 p-3.5 text-sm">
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
                        <th className="p-2.5">Modul</th>
                        <th className="p-2.5">Nilai</th>
                        <th className="p-2.5">Benar/Sebagian/Salah</th>
                        <th className="p-2.5">Waktu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {detailData.riwayat.map((r) => (
                        <tr key={r.id}>
                          <td className="p-2.5 font-mono uppercase">{r.modulId}</td>
                          <td className="p-2.5 font-bold">{r.nilai}</td>
                          <td className="p-2.5">
                            {r.benar} / {r.sebagian} / {r.salah} (dari {r.total})
                          </td>
                          <td className="p-2.5 text-slate-500">{formatTanggal(r.createdAt)}</td>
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
