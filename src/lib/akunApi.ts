import type { Session } from '@supabase/supabase-js'
import type { Pendaftaran, User } from '../context/auth'
import { backend, supabase } from './supabase'
type Login = { user: User; session: Pick<Session, 'access_token' | 'refresh_token'> }
async function pasang(data: Login) {
  const { error } = await supabase().auth.setSession(data.session)
  if (error) throw new Error('Sesi baru belum dapat disimpan. Silakan masuk kembali.')
  return data.user
}
export async function sesiAkun() {
  const { data, error } = await supabase().auth.getSession()
  if (error) throw new Error('Sesi akun belum dapat dibaca.')
  if (!data.session) { await backend('health', {}, undefined, true); return null }
  try { return (await backend<{ user: User }>('sesi')).user }
  catch (e) { await supabase().auth.signOut({ scope: 'local' }); throw e }
}
export async function masukAkun(nis: string, password: string) {
  return pasang(await backend<Login>('login', { nis, password }, undefined, true))
}
export async function daftarAkun(data: Pendaftaran) {
  return (await backend<{ pesan: string }>('daftar', { ...data }, undefined, true)).pesan
}
export async function keluarAkun() {
  try { if ((await supabase().auth.getSession()).data.session) await backend('logout') }
  finally { await supabase().auth.signOut({ scope: 'local' }) }
}
export async function gantiPasswordAkun(uid: number, passwordLama: string, passwordBaru: string) {
  return pasang(await backend<Login>('ganti-password', { passwordLama, passwordBaru }, uid))
}
export function apiBelajar<T>(uid: number, data?: Record<string, unknown>) {
  return backend<T>(String(data?.aksi ?? 'snapshot'), data, uid)
}
