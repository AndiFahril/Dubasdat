import { createClient, type Session } from '@supabase/supabase-js'
import initSqlJs from 'sql.js'
import { gradeModul, gradeLevel, kasusById } from '../_shared/grading.mjs'
import { wasmBytes } from '../_shared/wasm.mjs'

type Role = 'siswa' | 'pengajar' | 'admin'
type Profile = {
  id: number
  auth_id: string
  nis: string
  email: string | null
  nama: string
  kelas: string
  role: Role
  is_active: boolean
  wajib_ganti_password: boolean
  session_version: number
  created_at: string
}
type Input = Record<string, unknown>

class ApiError extends Error {
  constructor(public status: number, pesan: string, public code?: string) {
    super(pesan)
  }
}

const env = (key: string) => {
  const value = Deno.env.get(key)
  if (!value) throw new Error(`Missing ${key}`)
  return value
}
const service = () =>
  createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
const anon = () =>
  createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
const origins = new Set(
  (Deno.env.get('ALLOWED_ORIGINS') ?? 'https://dubasdat.netlify.app,http://localhost:5173')
    .split(',')
    .map((v) => v.trim().replace(/\/+$/, ''))
    .filter(Boolean),
)

function originAllowed(origin: string) {
  if (!origin) return true
  if (origins.has(origin)) return true
  if (origin.startsWith('https://dubasdat') && origin.endsWith('.vercel.app')) return true
  return false
}

function check(ok: unknown, pesan: string, status = 422, code?: string): asserts ok {
  if (!ok) throw new ApiError(status, pesan, code)
}
function text(v: unknown) {
  return typeof v === 'string' ? v.trim() : ''
}
function password(v: unknown): string {
  check(
    typeof v === 'string' && [...v].length >= 8 && new TextEncoder().encode(v).length <= 72,
    'Password minimal 8 karakter dan maksimal 72 byte.',
    422,
    'INVALID_PASSWORD',
  )
  return v
}
function user(p: Profile) {
  return {
    id: Number(p.id),
    nis: p.nis,
    email: p.email,
    nama: p.nama,
    kelas: p.kelas,
    role: p.role,
    isActive: p.is_active,
    wajibGantiPassword: p.wajib_ganti_password,
  }
}
function sessionId(token: string) {
  const claims = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
  const id = claims.session_id
  check(typeof id === 'string' && /^[\da-f-]{36}$/i.test(id), 'Sesi tidak valid.', 401, 'INVALID_SESSION')
  return id
}

async function rpc<T>(name: string, args: Input): Promise<T> {
  const query = service().rpc(name, args)
  const { data, error } = await (['app_assert', 'app_password_begin'].includes(name) ? query.single() : query)
  if (error) {
    if (error.code === 'P0001') throw new ApiError(403, error.message, error.code)
    throw new ApiError(400, error.message || `Database RPC ${name} gagal`, error.code)
  }
  return data as T
}

async function limit(key: string, max: number, seconds = 900) {
  check(
    await rpc<boolean>('app_limit', { k: key, maksimum: max, detik: seconds }),
    'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba kembali.',
    429,
    'RATE_LIMITED',
  )
}
async function digest(value: string) {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')
}
async function profile(column: 'nis' | 'email' | 'auth_id' | 'id', value: string | number) {
  const { data, error } = await service().from('app_profiles').select('*').eq(column, value).maybeSingle()
  if (error) throw new ApiError(500, error.message, error.code)
  return data as Profile | null
}
async function signIn(p: Profile, pass: string): Promise<Session> {
  const { data: auth, error: e } = await service().auth.admin.getUserById(p.auth_id)
  if (e || !auth.user?.email) throw new ApiError(503, 'Auth profile unavailable', e?.code)
  const { data, error } = await anon().auth.signInWithPassword({ email: auth.user.email, password: pass })
  check(!error && data.session, 'NIS/email atau password tidak sesuai.', 401, 'INVALID_CREDENTIALS')
  return data.session
}
async function registerSession(p: Profile, session: Session) {
  const sid = sessionId(session.access_token)
  const u = await rpc('app_session_start', { a: p.auth_id, s: sid, v: p.session_version })
  let data: unknown = undefined
  if (!p.wajib_ganti_password) {
    try {
      const snapRes = await rpc<{ data: unknown }>('app_data', { a: p.auth_id, s: sid, aksi: 'snapshot', d: {} })
      data = snapRes.data
    } catch {
      /* abaikan jika snapshot gagal; frontend dapat memuat ulang */
    }
  }
  return { user: u, data, session: { access_token: session.access_token, refresh_token: session.refresh_token } }
}

