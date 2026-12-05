import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AuthContext, type User, type Pendaftaran } from './auth'
import { daftarAkun, keluarAkun, masukAkun, sesiAkun, gantiPasswordAkun, type SesiHasil } from '../lib/akunApi'
import {
  bersihkanDataBelajar,
  muatDataBelajar,
  pasangDataBelajar,
  tungguPenyimpanan,
  type SnapshotBelajar,
} from '../lib/dataBelajar'
import { supabase } from '../lib/supabase'

const CACHE_KEY = 'dubasdat-session-cache-v1'

function bacaCacheSesi(): { user: User; data?: SnapshotBelajar } | null {
  try {
    if (!localStorage.getItem('dubasdat-supabase-auth-v1')) return null
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { user?: User; data?: SnapshotBelajar }
    return parsed?.user ? { user: parsed.user, data: parsed.data } : null
  } catch {
    return null
  }
}

function simpanCacheSesi(hasil: SesiHasil | null) {
  try {
    if (!hasil) sessionStorage.removeItem(CACHE_KEY)
    else sessionStorage.setItem(CACHE_KEY, JSON.stringify({ user: hasil.user, data: hasil.data }))
  } catch {
    /* abaikan jika storage tidak tersedia */
  }
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const initialCache = bacaCacheSesi()
  const [user, setUser] = useState<User | null>(() => {
    if (initialCache?.user && initialCache.data && !initialCache.user.wajibGantiPassword) {
      try {
        pasangDataBelajar(initialCache.user.id, initialCache.data)
      } catch {
        /* abaikan cache tidak cocok */
      }
    }
    return initialCache?.user ?? null
  })
  const [loading, setLoading] = useState(() => {
    if (initialCache?.user) return false
    try {
      return !!localStorage.getItem('dubasdat-supabase-auth-v1')
    } catch {
      return false
    }
  })
  const [error, setError] = useState<string | null>(null)
  const manualAuthRef = useRef(false)

  async function terapkanSesi(res: SesiHasil | null) {
    if (!res) {
      bersihkanDataBelajar()
      simpanCacheSesi(null)
      setUser(null)
      setError(null)
      return null
    }
    const { user: u, data } = res
    if (u.wajibGantiPassword) {
      bersihkanDataBelajar()
    } else if (data) {
      pasangDataBelajar(u.id, data)
    } else {
      await muatDataBelajar(u.id)
    }
    simpanCacheSesi(res)
    setUser(u)
    setError(null)
    return u
  }

  useEffect(() => {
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
        simpanCacheSesi(null)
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
        const res = await sesiAkun()
        if (!aktif) return
        await terapkanSesi(res)
      } catch (e: unknown) {
        if (aktif) {
          simpanCacheSesi(null)
          bersihkanDataBelajar()
          setUser(null)
          setError(e instanceof Error ? e.message : 'Backend belum terhubung.')
        }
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
          simpanCacheSesi(null)
          setUser(null)
          setError(null)
        } else if (event === 'TOKEN_REFRESHED') {
          void sesiAkun()
            .then(async (res) => {
              if (!aktif) return
              await terapkanSesi(res)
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
      await terapkanSesi(await sesiAkun())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Backend belum terhubung.')
    } finally {
      setLoading(false)
    }
  }

  async function login(nis: string, password: string) {
    manualAuthRef.current = true
    try {
      const u = await terapkanSesi(await masukAkun(nis, password))
      if (!u) throw new Error('Gagal memulai sesi.')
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
      simpanCacheSesi(null)
      setUser(null)
      setError(null)
      manualAuthRef.current = false
    }
  }

  async function gantiPassword(passwordLama: string, passwordBaru: string) {
    if (!user) throw new Error('Masuk terlebih dahulu.')
    manualAuthRef.current = true
    try {
      const u = await terapkanSesi(await gantiPasswordAkun(user.id, passwordLama, passwordBaru))
      if (!u) throw new Error('Gagal memperbarui sesi.')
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
