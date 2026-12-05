import { useState, type FormEvent } from 'react'
import { BookOpen, CheckCircle2, Plus, RotateCcw, Save, Trash2, XCircle } from 'lucide-react'
import Modal from './Modal'
import { daftarModul } from '../data/modul'
import type { ModulDetail, SubbagianMateri } from '../data/materi/types'
import { resetMateriAdmin, simpanMateriAdmin, useDetailModul } from '../lib/materiStore'

const modulList = daftarModul.filter((m) => m.jenis === 'modul')

function ekstrakYoutubeId(input: string) {
  const s = input.trim()
  const m = s.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{6,})/)
  return m ? m[1] : s
}

export default function AdminKelolaMateri({ uid }: { uid: number }) {
  const [modulId, setModulId] = useState('mod-01')
  const { detail, bawaan, isCustom, updatedAt } = useDetailModul(modulId)
  const [notif, setNotif] = useState<{ tipe: 'sukses' | 'gagal'; pesan: string } | null>(null)

  if (!detail || !detail.materi) {
    return <p className="py-6 text-sm text-slate-500">Memuat data materi modul…</p>
  }

  return (
    <EditorMateri
      key={`${modulId}:${updatedAt ?? 'default'}`}
      uid={uid}
      modulId={modulId}
      setModulId={(id) => {
        setModulId(id)
        setNotif(null)
      }}
      detail={detail}
      bawaan={bawaan}
      isCustom={isCustom}
      updatedAt={updatedAt}
      notif={notif}
      setNotif={setNotif}
    />
  )
}

type EditorProps = {
  uid: number
  modulId: string
  setModulId: (id: string) => void
  detail: ModulDetail
  bawaan: ModulDetail | undefined
  isCustom: boolean
  updatedAt: string | null
  notif: { tipe: 'sukses' | 'gagal'; pesan: string } | null
  setNotif: (n: { tipe: 'sukses' | 'gagal'; pesan: string } | null) => void
}