// sql.js berjalan pada database latihan di memori, terpisah dari data akun PostgreSQL.
let sqlPromise: Promise<Awaited<ReturnType<typeof initSqlJs>>> | undefined
function sqlEngine() {
  sqlPromise ??= initSqlJs({ wasmBinary: wasmBytes().buffer }).catch((e) => {
    sqlPromise = undefined
    throw e
  })
  return sqlPromise
}

export async function handle(req: Request): Promise<Response> {
  const origin = req.headers.get('origin') ?? ''
  const allowed = originAllowed(origin)
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    Vary: 'Origin',
  }
  if (origin && allowed) headers['Access-Control-Allow-Origin'] = origin
  headers['Access-Control-Allow-Headers'] = 'authorization, apikey, content-type, x-account-id, x-client-info'
  headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
  const send = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers })

  if (origin && !allowed) return send({ pesan: `Alamat website (${origin}) belum diizinkan pada backend.` }, 403)
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  if (req.method !== 'POST') return send({ pesan: 'Gunakan POST.' }, 405)

  const requestId = crypto.randomUUID()
  try {
    const declared = Number(req.headers.get('content-length') ?? 0)
    check(!declared || declared <= 262144, 'Permintaan terlalu besar.', 413)
    const reader = req.body?.getReader()
    check(reader, 'Permintaan kosong.')
    const parts: Uint8Array[] = []
    let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.length
      if (size > 262144) {
        await reader.cancel()
        throw new ApiError(413, 'Permintaan terlalu besar.')
      }
      parts.push(value)
    }
    const bytes = new Uint8Array(size)
    let offset = 0
    for (const part of parts) {
      bytes.set(part, offset)
      offset += part.length
    }

    let input: Input
    try {
      input = JSON.parse(new TextDecoder().decode(bytes))
    } catch {
      throw new ApiError(400, 'JSON tidak valid.')
    }
    check(input && typeof input === 'object' && !Array.isArray(input), 'Permintaan tidak valid.')

    const aksi = text(input.aksi)
    if (aksi === 'health') {
      const { error } = await service().from('app_profiles').select('id').limit(0)
      if (error) throw new ApiError(503, error.message, error.code)
      return send({ berhasil: true, layanan: 'dubasdat-api', versi: 2 })
    }

    if (aksi === 'materi-list') {
      const { data: rows, error: mErr } = await service().from('materi_modul').select('modul_id,data,updated_at')
      if (mErr) throw new ApiError(500, mErr.message, mErr.code)
      return send({
        materi: (rows ?? []).map((r) => ({
          modulId: r.modul_id,
          data: r.data,
          updatedAt: r.updated_at,
        })),
      })
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
    if (aksi === 'login' || aksi === 'daftar') {
      const identitas = text(input.nis)
      await limit(`${aksi}:ip:${await digest(ip)}`, aksi === 'login' ? 100 : 50, 3600)
      await limit(`${aksi}:nis:${await digest(identitas)}`, aksi === 'login' ? 15 : 5)

      if (aksi === 'daftar') {
        check(/^[0-9]{1,30}$/.test(identitas), 'NIS harus 1–30 digit. Angka nol di depan tetap ditulis.')
        const nama = text(input.nama),
          kelas = text(input.kelas),
          pass = password(input.password)
        check(nama.length >= 2 && nama.length <= 100 && kelas.length >= 2 && kelas.length <= 60, 'Periksa nama dan kelas.')
        check(!(await profile('nis', identitas)), 'NIS sudah terdaftar. Gunakan login atau hubungi admin.', 409)
        const email = `${crypto.randomUUID()}@users.dubasdat.netlify.app`
        const { data, error } = await service().auth.admin.createUser({ email, password: pass, email_confirm: true })
        if (error || !data.user) throw new ApiError(500, error?.message ?? 'Gagal membuat akun auth.', error?.code)
        const { error: insertError } = await service()
          .from('app_profiles')
          .insert({ auth_id: data.user.id, nis: identitas, nama, kelas, is_active: true })
        if (insertError) {
          await service().auth.admin.deleteUser(data.user.id)
          if (insertError.code === '23505') throw new ApiError(409, 'NIS sudah terdaftar.', insertError.code)
          throw new ApiError(500, insertError.message, insertError.code)
        }
        return send({ pesan: 'Pendaftaran berhasil. Silakan masuk menggunakan NIS dan password.' }, 201)
      }

      check(identitas.length >= 1 && identitas.length <= 120, 'Masukkan NIS atau email.', 401)
      check(typeof input.password === 'string' && input.password.length <= 200, 'NIS/email atau password tidak sesuai.', 401)
      const p = identitas.includes('@') ? await profile('email', identitas.toLowerCase()) : await profile('nis', identitas)
      check(p, 'NIS/email atau password tidak sesuai.', 401)
      check(p.is_active, 'Akun Anda telah dinonaktifkan oleh admin. Hubungi admin atau pengajar.', 403, 'ACCOUNT_DISABLED')
      return send(await registerSession(p, await signIn(p, input.password)))
    }

    const token = req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1]
    check(token, 'Masuk terlebih dahulu.', 401)
    const { data: auth, error } = await service().auth.getUser(token)
    check(!error && auth.user, 'Sesi berakhir. Silakan masuk kembali.', 401)
    const sid = sessionId(token)
    const p = await rpc<Profile>('app_assert', { a: auth.user.id, s: sid })
    const expected = req.headers.get('x-account-id')
    check(expected === null || expected === String(p.id), 'Akun berubah pada tab lain. Muat ulang halaman.', 409)

    if (aksi === 'sesi') {
      let data: unknown = undefined
      if (!p.wajib_ganti_password) {
        const snapRes = await rpc<{ data: unknown }>('app_data', { a: p.auth_id, s: sid, aksi: 'snapshot', d: {} })
        data = snapRes.data
      }
      return send({ user: user(p), data })
    }
    if (aksi === 'logout') {
      const { error: e } = await service().from('app_sessions').delete().eq('session_id', sid).eq('user_id', p.id)
      if (e) throw new ApiError(500, e.message, e.code)
      await service().auth.admin.signOut(token, 'local')
      return send({ pesan: 'Keluar berhasil.' })
    }
    if (aksi === 'ganti-password') {
      await limit(`password:${p.id}`, 10)
      const baru = password(input.passwordBaru)
      check(
        typeof input.passwordLama === 'string' && input.passwordLama !== baru,
        'Isi password lama dan gunakan password baru yang berbeda.',
      )
      const verification = await signIn(p, input.passwordLama)
      await service().auth.admin.signOut(verification.access_token, 'local')
      const target = await rpc<Profile>('app_password_begin', { a: p.auth_id, s: sid, target_id: p.id })
      const { error: e } = await service().auth.admin.updateUserById(p.auth_id, { password: baru })
      if (e) throw new ApiError(500, e.message, e.code)
      await rpc('app_password_finish', { uid: p.id, v: target.session_version })
      const updated = await profile('id', p.id)
      check(updated, 'Profil belum tersedia.', 503)
      return send(await registerSession(updated, await signIn(updated, baru)))
    }

    check(!p.wajib_ganti_password, 'Ganti password sementara terlebih dahulu.', 403)

    // ==================== ADMIN: MANAJEMEN USER ====================
    if (
      aksi === 'admin-list' ||
      aksi === 'admin-reset' ||
      aksi === 'admin-create' ||
      aksi === 'admin-role' ||
      aksi === 'admin-toggle-active' ||
      aksi === 'admin-delete'
    ) {
      check(p.role === 'admin', 'Akses khusus admin.', 403, 'FORBIDDEN')

      if (aksi === 'admin-list') {
        const cari = text(input.cari).slice(0, 100).replace(/[^\p{L}\p{N}@._ -]/gu, '')
        const roleFilter = text(input.role)
        const statusFilter = text(input.status)
        const page = Math.max(1, Math.min(100000, Number.isInteger(input.page) ? Number(input.page) : 1))
        const perPage = 20

        let q = service()
          .from('app_profiles')
          .select('id,nama,nis,email,kelas,role,is_active,wajib_ganti_password,created_at', { count: 'exact' })

        if (roleFilter === 'siswa' || roleFilter === 'pengajar' || roleFilter === 'admin') {
          q = q.eq('role', roleFilter)
        }
        if (statusFilter === 'aktif') q = q.eq('is_active', true)
        else if (statusFilter === 'nonaktif') q = q.eq('is_active', false)

        if (cari) {
          q = q.or(`nama.ilike.%${cari}%,nis.ilike.%${cari}%,email.ilike.%${cari}%,kelas.ilike.%${cari}%`)
        }

        const { data, error: e, count } = await q.order('id').range((page - 1) * perPage, page * perPage - 1)
        if (e) throw new ApiError(500, e.message, e.code)

        return send({
          siswa: data.map((r) => ({
            id: Number(r.id),
            nama: r.nama,
            nis: r.nis,
            email: r.email,
            kelas: r.kelas,
            role: r.role,
            isActive: r.is_active,
            wajibGantiPassword: r.wajib_ganti_password,
            createdAt: r.created_at,
          })),
          total: count ?? 0,
          page,
          perPage,
        })
      }

      if (aksi === 'admin-create') {
        const nama = text(input.nama)
        const email = text(input.email).toLowerCase()
        const nisInput = text(input.nis)
        const kelasInput = text(input.kelas)
        const roleInput = text(input.role) as Role
        const pass = password(input.password)

        check(nama.length >= 2 && nama.length <= 100, 'Nama wajib diisi (2–100 karakter).')
        check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Format email tidak valid.')
        check(['siswa', 'pengajar', 'admin'].includes(roleInput), 'Role tidak valid.')
        check(!(await profile('email', email)), 'Email sudah terdaftar.', 409, 'EMAIL_EXISTS')

        const nis = nisInput || String(Date.now()).slice(-10) + String(Math.floor(Math.random() * 90 + 10))
        check(/^[0-9]{1,30}$/.test(nis), 'NIS/Username numerik harus 1–30 digit angka.')
        check(!(await profile('nis', nis)), 'NIS sudah terdaftar.', 409, 'NIS_EXISTS')

        const kelas = kelasInput || (roleInput === 'siswa' ? 'XI RPL' : 'Pengajar/Admin')
        check(kelas.length >= 2 && kelas.length <= 60, 'Kelas harus 2–60 karakter.')

        const { data: authData, error: authErr } = await service().auth.admin.createUser({
          email,
          password: pass,
          email_confirm: true,
        })
        if (authErr || !authData.user) {
          throw new ApiError(400, authErr?.message ?? 'Gagal membuat akun di Supabase Auth.', authErr?.code)
        }

        const { data: inserted, error: insertErr } = await service()
          .from('app_profiles')
          .insert({
            auth_id: authData.user.id,
            nis,
            email,
            nama,
            kelas,
            role: roleInput,
            is_active: true,
          })
          .select('*')
          .single()

        if (insertErr) {
          await service().auth.admin.deleteUser(authData.user.id)
          if (insertErr.code === '23505') throw new ApiError(409, 'Email atau NIS sudah terdaftar.', insertErr.code)
          throw new ApiError(400, insertErr.message, insertErr.code)
        }

        await service().from('admin_audit').insert({
          admin_id: p.id,
          siswa_id: inserted.id,
          aksi: `tambah-user:${roleInput}`,
        })

        return send({ pesan: `Akun ${nama} berhasil ditambahkan.`, user: user(inserted as Profile) }, 201)
      }

      if (aksi === 'admin-role') {
        check(Number.isSafeInteger(input.targetId), 'ID pengguna tidak valid.')
        const targetId = Number(input.targetId)
        const roleBaru = text(input.role) as Role
        check(['siswa', 'pengajar', 'admin'].includes(roleBaru), 'Role tidak valid.')
        check(targetId !== p.id, 'Admin tidak diperbolehkan mengubah role akunnya sendiri.', 403, 'SELF_DEMOTE_FORBIDDEN')

        const target = await profile('id', targetId)
        check(target, 'Pengguna tidak ditemukan.', 404)

        const { error: updErr } = await service().from('app_profiles').update({ role: roleBaru }).eq('id', targetId)
        if (updErr) throw new ApiError(400, updErr.message, updErr.code)

        await service().from('admin_audit').insert({
          admin_id: p.id,
          siswa_id: targetId,
          aksi: `ubah-role:${target.role}->${roleBaru}`,
        })
        return send({ pesan: `Role ${target.nama} diubah menjadi ${roleBaru}.` })
      }

      if (aksi === 'admin-toggle-active') {
        check(Number.isSafeInteger(input.targetId) && typeof input.isActive === 'boolean', 'Data tidak valid.')
        const targetId = Number(input.targetId)
        const isActive = Boolean(input.isActive)
        check(targetId !== p.id, 'Tidak dapat menonaktifkan akun Anda sendiri.', 403, 'SELF_DISABLE_FORBIDDEN')

        const target = await profile('id', targetId)
        check(target, 'Pengguna tidak ditemukan.', 404)

        const { error: updErr } = await service().from('app_profiles').update({ is_active: isActive }).eq('id', targetId)
        if (updErr) throw new ApiError(400, updErr.message, updErr.code)

        if (!isActive) {
          await service().from('app_sessions').delete().eq('user_id', targetId)
        }
        await service().from('admin_audit').insert({
          admin_id: p.id,
          siswa_id: targetId,
          aksi: isActive ? 'aktifkan-user' : 'nonaktifkan-user',
        })
        return send({ pesan: `Akun ${target.nama} ${isActive ? 'diaktifkan' : 'dinonaktifkan'}.` })
      }

      if (aksi === 'admin-delete') {
        check(Number.isSafeInteger(input.targetId) && typeof input.passwordAdmin === 'string', 'Periksa target dan password admin.')
        const targetId = Number(input.targetId)
        check(targetId !== p.id, 'Tidak boleh menghapus akun admin yang sedang login.', 403, 'SELF_DELETE_FORBIDDEN')

        const target = await profile('id', targetId)
        check(target, 'Pengguna tidak ditemukan.', 404)

        const verification = await signIn(p, input.passwordAdmin)
        await service().auth.admin.signOut(verification.access_token, 'local')

        const { error: delErr } = await service().auth.admin.deleteUser(target.auth_id)
        if (delErr) throw new ApiError(400, delErr.message, delErr.code)

        await service().from('admin_audit').insert({
          admin_id: p.id,
          siswa_id: null,
          aksi: `hapus-user:${target.nis}:${target.nama}`,
        })
        return send({ pesan: `Akun ${target.nama} telah dihapus permanen.` })
      }

      // aksi === 'admin-reset'
      await limit(`admin-reset:${p.id}`, 10)
      check(
        typeof input.passwordAdmin === 'string' && Number.isSafeInteger(input.siswaId),
        'Periksa pengguna dan password admin.',
      )
      check(input.siswaId !== p.id, 'Gunakan menu Ganti Password untuk akun Anda sendiri.')
      const verification = await signIn(p, input.passwordAdmin)
      await service().auth.admin.signOut(verification.access_token, 'local')
      const target = await rpc<Profile>('app_password_begin', { a: p.auth_id, s: sid, target_id: input.siswaId })
      const sementara = `Ds!${[...crypto.getRandomValues(new Uint8Array(18))].map((x) => x.toString(16).padStart(2, '0')).join('')}`
      const { error: updErr } = await service().auth.admin.updateUserById(target.auth_id, { password: sementara })
      if (updErr) throw new ApiError(500, updErr.message, updErr.code)
      await rpc('app_password_finish', { uid: target.id, v: target.session_version, paksa: true, auditor: p.id })
      return send({
        pesan: 'Password direset. Sesi aplikasi lama dicabut; pengguna wajib mengganti password setelah masuk.',
        passwordSementara: sementara,
        siswa: { id: Number(target.id), nama: target.nama, nis: target.nis, kelas: target.kelas },
      })
    }

    // ==================== ADMIN / PENGAJAR: REKAP NILAI SISWA ====================
    if (aksi === 'admin-rekap-list' || aksi === 'admin-rekap-detail') {
      check(p.role === 'admin' || p.role === 'pengajar', 'Akses khusus admin atau pengajar.', 403, 'FORBIDDEN')

      if (aksi === 'admin-rekap-list') {
        const cari = text(input.cari).slice(0, 100).replace(/[^\p{L}\p{N}@._ -]/gu, '')
        const modulFilter = text(input.modulFilter)
        const statusFilter = text(input.statusFilter)
        const sortBy = text(input.sortBy) || 'nama_asc'
        const all = input.all === true
        const page = Math.max(1, Math.min(100000, Number.isInteger(input.page) ? Number(input.page) : 1))
        const perPage = 20

        // Ambil statistik global dari view rekap_nilai_siswa
        const { data: allRows, error: statErr } = await service().from('rekap_nilai_siswa').select('*')
        if (statErr) throw new ApiError(500, statErr.message, statErr.code)

        const rows = allRows ?? []
        const totalSiswa = rows.length
        const modulKeys = ['skor_mod_01', 'skor_mod_02', 'skor_mod_03', 'skor_mod_04', 'skor_mod_05'] as const
        const semuaNilai = rows.flatMap((r) =>
          modulKeys.map((k) => (r[k] != null ? Number(r[k]) : null)).filter((v): v is number => v !== null),
        )
        const rataRataPerModul: Record<string, number | null> = {}
        const persentaseSelesaiPerModul: Record<string, number> = {}
        modulKeys.forEach((k, idx) => {
          const idMod = `mod-0${idx + 1}`
          const vals = rows.map((r) => (r[k] != null ? Number(r[k]) : null)).filter((v): v is number => v !== null)
          rataRataPerModul[idMod] = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100) / 100 : null
          persentaseSelesaiPerModul[idMod] = totalSiswa ? Math.round((vals.length / totalSiswa) * 100) : 0
        })

        const statistik = {
          totalSiswa,
          rataRataPerModul,
          persentaseSelesaiPerModul,
          nilaiTertinggi: semuaNilai.length ? Math.max(...semuaNilai) : null,
          nilaiTerendah: semuaNilai.length ? Math.min(...semuaNilai) : null,
        }

        // Filter & sort
        let q = service().from('rekap_nilai_siswa').select('*', { count: 'exact' })
        if (cari) {
          q = q.or(`nama.ilike.%${cari}%,nis.ilike.%${cari}%,email.ilike.%${cari}%,kelas.ilike.%${cari}%`)
        }
        if (/^mod-0[1-5]$/.test(modulFilter)) {
          const col = `skor_mod_0${modulFilter.slice(-1)}`
          if (statusFilter === 'belum') q = q.is(col, null)
          else q = q.not(col, 'is', null)
        } else {
          if (statusFilter === 'sudah') q = q.gt('jumlah_modul_dikerjakan', 0)
          else if (statusFilter === 'belum') q = q.eq('jumlah_modul_dikerjakan', 0)
        }

        if (sortBy === 'nama_desc') q = q.order('nama', { ascending: false })
        else if (sortBy === 'rata_desc') q = q.order('rata_rata', { ascending: false, nullsFirst: false })
        else if (sortBy === 'rata_asc') q = q.order('rata_rata', { ascending: true, nullsFirst: false })
        else q = q.order('nama', { ascending: true })

        const { data: listData, error: listErr, count } = all
          ? await q
          : await q.range((page - 1) * perPage, page * perPage - 1)
        if (listErr) throw new ApiError(500, listErr.message, listErr.code)

        return send({
          rekap: (listData ?? []).map((r) => ({
            userId: Number(r.user_id),
            nama: r.nama,
            nis: r.nis,
            email: r.email,
            kelas: r.kelas,
            isActive: r.is_active,
            skorMod01: r.skor_mod_01 != null ? Number(r.skor_mod_01) : null,
            skorMod02: r.skor_mod_02 != null ? Number(r.skor_mod_02) : null,
            skorMod03: r.skor_mod_03 != null ? Number(r.skor_mod_03) : null,
            skorMod04: r.skor_mod_04 != null ? Number(r.skor_mod_04) : null,
            skorMod05: r.skor_mod_05 != null ? Number(r.skor_mod_05) : null,
            jumlahModulDikerjakan: Number(r.jumlah_modul_dikerjakan ?? 0),
            rataRata: r.rata_rata != null ? Number(r.rata_rata) : null,
            terakhirDikerjakan: r.terakhir_dikerjakan,
            totalPercobaan: Number(r.total_percobaan ?? 0),
          })),
          total: count ?? 0,
          page,
          perPage,
          statistik,
        })
      }

      // aksi === 'admin-rekap-detail'
      check(Number.isSafeInteger(input.siswaId), 'ID siswa tidak valid.')
      const siswaId = Number(input.siswaId)
      const siswa = await profile('id', siswaId)
      check(siswa, 'Siswa tidak ditemukan.', 404)

      const [{ data: progres, error: pErr }, { data: riwayat, error: rErr }] = await Promise.all([
        service().from('progres_modul').select('*').eq('user_id', siswaId).order('modul_id'),
        service()
          .from('riwayat_kuis_modul')
          .select('*')
          .eq('user_id', siswaId)
          .order('created_at', { ascending: false })
          .limit(50),
      ])
      if (pErr) throw new ApiError(500, pErr.message, pErr.code)
      if (rErr) throw new ApiError(500, rErr.message, rErr.code)

      return send({
        siswa: user(siswa),
        progres: (progres ?? []).map((m) => ({
          modulId: m.modul_id,
          materiSelesai: m.materi_selesai,
          simulasiSelesai: m.simulasi_selesai,
          kuisSelesai: m.kuis_selesai,
          skorTerbaik: m.skor_terbaik != null ? Number(m.skor_terbaik) : null,
          detailKuis: m.detail_kuis,
          updatedAt: m.updated_at,
        })),
        riwayat: (riwayat ?? []).map((r) => ({
          id: Number(r.id),
          modulId: r.modul_id,
          nilai: Number(r.nilai),
          benar: r.benar,
          sebagian: r.sebagian,
          salah: r.salah,
          total: r.total,
          detail: r.detail,
          createdAt: r.created_at,
        })),
      })
    }

    // ==================== ADMIN / PENGAJAR: KELOLA MATERI ====================
    if (aksi === 'materi-save' || aksi === 'materi-reset') {
      check(p.role === 'admin' || p.role === 'pengajar', 'Akses khusus admin atau guru.', 403, 'FORBIDDEN')
      const modulId = text(input.modulId)
      check(/^mod-0[1-5]$/.test(modulId), 'ID modul tidak valid.')

      if (aksi === 'materi-save') {
        check(
          input.data !== null && typeof input.data === 'object' && !Array.isArray(input.data),
          'Data materi tidak valid.',
        )
        const now = new Date().toISOString()
        const { error: upErr } = await service()
          .from('materi_modul')
          .upsert({ modul_id: modulId, data: input.data, updated_by: p.id, updated_at: now }, { onConflict: 'modul_id' })
        if (upErr) throw new ApiError(400, upErr.message, upErr.code)

        await service().from('admin_audit').insert({
          admin_id: p.id,
          siswa_id: null,
          aksi: `ubah-materi:${modulId}`,
        })
        return send({ pesan: 'Materi berhasil disimpan dan langsung tampil ke siswa.', modulId, updatedAt: now })
      }

      const { error: delErr } = await service().from('materi_modul').delete().eq('modul_id', modulId)
      if (delErr) throw new ApiError(400, delErr.message, delErr.code)

      await service().from('admin_audit').insert({
        admin_id: p.id,
        siswa_id: null,
        aksi: `reset-materi:${modulId}`,
      })
      return send({ pesan: 'Materi berhasil dikembalikan ke materi asli (default).', modulId })
    }

    // ==================== SISWA: BELAJAR & KUIS ====================
    await limit(`belajar:${p.id}`, 120, 60)
    let d: Input = {}
    if (aksi === 'fase') d = { modulId: text(input.modulId), fase: text(input.fase) }
    else if (aksi === 'modul') {
      const modulId = text(input.modulId)
      let hasil
      try {
        hasil = gradeModul(modulId, input.jawaban, await sqlEngine())
      } catch (e) {
        throw new ApiError(422, e instanceof Error ? e.message : 'Jawaban modul tidak valid.', 'GRADE_MODUL_ERROR')
      }
      d = { modulId, hasil }
    } else if (aksi === 'kasus') {
      const k = kasusById[text(input.kasusId)]
      check(k, 'Kasus tidak ditemukan.')
      d = { level: k.level, kasusId: k.id }
    } else if (aksi === 'tantangan') {
      check(/^[a-zA-Z0-9-]{16,64}$/.test(text(input.attemptId)), 'ID percobaan tidak valid.')
      check(
        Number.isInteger(input.durasiDetik) && Number(input.durasiDetik) >= 0 && Number(input.durasiDetik) <= 86400,
        'Durasi tidak valid.',
      )
      let g
      try {
        g = gradeLevel(input.kasus, input.jawaban, await sqlEngine())
      } catch (e) {
        throw new ApiError(422, e instanceof Error ? e.message : 'Jawaban tantangan tidak valid.', 'GRADE_LEVEL_ERROR')
      }
      d = { ...g, kasusId: g.snapshot.id, attemptId: input.attemptId, durasiDetik: input.durasiDetik }
    } else {
      check(aksi === 'snapshot', 'Aksi tidak dikenal.', 400)
    }
    return send(await rpc('app_data', { a: p.auth_id, s: sid, aksi, d }))
  } catch (e) {
    if (e instanceof ApiError) return send({ pesan: e.message, code: e.code }, e.status)
    console.error('dubasdat-api', requestId, e instanceof Error ? e.message : 'Unexpected error')
    return send({ pesan: `Layanan akun belum tersedia. Periksa log Edge Function. Kode: ${requestId}`, code: 'INTERNAL_ERROR' }, 503)
  }
}
