import { useEffect, useSyncExternalStore } from 'react'
import { detailModul } from '../data/materi'
import type { ModulDetail } from '../data/materi/types'
import { backend } from './supabase'

type OverrideEntry = { data: ModulDetail; updatedAt: string }
type OverrideMap = Record<string, OverrideEntry | undefined>

const CACHE_KEY = 'dubasdat-materi-overrides-v1'
const pendengar = new Set<() => void>()

function bacaCache(): OverrideMap {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as OverrideMap) : {}
  } catch {
    return {}
  }
}

let overrides: OverrideMap = bacaCache()
let sudahFetch = false
let sedangFetch = false

function simpanCache(map: OverrideMap) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(map))
  } catch {
    /* abaikan jika storage tidak tersedia */
  }
}

function publish(baru: OverrideMap) {
  overrides = baru
  simpanCache(baru)
  pendengar.forEach((f) => f())
}

export function langgananMateri(f: () => void) {
  pendengar.add(f)
  return () => {
    pendengar.delete(f)
  }
}

export function snapshotMateri() {
  return overrides
}

export async function muatSemuaMateri(paksa = false) {
  if (sedangFetch || (sudahFetch && !paksa)) return
  sedangFetch = true
  try {
    const res = await backend<{ materi: { modulId: string; data: ModulDetail; updatedAt: string }[] }>(
      'materi-list',
      {},
      undefined,
      true,
    )
    const map: OverrideMap = {}
    for (const item of res.materi ?? []) {
      if (item.modulId && item.data) {
        map[item.modulId] = { data: item.data, updatedAt: item.updatedAt }
      }
    }
    sudahFetch = true
    publish(map)
  } catch {
    /* tetap gunakan materi default jika offline/gagal */
  } finally {
    sedangFetch = false
  }
}

export function useDetailModul(id: string): {
  detail: ModulDetail | undefined
  bawaan: ModulDetail | undefined
  isCustom: boolean
  updatedAt: string | null
} {
  const map = useSyncExternalStore(langgananMateri, snapshotMateri, snapshotMateri)
  useEffect(() => {
    void muatSemuaMateri()
  }, [])
  const entry = map[id]
  const bawaan = detailModul[id]
  return {
    detail: entry?.data ?? bawaan,
    bawaan,
    isCustom: !!entry,
    updatedAt: entry?.updatedAt ?? null,
  }
}

export async function simpanMateriAdmin(uid: number, modulId: string, data: ModulDetail) {
  const res = await backend<{ pesan: string; modulId: string; updatedAt: string }>(
    'materi-save',
    { modulId, data },
    uid,
  )
  publish({ ...overrides, [modulId]: { data, updatedAt: res.updatedAt } })
  return res
}

export async function resetMateriAdmin(uid: number, modulId: string) {
  const res = await backend<{ pesan: string; modulId: string }>('materi-reset', { modulId }, uid)
  const salinan = { ...overrides }
  delete salinan[modulId]
  publish(salinan)
  return res
}
