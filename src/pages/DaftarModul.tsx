import ModulCard from '../components/ModulCard'
import { daftarModul } from '../data/modul'

export default function DaftarModul() {
  return (
    <div className="space-y-6">
      <header className="ui-card p-6">
        <h1 className="text-2xl font-bold tracking-tight text-secondary sm:text-3xl">Daftar Modul</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          Pilih modul untuk mulai belajar. Tiap modul terdiri atas tiga fase: konseptual, interaktif, dan evaluasi.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {daftarModul.map((m) => (
          <ModulCard key={m.id} modul={m} />
        ))}
      </div>
    </div>
  )
}
