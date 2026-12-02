import type { UserRole } from '../context/auth'
import { backend } from './supabase'

export type SiswaAdmin = {
  id: number
  nama: string
  nis: string
  email?: string | null
  kelas: string
  role: UserRole
  isActive: boolean
  wajibGantiPassword: boolean
  createdAt: string
}

export type DaftarSiswa = {
  siswa: SiswaAdmin[]
  total: number
  page: number
  perPage: number
}

export type RekapSiswaRow = {
  userId: number
  nama: string
  nis: string
  email: string | null
  kelas: string
  isActive: boolean
  skorMod01: number | null
  skorMod02: number | null
  skorMod03: number | null
  skorMod04: number | null
  skorMod05: number | null
  jumlahModulDikerjakan: number
  rataRata: number | null
  terakhirDikerjakan: string | null
  totalPercobaan: number
}

export type RekapStatistik = {
  totalSiswa: number
  rataRataPerModul: Record<string, number | null>
  persentaseSelesaiPerModul: Record<string, number>
  nilaiTertinggi: number | null
  nilaiTerendah: number | null
}

export type DaftarRekapSiswa = {
  rekap: RekapSiswaRow[]
  total: number
  page: number
  perPage: number
  statistik: RekapStatistik
}

export type DetailRekapSiswa = {
  siswa: SiswaAdmin
  progres: {
    modulId: string
    materiSelesai: boolean
    simulasiSelesai: boolean
    kuisSelesai: boolean
    skorTerbaik: number | null
    detailKuis: {
      nilai: number
      benar: number
      salah: number
      sebagian: number
      total: number
      catatan: { poin: number; pilihan?: number; syarat?: { teks: string; ok: boolean }[] }[]
    } | null
    updatedAt: string
  }[]
  riwayat: {
    id: number
    modulId: string
    nilai: number
    benar: number
    sebagian: number
    salah: number
    total: number
    createdAt: string
  }[]
}

export function daftarSiswaAdmin(
  uid: number,
  params: { cari?: string; role?: string; status?: string; page?: number } = {},
) {
  return backend<DaftarSiswa>('admin-list', params, uid)
}

export function tambahUserAdmin(
  uid: number,
  data: { nama: string; email: string; nis?: string; kelas?: string; password: string; role: UserRole },
) {
  return backend<{ pesan: string; user: SiswaAdmin }>('admin-create', data, uid)
}

export function ubahRoleAdmin(uid: number, targetId: number, role: UserRole) {
  return backend<{ pesan: string }>('admin-role', { targetId, role }, uid)
}

export function toggleAktifAdmin(uid: number, targetId: number, isActive: boolean) {
  return backend<{ pesan: string }>('admin-toggle-active', { targetId, isActive }, uid)
}

export function hapusUserAdmin(uid: number, targetId: number, passwordAdmin: string) {
  return backend<{ pesan: string }>('admin-delete', { targetId, passwordAdmin }, uid)
}

export function resetPasswordSiswa(uid: number, siswaId: number, passwordAdmin: string) {
  return backend<{
    pesan: string
    passwordSementara: string
    siswa: { id: number; nama: string; nis: string; kelas: string }
  }>('admin-reset', { siswaId, passwordAdmin }, uid)
}

export function daftarRekapNilaiAdmin(
  uid: number,
  params: {
    cari?: string
    modulFilter?: string
    statusFilter?: string
    sortBy?: string
    page?: number
    all?: boolean
  } = {},
) {
  return backend<DaftarRekapSiswa>('admin-rekap-list', params, uid)
}

export function detailRekapNilaiAdmin(uid: number, siswaId: number) {
  return backend<DetailRekapSiswa>('admin-rekap-detail', { siswaId }, uid)
}
