import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, Home, RotateCw } from 'lucide-react'

type Props = { children: ReactNode }
type State = { hasError: boolean; message: string }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Terjadi kesalahan tak terduga saat memuat halaman.',
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="grid min-h-screen place-items-center bg-surface px-4 py-10">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-red-50 text-danger">
            <AlertTriangle size={24} />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-secondary sm:text-2xl">
            Halaman mengalami kendala
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Maaf, terjadi gangguan saat menampilkan halaman ini. Data akunmu tetap aman.
          </p>
          {this.state.message && (
            <p className="mt-3 rounded-xl bg-slate-50 p-3 font-mono text-xs text-slate-600">
              {this.state.message}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <RotateCw size={16} /> Muat Ulang
            </button>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' })
                window.location.href = '/'
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-secondary hover:bg-slate-50"
            >
              <Home size={16} /> Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    )
  }
}
