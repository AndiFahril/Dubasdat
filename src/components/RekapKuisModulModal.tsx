import { CheckCircle2, XCircle } from 'lucide-react'
import Modal from './Modal'
import Bintang from './Bintang'
import { daftarChallenge } from '../data/kuis/index'
import { useDetailModul } from '../lib/materiStore'
import { hitungBintang } from '../lib/bintang'
import { useDataBelajar } from '../lib/useDataBelajar'

type Props = {
  modulId: string
  buka: boolean
  tutup: () => void
}

function formatTanggal(iso?: string) {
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

export default function RekapKuisModulModal({ modulId, buka, tutup }: Props) {
  const { data } = useDataBelajar()
  const { detail: modulDetail } = useDetailModul(modulId)
  const modulData = data.modul[modulId]
  const challenge = daftarChallenge[modulId]
  const kkm = modulDetail?.fase3.kkm ?? 75
  const judulModul = modulDetail?.judul ?? modulId

  const detail = modulData?.detail
  const skor = modulData?.skor ?? detail?.nilai ?? null
  const sudahAda = modulData?.dikerjakan && detail && challenge

  return (
    <Modal buka={buka} tutup={tutup} lebar="max-w-3xl">
      <div className="pr-8">
        <h2 className="text-xl font-extrabold text-secondary">{judulModul}</h2>
      </div>

      {!sudahAda ? (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
          <p className="text-sm font-semibold text-secondary">Belum ada rekapan hasil untuk modul ini.</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Kerjakan dan tekan tombol <strong>Submit Jawaban</strong> agar skor, jawabanmu, dan kunci jawaban tersimpan di sini.
          </p>
          <button
            type="button"
            onClick={tutup}
            className="mt-4 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Tutup
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {/* Ringkasan Skor */}
          <div className="rounded-2xl border border-slate-200 bg-surface p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-slate-500">Nilai Terbaik Tersimpan</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-primary">{skor ?? 0}</span>
                  <span className="text-sm text-slate-400">/ 100</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Terakhir diperbarui: {formatTanggal(modulData.updatedAt)}
                </p>
              </div>
              <div className="text-right">
                <Bintang jumlah={hitungBintang(skor ?? 0)} ukuran={22} />
                <p
                  className={`mt-2 text-xs font-bold ${
                    (skor ?? 0) >= kkm ? 'text-success' : 'text-danger'
                  }`}
                >
                  {(skor ?? 0) >= kkm ? `Lulus KKM (${kkm})` : `Belum Mencapai KKM (${kkm})`}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-200 pt-3 text-center text-xs">
              <div className="rounded-xl bg-white p-2.5">
                <p className="text-slate-500">Benar Penuh</p>
                <p className="mt-0.5 text-base font-bold text-success">{detail.benar}</p>
              </div>
              <div className="rounded-xl bg-white p-2.5">
                <p className="text-slate-500">Sebagian</p>
                <p className="mt-0.5 text-base font-bold text-primary">{detail.sebagian}</p>
              </div>
              <div className="rounded-xl bg-white p-2.5">
                <p className="text-slate-500">Salah / Kosong</p>
                <p className="mt-0.5 text-base font-bold text-danger">{detail.salah}</p>
              </div>
            </div>
          </div>

          {/* Rincian Per Soal: Jawaban Peserta & Kunci Jawaban */}
          <div className="max-h-[50vh] space-y-3 overflow-y-auto pr-1">
            {challenge.soal.map((s, i) => {
              const c = detail.catatan[i]
              const poin = c?.poin ?? 0
              const penuh = poin >= challenge.poinPerSoal

              return (
                <article key={i} className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-secondary">Soal {i + 1}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        penuh
                          ? 'bg-green-100 text-success'
                          : poin > 0
                            ? 'bg-primary/10 text-primary'
                            : 'bg-red-100 text-danger'
                      }`}
                    >
                      {penuh ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                      +{poin} / {challenge.poinPerSoal} poin
                    </span>
                  </div>

                  <p className="mt-2 font-medium text-slate-800">{s.pertanyaan}</p>

                  {s.jenis === 'pilihan' ? (
                    <div className="mt-3 space-y-1.5 text-xs">
                      <p className="rounded-lg bg-slate-50 px-3 py-2">
                        <span className="font-semibold text-slate-600">Jawaban Anda: </span>
                        {c?.pilihan != null && c.pilihan >= 0 && s.pilihan[c.pilihan] ? (
                          <span className={penuh ? 'font-bold text-success' : 'font-bold text-danger'}>
                            {String.fromCharCode(65 + c.pilihan)}. {s.pilihan[c.pilihan]}
                          </span>
                        ) : (
                          <span className="italic text-slate-400">Tidak dijawab</span>
                        )}
                      </p>
                      <p className="rounded-lg bg-green-50 px-3 py-2 text-green-900">
                        <span className="font-semibold">Kunci Jawaban: </span>
                        <span className="font-bold">
                          {String.fromCharCode(65 + s.benar)}. {s.pilihan[s.benar]}
                        </span>
                      </p>
                    </div>
                  ) : (
                    <div className="mt-3 space-y-2 text-xs">
                      {c?.teks !== undefined && (
                        <div className="rounded-lg bg-slate-50 p-3">
                          <p className="font-semibold text-slate-600">Jawaban Anda:</p>
                          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap font-mono text-slate-800">
                            {c.teks.trim() || '(kosong)'}
                          </pre>
                        </div>
                      )}

                      {c?.syarat && c.syarat.length > 0 && (
                        <ul className="space-y-1 rounded-lg bg-slate-50 p-3">
                          {c.syarat.map((sy, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              {sy.ok ? (
                                <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-success" />
                              ) : (
                                <XCircle size={14} className="mt-0.5 shrink-0 text-danger" />
                              )}
                              <span className={sy.ok ? 'text-slate-700' : 'text-danger'}>{sy.teks}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {s.jenis === 'sql' && (
                        <div className="rounded-lg bg-green-50 p-3 text-green-900">
                          <p className="font-semibold">Kunci Jawaban (Referensi SQL):</p>
                          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap font-mono">{s.jawaban}</pre>
                        </div>
                      )}
                    </div>
                  )}

                  <p className="mt-2.5 text-xs leading-5 text-slate-600">
                    <strong>Pembahasan:</strong> {s.pembahasan}
                  </p>
                </article>
              )
            })}
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={tutup}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
