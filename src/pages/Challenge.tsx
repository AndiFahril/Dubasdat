import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, CheckCircle2, ClipboardCheck, RotateCcw, Send, Trophy, XCircle } from 'lucide-react'
import Bintang from '../components/Bintang'
import ErdCanvas, { type ErdAwal } from '../components/ErdCanvas'
import Modal from '../components/Modal'
import RekapKuisModulModal from '../components/RekapKuisModulModal'
import SoalCliKartu from '../components/SoalCliKartu'
import SoalNormalisasiKartu from '../components/SoalNormalisasiKartu'
import SoalSqlKartu from '../components/SoalSqlKartu'
import { daftarModul } from '../data/modul'
import { useDetailModul } from '../lib/materiStore'
import { daftarChallenge } from '../data/kuis/index'
import type { Challenge as DataChallenge } from '../data/kuis/types'

type SoalChallenge = DataChallenge['soal'][number]
import { alasanTerkunci } from '../lib/akses'
import { AMBANG_BINTANG, hitungBintang } from '../lib/bintang'
import type { Erd } from '../lib/erd'
import { simpanKuisModul, type DetailModul } from '../lib/dataBelajar'
import { BackendError } from '../lib/supabase'
import { useDataBelajar } from '../lib/useDataBelajar'
import { useAuth } from '../context/useAuth'
import type { StateNorm } from '../lib/praktikNormalisasi'

type Syarat = { teks: string; ok: boolean }
type DrafItem = {
  pilihan?: number
  teks?: string
  normalisasi?: StateNorm
  erd?: Erd
}
type HasilItem = {
  poin: number
  pilihan?: number
  syarat?: Syarat[]
}

function kunciDraf(userId: number, modulId: string) {
  return `dubasdat-draft-kuis:${userId}:${modulId}`
}

function muatDraf(userId: number, modulId: string): Record<number, DrafItem> {
  try {
    const raw = localStorage.getItem(kunciDraf(userId, modulId))
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<number, DrafItem>)
      : {}
  } catch {
    return {}
  }
}

function simpanDrafLokal(userId: number, modulId: string, draf: Record<number, DrafItem>) {
  try {
    if (Object.keys(draf).length === 0) localStorage.removeItem(kunciDraf(userId, modulId))
    else localStorage.setItem(kunciDraf(userId, modulId), JSON.stringify(draf))
  } catch {
    /* abaikan jika storage penuh/diblokir */
  }
}

function erdKeAwal(erd?: Erd, fallback?: ErdAwal): ErdAwal | undefined {
  if (!erd || (erd.entitas.length === 0 && erd.relasi.length === 0)) return fallback
  return {
    entitas: erd.entitas.map((e, idx) => ({
      id: e.id,
      nama: e.nama,
      x: 60 + (idx % 3) * 260,
      y: 40 + Math.floor(idx / 3) * 180,
      atribut: e.atribut.map((a) => ({
        nama: a.nama,
        tipe: a.tipe,
        pk: a.pk,
        fk: a.fk ?? undefined,
      })),
    })),
    relasi: erd.relasi.map((r) => ({
      dari: r.dari,
      ke: r.ke,
      kardinalitas: r.kardinalitas,
    })),
  }
}

function soalTerjawab(s: SoalChallenge, item?: DrafItem): boolean {
  if (!item) return false
  if (s.jenis === 'pilihan') return typeof item.pilihan === 'number' && item.pilihan >= 0
  if (s.jenis === 'cli' || s.jenis === 'sql') return typeof item.teks === 'string' && item.teks.trim().length > 0
  if (s.jenis === 'erd') return !!item.erd && item.erd.entitas.length > 0
  if (s.jenis === 'normalisasi') {
    if (!item.normalisasi) return false
    return item.normalisasi.baris.length > 0 || item.normalisasi.tabel.length > 0
  }
  return false
}

