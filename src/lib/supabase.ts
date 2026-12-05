import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | undefined

export class BackendError extends Error {
  code?: string
  status?: number
  constructor(message: string, code?: string, status?: number) {
    super(message)
    this.name = 'BackendError'
    this.code = code
    this.status = status
  }
}

export function supabase() {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!url || !key) {
    throw new Error('Konfigurasi Supabase belum diisi. Isi dua variabel VITE_SUPABASE di Netlify, lalu deploy ulang.')
  }
  client ??= createClient(url, key, {
    auth: {
      storageKey: 'dubasdat-supabase-auth-v1',
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  })
  return client
}

export async function backend<T>(
  aksi: string,
  data: Record<string, unknown> = {},
  akunId?: number,
  publik = false,
): Promise<T> {
  const sb = supabase()
  const { data: { session }, error } = await sb.auth.getSession()
  if (error) {
    console.error('[Supabase Auth Error]', { code: error.code, message: error.message })
    throw new BackendError('Sesi akun belum dapat dibaca. Silakan masuk ulang.', error.code)
  }
  if (!publik && !session) {
    throw new BackendError('Sesi berakhir. Silakan masuk kembali.', 'AUTH_SESSION_MISSING', 401)
  }

  const baseUrl = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '')
  const apiKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!baseUrl || !apiKey) {
    throw new BackendError(
      'Konfigurasi Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY) belum tersedia pada build ini.',
      'MISSING_ENV',
    )
  }

  let r: Response
  try {
    r = await fetch(`${baseUrl}/functions/v1/dubasdat-api`, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        apikey: apiKey,
        ...(!publik && session ? { Authorization: `Bearer ${session.access_token}` } : {}),
        ...(akunId !== undefined ? { 'X-Account-ID': String(akunId) } : {}),
      },
      body: JSON.stringify({ ...data, aksi }),
    })
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Network error'
    console.error('[Supabase Fetch Error]', {
      target: `${baseUrl}/functions/v1/dubasdat-api`,
      origin: window.location.origin,
      error: detail,
    })
    throw new BackendError(
      `Gagal terhubung ke server Supabase (${detail}). Periksa ALLOWED_ORIGINS atau VITE_SUPABASE_URL (${baseUrl}).`,
      'NETWORK_OR_CORS_ERROR',
    )
  }

  let hasil: T & { pesan?: string; message?: string; code?: string }
  try {
    hasil = (await r.json()) as T & { pesan?: string; message?: string; code?: string }
  } catch {
    console.error('[Supabase Edge Error]', { aksi, status: r.status, message: 'Non-JSON response' })
    throw new BackendError(
      'Backend Supabase belum merespons JSON. Periksa deployment Edge Function dubasdat-api.',
      'NON_JSON_RESPONSE',
      r.status,
    )
  }

  if (!r.ok) {
    const msg = hasil.pesan ?? hasil.message ?? 'Layanan akun belum tersedia. Coba kembali.'
    const code = hasil.code ?? `HTTP_${r.status}`
    console.error('[Supabase API Error]', { aksi, status: r.status, code, message: msg })
    throw new BackendError(msg, code, r.status)
  }

  return hasil
}
