import type { LucideIcon } from 'lucide-react'

type Props = { ikon: LucideIcon; label: string; nilai: string }

export default function StatCard({ ikon: Ikon, label, nilai }: Props) {
  return (
    <div className="ui-card flex items-center gap-3.5 p-4">
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-primary/10 text-primary">
        <Ikon size={20} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
        <p className="mt-0.5 text-sm font-bold leading-snug text-secondary tabular-nums">{nilai}</p>
      </div>
    </div>
  )
}
