import type { PendalamanMateri } from '../data/materi/types'

export default function PendalamanSection({ data }: { data: PendalamanMateri }) {
  return (
    <div className="space-y-6">
      {data.subbagian.map((sub, idx) => (
        <article key={idx} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="text-xl font-bold text-secondary">{sub.judul}</h3>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700 sm:text-base">
            {sub.paragraf.map((p, pIdx) => (
              <p key={pIdx}>{p}</p>
            ))}
          </div>

          {sub.poin && sub.poin.length > 0 && (
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
              {sub.poin.map((item, iIdx) => (
                <li key={iIdx}>{item}</li>
              ))}
            </ul>
          )}

          {sub.contoh && (
            <div className="mt-5 rounded-xl border border-primary/15 bg-primary/5 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-primary">{sub.contoh.judul}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{sub.contoh.isi}</p>
              {sub.contoh.kode && (
                <pre className="mt-3 overflow-x-auto rounded-lg bg-editor p-3.5 font-mono text-xs leading-6 text-slate-100">
                  {sub.contoh.kode}
                </pre>
              )}
            </div>
          )}
        </article>
      ))}

      {data.tabelRingkasan && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
            <h3 className="text-sm font-bold text-secondary">{data.tabelRingkasan.judul}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-primary/5 text-xs uppercase text-slate-600">
                <tr>
                  {data.tabelRingkasan.header.map((h) => (
                    <th key={h} className="whitespace-nowrap px-4 py-3 font-bold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.tabelRingkasan.baris.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/70">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-4 py-3 leading-relaxed text-slate-700">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
