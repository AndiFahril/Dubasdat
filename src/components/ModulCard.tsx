import { Link } from 'react-router-dom'
import { ArrowRight, Clock, Play, Timer } from 'lucide-react'
import Ilustrasi from './Ilustrasi'
import type { Modul } from '../data/modul'

export default function ModulCard({ modul }: { modul: Modul }) {
  const kuis = modul.jenis === 'kuis'

  return (
    <article className="ui-card-interactive flex flex-col p-5">
      <div className="flex items-center justify-between gap-2">
        <span className={`font-mono text-xs font-bold ${kuis ? 'text-success' : 'text-primary'}`}>
          {modul.kode.startsWith('MOD-') ? `Modul ${modul.kode.slice(4)}` : modul.kode}
        </span>
        <span className="rounded-[6px] border border-slate-900/10 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-muted">
          {modul.label}
        </span>
      </div>

      <h3 className="mt-3 text-lg font-bold tracking-tight text-secondary">{modul.judul}</h3>

      <div className="mt-3 grid h-36 place-items-center rounded-[10px] bg-primary/[0.04] p-3">
        <Ilustrasi nama={modul.gambar} className="h-full w-full" />
      </div>

      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{modul.deskripsi}</p>

      <div className="mt-auto flex items-center justify-between gap-2 pt-5">
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted tabular-nums">
          {kuis ? <Timer size={14} /> : <Clock size={14} />}
          {kuis ? `Durasi: ${modul.durasiMenit} Menit` : `Estimasi: ${modul.jp} JP`}
        </span>

        <Link
          to={kuis ? '/kuis' : `/modul/${modul.id}`}
          className={`inline-flex min-h-10 items-center gap-1.5 rounded-[10px] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
            kuis ? 'bg-success hover:bg-green-800' : 'bg-primary hover:bg-primary-hover'
          }`}
        >
          {kuis ? 'Mulai Tantangan' : 'Mulai Belajar'}
          {kuis ? <Play size={14} /> : <ArrowRight size={14} />}
        </Link>
      </div>
    </article>
  )
}