function DaftarSyarat({ syarat }: { syarat: Syarat[] }) {
  return (
    <ul className="mt-2 space-y-1.5">
      {syarat.map((x) => (
        <li key={x.teks} className="flex items-start gap-2">
          {x.ok ? (
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success" />
          ) : (
            <XCircle size={16} className="mt-0.5 shrink-0 text-danger" />
          )}
          <span className={x.ok ? 'text-slate-700' : 'text-danger'}>{x.teks}</span>
        </li>
      ))}
    </ul>
  )
}

type KanvasProps = { indeks: number; awal?: ErdAwal; simpan: (i: number, e: Erd) => void }

function KanvasSoal({ indeks, awal, simpan }: KanvasProps) {
  const onChange = useCallback((e: Erd) => simpan(indeks, e), [simpan, indeks])
  return <ErdCanvas awal={awal} onChange={onChange} tinggi={480} />
}

const labelJenis = {
  erd: 'Rancang ERD',
  cli: 'Praktik Terminal',
  sql: 'Praktik SQL',
  normalisasi: 'Praktik Normalisasi',
}

const lompat = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

export default function Challenge() {
  const { user, loading } = useAuth()
  useDataBelajar()
  const { id = '' } = useParams()
  const modul = daftarModul.find((m) => m.id === id)
  const { detail } = useDetailModul(id)
  const challenge = daftarChallenge[id]

  if (loading) return <p role="status" className="p-6 text-center text-sm text-slate-500">Memuat data akun…</p>
  if (!user) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-xl font-bold">Masuk untuk mengerjakan kuis modul</h1>
        <p className="mt-2 text-sm text-slate-600">Nilai dan progres kuis disimpan ke akunmu.</p>
        <Link to="/masuk" className="mt-4 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white">
          Masuk / daftar akun
        </Link>
      </section>
    )
  }

  if (!modul || !challenge) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <h1 className="text-2xl font-bold">Challenge sedang disiapkan</h1>
        <p className="mt-2 text-slate-500">Soal challenge untuk modul ini belum tersedia.</p>
        <Link to={`/modul/${id}`} className="mt-4 inline-block font-semibold text-primary hover:underline">
          Kembali ke modul
        </Link>
      </div>
    )
  }

  const kunci = alasanTerkunci(id)
  if (kunci) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <h1 className="text-2xl font-bold">Challenge Terkunci</h1>
        <p className="mt-2 text-slate-600">{kunci}</p>
        <Link to={`/modul/${id}`} className="mt-4 inline-block font-semibold text-primary hover:underline">
          Kembali ke modul
        </Link>
      </div>
    )
  }

  return (
    <Runner
      key={`${user.id}:${id}`}
      userId={user.id}
      modulId={id}
      judulModul={detail?.judul ?? modul.judul}
      kkm={detail?.fase3.kkm ?? 75}
      challenge={challenge}
    />
  )
}

type RunnerProps = {
  userId: number
  modulId: string
  judulModul: string
  kkm: number
  challenge: DataChallenge
}

