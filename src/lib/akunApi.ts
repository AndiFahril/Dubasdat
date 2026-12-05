import type { Session } from '@supabase/supabase-js'
import type { Pendaftaran, User } from '../context/auth'
import type { SnapshotBelajar } from './dataBelajar'
import { backend, supabase } from './supabase'

type Login = { user: User; data?: SnapshotBelajar; session: Pick<Session, 'access_token' | 'refresh_token'> }
export type SesiHasil = { user: User; data?: SnapshotBelajar }

async function pasang(res: Login): Promise<SesiHasil> {
  const { error } = await supabase().auth.setSession(res.session)
  if (error) throw new Error('Sesi baru belum dapat disimpan. Silakan masuk kembali.')
  return { user: res.user, data: res.data }
}

export async function sesiAkun(): Promise<SesiHasil | null> {
  const { data, error } = await supabase().auth.getSession()
  if (error) throw new Error('Sesi akun belum dapat dibaca.')
  if (!data.session) return null
  try {
    return await backend<SesiHasil>('sesi')
  } catch (e) {
    await supabase().auth.signOut({ scope: 'local' })
    throw e
  }
}

export async function masukAkun(nis: string, password: string): Promise<SesiHasil> {
  return pasang(await backend<Login>('login', { nis, password }, undefined, true))
}

export async function daftarAkun(data: Pendaftaran) {
  return (await backend<{ pesan: string }>('daftar', { ...data }, undefined, true)).pesan
}

export async function keluarAkun() {
  try {
    if ((await supabase().auth.getSession()).data.session) await backend('logout')
  } finally {
    await supabase().auth.signOut({ scope: 'local' })
  }
}

export async function gantiPasswordAkun(uid: number, passwordLama: string, passwordBaru: string): Promise<SesiHasil> {
  return pasang(await backend<Login>('ganti-password', { passwordLama, passwordBaru }, uid))
}

export function apiBelajar<T>(uid: number, data?: Record<string, unknown>) {
  return backend<T>(String(data?.aksi ?? 'snapshot'), data, uid)
}