function EditorMateri({
  uid,
  modulId,
  setModulId,
  detail,
  bawaan,
  isCustom,
  updatedAt,
  notif,
  setNotif,
}: EditorProps) {
  const [form, setForm] = useState<ModulDetail>(() => structuredClone(detail))
  const [sibuk, setSibuk] = useState(false)
  const [bukaReset, setBukaReset] = useState(false)

  if (!form.materi) {
    return <p className="py-6 text-sm text-slate-500">Memuat data materi modul…</p>
  }

  const m = form.materi

  function updateMateri(updater: (prev: NonNullable<ModulDetail['materi']>) => NonNullable<ModulDetail['materi']>) {
    setForm((prev) => (prev?.materi ? { ...prev, materi: updater(prev.materi) } : prev))
  }

  function tambahSubbagian() {
    updateMateri((prev) => {
      const pendalaman = prev.pendalaman ?? {
        judul: 'Pendalaman Materi',
        pengantar: 'Pelajari rincian konsep berikut.',
        subbagian: [],
      }
      const baru: SubbagianMateri = {
        judul: 'Subbagian Baru',
        paragraf: ['Tuliskan penjelasan konsep di sini.'],
        poin: [],
      }
      return { ...prev, pendalaman: { ...pendalaman, subbagian: [...pendalaman.subbagian, baru] } }
    })
  }

  function hapusSubbagian(idx: number) {
    updateMateri((prev) => {
      if (!prev.pendalaman) return prev
      const next = prev.pendalaman.subbagian.filter((_, i) => i !== idx)
      return { ...prev, pendalaman: { ...prev.pendalaman, subbagian: next } }
    })
  }

  function ubahSubbagian(idx: number, patch: Partial<SubbagianMateri>) {
    updateMateri((prev) => {
      if (!prev.pendalaman) return prev
      const next = prev.pendalaman.subbagian.map((s, i) => (i === idx ? { ...s, ...patch } : s))
      return { ...prev, pendalaman: { ...prev.pendalaman, subbagian: next } }
    })
  }

  function tambahPoin() {
    updateMateri((prev) => ({
      ...prev,
      poin: {
        ...prev.poin,
        daftar: [...prev.poin.daftar, { judul: 'Poin Baru', isi: 'Penjelasan singkat poin ini.' }],
      },
    }))
  }

  function hapusPoin(idx: number) {
    updateMateri((prev) => ({
      ...prev,
      poin: {
        ...prev.poin,
        daftar: prev.poin.daftar.filter((_, i) => i !== idx),
      },
    }))
  }

  async function simpan(e: FormEvent) {
    e.preventDefault()
    if (!form || sibuk) return
    setSibuk(true)
    setNotif(null)
    try {
      const payload = structuredClone(form)
      if (payload.materi) {
        payload.materi.video.youtubeId = ekstrakYoutubeId(payload.materi.video.youtubeId)
      }
      const res = await simpanMateriAdmin(uid, modulId, payload)
      setNotif({ tipe: 'sukses', pesan: res.pesan })
    } catch (err) {
      setNotif({ tipe: 'gagal', pesan: err instanceof Error ? err.message : 'Gagal menyimpan materi.' })
    } finally {
      setSibuk(false)
    }
  }

  async function kembalikanDefault() {
    if (sibuk) return
    setSibuk(true)
    setNotif(null)
    try {
      const res = await resetMateriAdmin(uid, modulId)
      if (bawaan) setForm(structuredClone(bawaan))
      setBukaReset(false)
      setNotif({ tipe: 'sukses', pesan: res.pesan })
    } catch (err) {
      setNotif({ tipe: 'gagal', pesan: err instanceof Error ? err.message : 'Gagal mengembalikan materi asli.' })
    } finally {
      setSibuk(false)
    }
  }

  const subbagianList = m.pendalaman?.subbagian ?? []

  return (
    <div className="space-y-6">
      {/* Pemilih Modul & Status Versi */}
      <div className="ui-card flex flex-col gap-4 p-4 sm:p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {modulList.map((mod, idx) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => setModulId(mod.id)}
              className={`min-h-10 rounded-[10px] px-4 py-2 text-sm font-semibold transition-colors ${
                modulId === mod.id
                  ? 'bg-primary text-white shadow-sm'
                  : 'border border-slate-900/15 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              Modul {idx + 1}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isCustom ? (
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-amber-50 px-3 py-1 text-xs font-semibold text-warning">
              Versi Editan Aktif {updatedAt ? `· ${new Date(updatedAt).toLocaleDateString('id-ID')}` : ''}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-slate-100 px-3 py-1 text-xs font-semibold text-muted">
              Materi Asli (Default)
            </span>
          )}

          {isCustom && (
            <button
              type="button"
              disabled={sibuk}
              onClick={() => setBukaReset(true)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-[10px] border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100 disabled:opacity-50"
            >
              <RotateCcw size={14} /> Kembalikan ke Materi Asli
            </button>
          )}
        </div>
      </div>

      {notif && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
            notif.tipe === 'sukses'
              ? 'border-success/30 bg-green-50 text-green-900'
              : 'border-danger/30 bg-red-50 text-danger'
          }`}
        >
          <span className="flex items-center gap-2 font-semibold">
            {notif.tipe === 'sukses' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            {notif.pesan}
          </span>
          <button type="button" onClick={() => setNotif(null)} className="text-xs font-bold underline">
            Tutup
          </button>
        </div>
      )}

      <form onSubmit={(e) => void simpan(e)} className="space-y-6">
        {/* 1. Informasi Umum & Video */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-secondary">
            <BookOpen size={18} className="text-primary" /> Informasi Umum & Video Pengantar
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Judul Modul</label>
              <input
                required
                value={form.judul}
                onChange={(e) => setForm({ ...form, judul: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Judul Materi</label>
              <input
                required
                value={m.judul}
                onChange={(e) => updateMateri((prev) => ({ ...prev, judul: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold">Deskripsi Singkat</label>
              <textarea
                rows={2}
                required
                value={m.deskripsi}
                onChange={(e) => updateMateri((prev) => ({ ...prev, deskripsi: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">ID atau Link Video YouTube</label>
              <input
                value={m.video.youtubeId}
                onChange={(e) =>
                  updateMateri((prev) => ({ ...prev, video: { ...prev.video, youtubeId: e.target.value } }))
                }
                placeholder="Contoh: SWs0j2LzcD4 atau https://youtu.be/..."
                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Durasi Video</label>
                <input
                  value={m.video.durasi}
                  onChange={(e) =>
                    updateMateri((prev) => ({ ...prev, video: { ...prev.video, durasi: e.target.value } }))
                  }
                  placeholder="10:00"
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Estimasi Baca (Menit)</label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={m.estimasiMenit}
                  onChange={(e) =>
                    updateMateri((prev) => ({ ...prev, estimasiMenit: Number(e.target.value) || 15 }))
                  }
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Intisari & Analogi */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-secondary">Intisari & Analogi</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">Judul Intisari</label>
              <input
                required
                value={m.intisari.judul}
                onChange={(e) =>
                  updateMateri((prev) => ({ ...prev, intisari: { ...prev.intisari, judul: e.target.value } }))
                }
                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Penjelasan Intisari</label>
              <textarea
                rows={3}
                required
                value={m.intisari.isi}
                onChange={(e) =>
                  updateMateri((prev) => ({ ...prev, intisari: { ...prev.intisari, isi: e.target.value } }))
                }
                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Judul Analogi</label>
                <input
                  value={m.intisari.analogi?.judul ?? ''}
                  onChange={(e) =>
                    updateMateri((prev) => ({
                      ...prev,
                      intisari: {
                        ...prev.intisari,
                        analogi: { judul: e.target.value, isi: prev.intisari.analogi?.isi ?? '' },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Isi Analogi</label>
                <textarea
                  rows={2}
                  value={m.intisari.analogi?.isi ?? ''}
                  onChange={(e) =>
                    updateMateri((prev) => ({
                      ...prev,
                      intisari: {
                        ...prev.intisari,
                        analogi: { judul: prev.intisari.analogi?.judul ?? '', isi: e.target.value },
                      },
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3. Pendalaman Materi (Subbagian Dinamis) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-secondary">Bagian Pendalaman Materi</h2>
              <p className="text-xs text-slate-500">Tambah, ubah, atau hapus subbagian penjelasan dan contoh kasus.</p>
            </div>
            <button
              type="button"
              onClick={tambahSubbagian}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3.5 py-2 text-xs font-bold text-primary hover:bg-primary/20"
            >
              <Plus size={14} /> Tambah Subbagian
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {subbagianList.map((sub, idx) => (
              <div key={idx} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-bold text-primary">SUBBAGIAN {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => hapusSubbagian(idx)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-danger hover:bg-red-50"
                  >
                    <Trash2 size={13} /> Hapus
                  </button>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Judul Subbagian</label>
                  <input
                    value={sub.judul}
                    onChange={(e) => ubahSubbagian(idx, { judul: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Paragraf Penjelasan (1 paragraf per baris)</label>
                  <textarea
                    rows={3}
                    value={sub.paragraf.join('\n')}
                    onChange={(e) =>
                      ubahSubbagian(idx, {
                        paragraf: e.target.value.split('\n').filter((line) => line.trim().length > 0),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Daftar Poin (opsional, 1 poin per baris)</label>
                  <textarea
                    rows={2}
                    value={(sub.poin ?? []).join('\n')}
                    onChange={(e) => {
                      const lines = e.target.value.split('\n').filter((l) => l.trim().length > 0)
                      ubahSubbagian(idx, { poin: lines.length ? lines : undefined })
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm"
                  />
                </div>
              </div>
            ))}
            {subbagianList.length === 0 && (
              <p className="text-xs text-slate-500">Belum ada subbagian pendalaman. Klik &ldquo;Tambah Subbagian&rdquo; untuk menambahkan.</p>
            )}
          </div>
        </section>

        {/* 4. Poin Ringkasan */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-secondary">Poin Ringkasan</h2>
              <p className="text-xs text-slate-500">Poin-poin penting yang muncul di bagian rangkuman modul.</p>
            </div>
            <button
              type="button"
              onClick={tambahPoin}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3.5 py-2 text-xs font-bold text-primary hover:bg-primary/20"
            >
              <Plus size={14} /> Tambah Poin
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {m.poin.daftar.map((p, idx) => (
              <div key={idx} className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-12">
                <div className="md:col-span-4">
                  <label className="mb-1 block text-xs font-semibold">Judul Poin {idx + 1}</label>
                  <input
                    value={p.judul}
                    onChange={(e) =>
                      updateMateri((prev) => ({
                        ...prev,
                        poin: {
                          ...prev.poin,
                          daftar: prev.poin.daftar.map((item, i) =>
                            i === idx ? { ...item, judul: e.target.value } : item,
                          ),
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white p-2 text-sm"
                  />
                </div>
                <div className="md:col-span-7">
                  <label className="mb-1 block text-xs font-semibold">Penjelasan</label>
                  <input
                    value={p.isi}
                    onChange={(e) =>
                      updateMateri((prev) => ({
                        ...prev,
                        poin: {
                          ...prev.poin,
                          daftar: prev.poin.daftar.map((item, i) =>
                            i === idx ? { ...item, isi: e.target.value } : item,
                          ),
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white p-2 text-sm"
                  />
                </div>
                <div className="flex items-end md:col-span-1">
                  <button
                    type="button"
                    onClick={() => hapusPoin(idx)}
                    aria-label={`Hapus poin ${idx + 1}`}
                    className="rounded-lg border border-red-200 bg-white p-2 text-danger hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tombol Simpan Utama */}
        <div className="flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          {isCustom && (
            <button
              type="button"
              disabled={sibuk}
              onClick={() => setBukaReset(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
            >
              <RotateCcw size={16} /> Kembalikan ke Materi Asli
            </button>
          )}
          <button
            type="submit"
            disabled={sibuk}
            className="inline-flex items-center gap-2 rounded-xl bg-success px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-green-700 disabled:opacity-50"
          >
            <Save size={16} /> {sibuk ? 'Menyimpan…' : 'Simpan Perubahan Materi'}
          </button>
        </div>
      </form>

      {/* Modal Konfirmasi Kembalikan ke Materi Asli */}
      <Modal buka={bukaReset} tutup={() => !sibuk && setBukaReset(false)} lebar="max-w-md">
        <h2 className="pr-6 text-xl font-extrabold text-secondary">Kembalikan ke Materi Asli?</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Versi editan untuk modul ini akan dihapus, dan siswa akan kembali melihat <strong>materi asli (default)</strong> bawaan sistem.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            disabled={sibuk}
            onClick={() => setBukaReset(false)}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={sibuk}
            onClick={() => void kembalikanDefault()}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
          >
            <RotateCcw size={15} /> {sibuk ? 'Memproses…' : 'Ya, Kembalikan'}
          </button>
        </div>
      </Modal>
    </div>
  )
}