function Runner({ userId, modulId, judulModul, kkm, challenge }: RunnerProps) {
  const { soal, poinPerSoal } = challenge
  const total = soal.length
  const maksSkor = total * poinPerSoal

  const [draf, setDraf] = useState<Record<number, DrafItem>>(() => muatDraf(userId, modulId))
  const [hasil, setHasil] = useState<DetailModul | null>(null)
  const [rekorBaru, setRekorBaru] = useState(false)
  const [menyimpan, setMenyimpan] = useState(false)
  const [gagalSimpan, setGagalSimpan] = useState('')
  const [konfirmasiBuka, setKonfirmasiBuka] = useState(false)
  const [rekapBuka, setRekapBuka] = useState(false)
  const [percobaan, setPercobaan] = useState(0)
  const erdRef = useRef<Record<number, Erd>>({})

  // Siapkan posisi awal kanvas ERD dari draf saat mount / ulangi kuis
  const [erdAwalMap, setErdAwalMap] = useState<Record<number, ErdAwal | undefined>>(() => {
    const initial = muatDraf(userId, modulId)
    const map: Record<number, ErdAwal | undefined> = {}
    soal.forEach((s, i) => {
      if (s.jenis === 'erd') {
        map[i] = erdKeAwal(initial[i]?.erd, s.awal)
      }
    })
    return map
  })

  useEffect(() => {
    soal.forEach((s, i) => {
      if (s.jenis === 'erd' && draf[i]?.erd) {
        erdRef.current[i] = draf[i].erd
      }
    })
  }, [soal, draf])

  useEffect(() => {
    if (!hasil) simpanDrafLokal(userId, modulId, draf)
  }, [draf, hasil, modulId, userId])

  const updateDraf = useCallback((i: number, patch: Partial<DrafItem>) => {
    setDraf((prev) => ({
      ...prev,
      [i]: { ...prev[i], ...patch },
    }))
  }, [])

  const simpanErd = useCallback(
    (i: number, e: Erd) => {
      erdRef.current[i] = e
      if (e.entitas.length > 0 || e.relasi.length > 0) {
        updateDraf(i, { erd: e })
      }
    },
    [updateDraf],
  )

  const nomorBelumDijawab = useMemo(
    () => soal.map((s, i) => (!soalTerjawab(s, draf[i]) ? i + 1 : null)).filter((n): n is number => n !== null),
    [soal, draf],
  )
  const dijawab = total - nomorBelumDijawab.length
  const terkunci = !!hasil || menyimpan
  const lebar = soal.some((s) => s.jenis !== 'pilihan') ? 'max-w-4xl' : 'max-w-3xl'

  const skor = hasil ? Math.round((hasil.nilai / 100) * maksSkor) : 0
  const bintang = hasil ? hitungBintang(hasil.nilai) : 0
  const lulus = hasil ? hasil.nilai >= kkm : false
  const target = hasil ? AMBANG_BINTANG.find((a) => a.bintang === bintang + 1) : undefined

  async function submitKuis() {
    if (menyimpan) return
    setMenyimpan(true)
    setGagalSimpan('')
    try {
      const bukti = soal.map((s, i) => {
        const item = draf[i]
        if (s.jenis === 'pilihan') {
          return { pilihan: typeof item?.pilihan === 'number' ? item.pilihan : -1 }
        }
        if (s.jenis === 'erd') {
          return { erd: erdRef.current[i] ?? item?.erd ?? { entitas: [], relasi: [] } }
        }
        if (s.jenis === 'normalisasi') {
          const fallbackNorm: StateNorm = {
            header: s.baris?.header ?? [],
            baris: s.baris?.isi ?? [],
            tabel: (s.tabelAwal ?? []).map((t, idx) => ({
              id: `awal-${idx}`,
              nama: t.nama,
              kolom: [...t.kolom],
              pk: [...t.pk],
            })),
          }
          return { normalisasi: item?.normalisasi ?? fallbackNorm }
        }
        return { teks: item?.teks ?? '' }
      })

      const data = await simpanKuisModul(modulId, bukti)
      setHasil(data.hasil)
      setRekorBaru(data.rekorBaru)
      setKonfirmasiBuka(false)
      simpanDrafLokal(userId, modulId, {})
      window.setTimeout(() => lompat('hasil'), 80)
    } catch (e) {
      const code = e instanceof BackendError ? e.code : undefined
      const msg = e instanceof Error ? e.message : 'Hasil belum tersimpan.'
      console.error('[Kuis Submit Error]', { modulId, code, message: msg, error: e })
      setGagalSimpan(code ? `${msg} (Kode: ${code})` : msg)
      setKonfirmasiBuka(false)
    } finally {
      setMenyimpan(false)
    }
  }

  const ulang = () => {
    if (menyimpan) return
    erdRef.current = {}
    setDraf({})
    simpanDrafLokal(userId, modulId, {})
    setHasil(null)
    setRekorBaru(false)
    setGagalSimpan('')
    setPercobaan((p) => p + 1)
    const resetMap: Record<number, ErdAwal | undefined> = {}
    soal.forEach((s, i) => {
      if (s.jenis === 'erd') resetMap[i] = s.awal
    })
    setErdAwalMap(resetMap)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className={`mx-auto space-y-5 ${lebar}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/modul/${modulId}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft size={16} /> Kembali ke Modul
        </Link>
        <button
          type="button"
          onClick={() => setRekapBuka(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-primary shadow-sm hover:bg-slate-50"
        >
          <ClipboardCheck size={16} /> Cek Rekap Hasil
        </button>
      </div>

      <header>
        <h1 className="text-3xl font-extrabold">{challenge.judul}</h1>
        <p className="mt-1 text-sm text-slate-500">{judulModul}</p>
        {challenge.pengantar && <p className="mt-2 text-sm leading-6 text-slate-600">{challenge.pengantar}</p>}
      </header>

      {/* ===== Live bar: progres soal yang sudah diisi ===== */}
      <div className="sticky top-[65px] z-10 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold">
            {hasil ? `Selesai • ${hasil.benar} benar penuh, ${hasil.sebagian} sebagian, ${hasil.salah} salah` : `Diisi ${dijawab} dari ${total} soal`}
          </span>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            {hasil ? `Skor: ${skor} / ${maksSkor} (${hasil.nilai}%)` : 'Nilai tertinggi disimpan'}
          </span>
        </div>

        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${(dijawab / total) * 100}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {soal.map((s, i) => {
            const k: HasilItem | undefined = hasil?.catatan[i]
            const sudahIsi = soalTerjawab(s, draf[i])
            let gaya = sudahIsi
              ? 'bg-primary text-white hover:bg-blue-700'
              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
            if (k) {
              gaya =
                k.poin >= poinPerSoal
                  ? 'bg-success text-white'
                  : k.poin > 0
                    ? 'bg-primary/20 text-primary'
                    : 'bg-danger text-white'
            }
            return (
              <button
                key={i}
                type="button"
                onClick={() => lompat(`soal-${i}`)}
                aria-label={`Ke soal ${i + 1}`}
                className={`h-7 w-7 rounded-full text-xs font-bold transition ${gaya}`}
              >
                {i + 1}
              </button>
            )
          })}

          {!hasil ? (
            <button
              type="button"
              disabled={menyimpan}
              onClick={() => setKonfirmasiBuka(true)}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-success px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
            >
              <Send size={13} /> {menyimpan ? 'Mengirim…' : 'Submit Jawaban'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => lompat('hasil')}
              className="ml-auto rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Lihat Hasil
            </button>
          )}
        </div>
      </div>

      {gagalSimpan && (
        <div role="alert" className="rounded-2xl border border-danger/30 bg-red-50 p-4 text-sm text-danger">
          <p className="font-bold">Gagal mengirim jawaban kuis</p>
          <p className="mt-1">{gagalSimpan}</p>
          <button
            type="button"
            disabled={menyimpan}
            onClick={() => void submitKuis()}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-danger px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            <RotateCcw size={14} /> {menyimpan ? 'Mengirim ulang…' : 'Coba Lagi'}
          </button>
        </div>
      )}

      {/* ===== Semua soal dalam satu halaman ===== */}
      {soal.map((s, i) => {
        const k: HasilItem | undefined = hasil?.catatan[i]
        const penuh = !!k && k.poin >= poinPerSoal
        const pilihanDipilih = draf[i]?.pilihan

        return (
          <section
            key={i}
            id={`soal-${i}`}
            className="scroll-mt-44 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2 font-semibold">
                Soal {i + 1}
                {s.jenis !== 'pilihan' && (
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {labelJenis[s.jenis]}
                  </span>
                )}
              </span>
              {k ? (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    penuh ? 'bg-green-100 text-success' : k.poin > 0 ? 'bg-primary/10 text-primary' : 'bg-red-100 text-danger'
                  }`}
                >
                  +{k.poin} / {poinPerSoal} poin
                </span>
              ) : soalTerjawab(s, draf[i]) ? (
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  Sudah diisi
                </span>
              ) : (
                <span className="text-xs text-slate-400">Belum dijawab</span>
              )}
            </div>

            {s.skenario && (
              <p className="mt-4 whitespace-pre-line rounded-xl bg-primary/5 p-4 text-sm text-slate-700">{s.skenario}</p>
            )}
            <h2 className="mt-4 text-lg font-bold">{s.pertanyaan}</h2>

            {s.jenis === 'pilihan' ? (
              <div className="mt-4 space-y-2">
                {s.pilihan.map((teks, j) => {
                  let gaya = 'border-slate-200 hover:bg-slate-50'
                  if (k) {
                    if (j === s.benar) gaya = 'border-success bg-green-50'
                    else if (j === k.pilihan) gaya = 'border-danger bg-red-50'
                  } else if (pilihanDipilih === j) {
                    gaya = 'border-primary bg-primary/5 ring-2 ring-primary/20'
                  }

                  return (
                    <button
                      key={j}
                      type="button"
                      disabled={terkunci}
                      onClick={() => updateDraf(i, { pilihan: j })}
                      className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${gaya}`}
                    >
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                          !k && pilihanDipilih === j ? 'bg-primary text-white' : 'bg-slate-100'
                        }`}
                      >
                        {String.fromCharCode(65 + j)}
                      </span>
                      <span>{teks}</span>
                    </button>
                  )
                })}
              </div>
            ) : s.jenis === 'cli' ? (
              <SoalCliKartu
                key={`${percobaan}-${i}`}
                soal={s}
                terkunci={terkunci}
                nilaiAwal={draf[i]?.teks}
                onChangeDraft={(teks) => updateDraf(i, { teks })}
              />
            ) : s.jenis === 'sql' ? (
              <SoalSqlKartu
                key={`${percobaan}-${i}`}
                soal={s}
                terkunci={terkunci}
                nilaiAwal={draf[i]?.teks}
                onChangeDraft={(teks) => updateDraf(i, { teks })}
              />
            ) : s.jenis === 'normalisasi' ? (
              <SoalNormalisasiKartu
                key={`${percobaan}-${i}`}
                soal={s}
                terkunci={terkunci}
                nilaiAwal={draf[i]?.normalisasi}
                onChangeDraft={(normalisasi) => updateDraf(i, { normalisasi })}
              />
            ) : (
              <div className="mt-4">
                <div className={terkunci ? 'pointer-events-none opacity-80' : ''}>
                  <KanvasSoal
                    key={`${percobaan}-${i}`}
                    indeks={i}
                    awal={erdAwalMap[i]}
                    simpan={simpanErd}
                  />
                </div>
                {!terkunci && (
                  <p className="mt-2 text-xs text-slate-500">
                    Rancangan ERD tersimpan otomatis ke draf dan dinilai saat kamu menekan Submit Jawaban.
                  </p>
                )}
              </div>
            )}

            {k && s.jenis === 'pilihan' && (
              <div className={`mt-4 rounded-xl p-4 text-sm ${penuh ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                <p className="flex items-center gap-2 font-semibold">
                  {penuh ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                  {penuh ? `Benar! +${poinPerSoal} poin` : k.pilihan === -1 ? 'Tidak dijawab (0 poin).' : 'Belum tepat.'}
                </p>
                <p className="mt-1">{s.pembahasan}</p>
              </div>
            )}

            {k && s.jenis !== 'pilihan' && (
              <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm">
                <p className="font-semibold">
                  +{k.poin} poin • {(k.syarat ?? []).filter((x) => x.ok).length}/{(k.syarat ?? []).length} syarat terpenuhi
                </p>
                <DaftarSyarat syarat={k.syarat ?? []} />
                <p className="mt-3 text-slate-600">{s.pembahasan}</p>
              </div>
            )}
          </section>
        )
      })}

      {/* ===== Tombol Submit Utama sebelum hasil ===== */}
      {!hasil && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-slate-600">
            Sudah memeriksa semua jawaban? {dijawab} dari {total} soal telah diisi.
          </p>
          <button
            type="button"
            disabled={menyimpan}
            onClick={() => setKonfirmasiBuka(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-success px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={16} /> {menyimpan ? 'Menyimpan Jawaban…' : 'Submit Jawaban'}
          </button>
        </section>
      )}

      {/* ===== Hasil akhir (muncul setelah Submit berhasil) ===== */}
      {hasil && (
        <section
          id="hasil"
          className="scroll-mt-44 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm"
        >
          <Trophy size={40} className="mx-auto text-primary" />
          <p role="status" className="mt-3 text-sm font-semibold text-success">
            Nilai berhasil disimpan ke database.
          </p>
          <h2 className="mt-3 text-2xl font-extrabold">{lulus ? 'Kuis Selesai!' : 'Kuis Selesai, Ayo Coba Lagi!'}</h2>

          <p className="mt-4 text-5xl font-extrabold text-primary">
            {hasil.nilai}
            <span className="text-xl text-slate-400"> / 100</span>
          </p>
          <div className="mt-3 flex justify-center">
            <Bintang jumlah={bintang} ukuran={32} />
          </div>

          <div className="mx-auto mt-4 grid max-w-md grid-cols-3 gap-2 rounded-xl bg-surface p-3 text-xs">
            <div>
              <p className="text-slate-500">Benar Penuh</p>
              <p className="mt-0.5 text-base font-bold text-success">{hasil.benar}</p>
            </div>
            <div>
              <p className="text-slate-500">Sebagian</p>
              <p className="mt-0.5 text-base font-bold text-primary">{hasil.sebagian}</p>
            </div>
            <div>
              <p className="text-slate-500">Salah / Kosong</p>
              <p className="mt-0.5 text-base font-bold text-danger">{hasil.salah}</p>
            </div>
          </div>

          <p className={`mt-4 text-sm font-semibold ${lulus ? 'text-success' : 'text-danger'}`}>
            {lulus ? `Lulus KKM (${kkm})` : `Belum mencapai KKM (${kkm}). Fase ini selesai setelah skormu mencapai KKM.`}
          </p>
          {rekorBaru && (
            <p className="mt-2 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-success">
              Skor terbaik baru!
            </p>
          )}
          <p className="mt-2 text-xs text-slate-500">
            Catatan: jika mengulang kuis, nilai tertinggi yang tercatat pada rekap ketuntasan dan seluruh percobaan dicatat pada riwayat.
          </p>
          {target && (
            <p className="mt-2 text-sm text-slate-600">
              Raih skor {target.minSkor} untuk mendapatkan {target.bintang} bintang.
            </p>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={ulang}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <RotateCcw size={16} /> Ulangi Kuis
            </button>
            <Link
              to={`/modul/${modulId}`}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold hover:bg-slate-50"
            >
              Kembali ke Modul
            </Link>
          </div>
        </section>
      )}

      {/* ===== Dialog Konfirmasi Submit ===== */}
      <Modal buka={konfirmasiBuka} tutup={() => !menyimpan && setKonfirmasiBuka(false)} lebar="max-w-md">
        <h2 className="pr-6 text-xl font-extrabold text-secondary">Yakin ingin mengumpulkan jawaban?</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Setelah dikumpulkan, jawabanmu akan dinilai dan disimpan ke rekap nilai.
        </p>
        {nomorBelumDijawab.length > 0 && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">Masih ada {nomorBelumDijawab.length} soal yang belum dijawab</p>
              <p className="mt-1 text-xs leading-5">
                Nomor soal: {nomorBelumDijawab.join(', ')}. Soal yang belum dijawab akan mendapat nilai 0.
              </p>
            </div>
          </div>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            disabled={menyimpan}
            onClick={() => setKonfirmasiBuka(false)}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Periksa Lagi
          </button>
          <button
            type="button"
            disabled={menyimpan}
            onClick={() => void submitKuis()}
            className="inline-flex items-center gap-2 rounded-xl bg-success px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={15} /> {menyimpan ? 'Mengirim…' : 'Ya, Kumpulkan'}
          </button>
        </div>
      </Modal>

      <RekapKuisModulModal modulId={modulId} buka={rekapBuka} tutup={() => setRekapBuka(false)} />
    </div>
  )
}
