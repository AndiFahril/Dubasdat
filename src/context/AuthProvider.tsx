import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AuthContext, type User, type Pendaftaran } from './auth'
import { daftarAkun, keluarAkun, masukAkun, sesiAkun, gantiPasswordAkun } from '../lib/akunApi'
import { bersihkanDataBelajar, muatDataBelajar, tungguPenyimpanan } from '../lib/dataBelajar'
import { supabase } from '../lib/supabase'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const manualAuthRef = useRef(false)

  useEffect(() => {
    // Tab lain berganti akun: segera buang cache tampilan akun lama.
    const identity = (value: string | null) => {
      try {
        return value ? ((JSON.parse(value) as { user?: { id?: string } }).user?.id ?? null) : null
      } catch {
        return null
      }
    }
    const berubah = (event: StorageEvent) => {
      if (
        event.key === null ||
        (event.key === 'dubasdat-supabase-auth-v1' && identity(event.oldValue) !== identity(event.newValue))
      ) {
        bersihkanDataBelajar()
        window.location.reload()
      }
    }
    window.addEventListener('storage', berubah)
    return () => window.removeEventListener('storage', berubah)
  }, [])

  useEffect(() => {
    let aktif = true
    try {
      localStorage.removeItem('basisdata-user')
    } catch {
      /* storage opsional */
    }

    async function pulihkanSesi() {
      try {
        const sb = supabase()
        await sb.auth.getSession()
        const u = await sesiAkun()
        if (!aktif) return
        if (u && !u.wajibGantiPassword) await muatDataBelajar(u.id)
        else bersihkanDataBelajar()
        if (aktif) {
          setUser(u)
          setError(null)
        }
      } catch (e: unknown) {
        if (aktif) setError(e instanceof Error ? e.message : 'Backend belum terhubung.')
      } finally {
        if (aktif) setLoading(false)
      }
    }

    void pulihkanSesi()

    let subscription: { unsubscribe: () => void } | undefined
    try {
      const { data } = supabase().auth.onAuthStateChange((event) => {
        if (!aktif || manualAuthRef.current) return
        if (event === 'SIGNED_OUT') {
          bersihkanDataBelajar()
          setUser(null)
          setError(null)
        } else if (event === 'TOKEN_REFRESHED') {
          void sesiAkun()
            .then(async (u) => {
              if (!aktif) return
              if (u && !u.wajibGantiPassword) await muatDataBelajar(u.id)
              if (aktif) setUser(u)
            })
            .catch(() => {
              /* abaikan error refresh latar belakang */
            })
        }
      })
      subscription = data.subscription
    } catch {
      /* konfigurasi supabase belum siap */
    }

    return () => {
      aktif = false
      subscription?.unsubscribe()
    }
  }, [])

  async function periksaSesi() {
    setLoading(true)
    try {
      const u = await sesiAkun()
      if (u && !u.wajibGantiPassword) await muatDataBelajar(u.id)
      else bersihkanDataBelajar()
      setUser(u)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Backend belum terhubung.')
    } finally {
      setLoading(false)
    }
  }

  async function login(nis: string, password: string) {
    manualAuthRef.current = true
    try {
      const u = await masukAkun(nis, password)
      if (!u.wajibGantiPassword) await muatDataBelajar(u.id)
      else bersihkanDataBelajar()
      setUser(u)
      setError(null)
      return u
    } finally {
      manualAuthRef.current = false
    }
  }

  async function daftar(data: Pendaftaran) {
    return daftarAkun(data)
  }

  async function logout() {
    manualAuthRef.current = true
    await tungguPenyimpanan()
    try {
      await keluarAkun()
    } finally {
      bersihkanDataBelajar()
      setUser(null)
      setError(null)
      manualAuthRef.current = false
    }
  }

  async function gantiPassword(passwordLama: string, passwordBaru: string) {
    if (!user) throw new Error('Masuk terlebih dahulu.')
    manualAuthRef.current = true
    try {
      const u = await gantiPasswordAkun(user.id, passwordLama, passwordBaru)
      if (user.wajibGantiPassword) await muatDataBelajar(u.id)
      setUser(u)
      setError(null)
      return u
    } finally {
      manualAuthRef.current = false
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, login, daftar, logout, periksaSesi, gantiPassword }}>
      {children}
    </AuthContext.Provider>
  )
}
