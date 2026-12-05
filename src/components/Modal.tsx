import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

type Props = { buka: boolean; tutup: () => void; lebar?: string; children: ReactNode }

export default function Modal({ buka, tutup, lebar = 'max-w-lg', children }: Props) {
  useEffect(() => {
    if (!buka) return
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') tutup()
    }
    document.addEventListener('keydown', esc)
    const awal = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', esc)
      document.body.style.overflow = awal
    }
  }, [buka, tutup])

  if (!buka) return null

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onMouseDown={tutup}
    >
      <div
        className={`ui-overlay relative max-h-[90vh] w-full overflow-y-auto p-6 ${lebar}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={tutup}
          aria-label="Tutup dialog"
          className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-[10px] text-slate-400 transition-colors hover:bg-slate-100 hover:text-secondary focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  )
}
