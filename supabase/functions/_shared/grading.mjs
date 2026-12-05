import { daftarChallenge } from './bank/data/kuis/index.mjs'
import { bankLevel, datasetKasus } from './bank/data/levelTantangan.mjs'
import { periksa } from './bank/lib/erd.mjs'
import { periksaCli } from './bank/lib/praktikCli.mjs'
import { periksaNorm } from './bank/lib/praktikNormalisasi.mjs'
import { periksaSql } from './bank/lib/praktikSql.mjs'
export const kasusById = Object.fromEntries(Object.values(bankLevel).flat().map(k => [k.id, k]))
export function valid(ok, pesan = 'Jawaban tidak valid.') { if (!ok) throw new Error(pesan) }
const objek = v => v !== null && typeof v === 'object' && !Array.isArray(v)
export function gradeModul(id, jawaban, SQL) {
  const bank = daftarChallenge[id]
  valid(bank && Array.isArray(jawaban) && jawaban.length === bank.soal.length, 'Jawab seluruh soal modul.')
  let benar = 0, sebagian = 0
  const catatan = bank.soal.map((s, i) => {
    const j = jawaban[i]; valid(objek(j))
    let c
    if (s.jenis === 'pilihan') {
      const kosong = j.pilihan === null || j.pilihan === undefined || j.pilihan === -1
      valid(kosong || (Number.isInteger(j.pilihan) && j.pilihan >= 0 && j.pilihan < s.pilihan.length))
      c = { poin: !kosong && j.pilihan === s.benar ? bank.poinPerSoal : 0, pilihan: kosong ? -1 : j.pilihan }
    } else {
      let syarat
      if (s.jenis === 'erd') {
        valid(objek(j.erd) && Array.isArray(j.erd.entitas) && Array.isArray(j.erd.relasi) && j.erd.entitas.length <= 40 && j.erd.relasi.length <= 100)
        syarat = periksa(j.erd, s.aturan)
      } else if (s.jenis === 'cli') {
        valid(typeof j.teks === 'string' && j.teks.length <= 5000)
        syarat = periksaCli(s, j.teks).syarat
      } else if (s.jenis === 'normalisasi') {
        valid(objek(j.normalisasi) && Array.isArray(j.normalisasi.baris) && Array.isArray(j.normalisasi.tabel) && j.normalisasi.baris.length <= 100 && j.normalisasi.tabel.length <= 40)
        syarat = periksaNorm(j.normalisasi, s.aturan)
      } else if (s.jenis === 'sql') {
        valid(typeof j.teks === 'string' && j.teks.length <= 5000)
        syarat = periksaSql(SQL, j.teks, s).syarat
      } else throw new Error('Jenis soal belum didukung.')
      c = {
        poin: syarat.length ? Math.round(bank.poinPerSoal * syarat.filter(a => a.ok).length / syarat.length) : 0,
        syarat,
        ...(typeof j.teks === 'string' ? { teks: j.teks } : {}),
      }
    }
    if (c.poin >= bank.poinPerSoal) benar++
    else if (c.poin > 0) sebagian++
    return c
  })
  const total = catatan.length
  return { nilai: Math.round(catatan.reduce((n,c) => n+c.poin,0) * 10000 / (total*bank.poinPerSoal))/100, benar, sebagian, salah: total-benar-sebagian, total, catatan }
}
export function sqlLevel(SQL, teks, kasus, referensi) {
  const query = teks.trim().replace(/;\s*$/, '').trim()
  if (!/^(select|with)\s/i.test(query) || /;|--|\/\*|\blimit\b|\brecursive\b/i.test(query)) return { benar: false, pesan: 'Gunakan satu SELECT atau WITH…SELECT tanpa komentar, LIMIT, atau rekursi.' }
  let contoh
  for (const varian of [0,1]) {
    const db = new SQL.Database()
    try {
      const data = datasetKasus(kasus,varian)
      db.run('PRAGMA foreign_keys=ON;'); db.run(data.skema)
      for (const t of data.tabel) for (const r of t.baris) db.run(`INSERT INTO ${t.nama} VALUES (${t.kolom.map(()=>'?').join(',')})`,r)
      db.run('PRAGMA query_only=ON;')
      let actual
      try { actual = db.exec(query) } catch { return { benar:false, pesan:'Sintaks atau kolom kueri belum valid.', ...(contoh ? {tabel:contoh}:{}) } }
      contoh ??= actual
      const expected = db.exec(referensi)
      const norm = rs => rs.map(t => ({ columns:t.columns.map(c=>c.toLowerCase()), values:t.values }))
      if (JSON.stringify(norm(actual)) !== JSON.stringify(norm(expected))) return {benar:false,pesan:'Hasil, kolom, filter, atau urutan belum sesuai pada data uji.',tabel:contoh}
    } finally { db.close() }
  }
  return {benar:true,pesan:'Kueri sesuai pada data contoh dan data uji tambahan.',tabel:contoh}
}
export function gradeLevel(snapshot, jawaban, SQL) {
  const kasus = kasusById[snapshot?.id]
  valid(kasus && objek(jawaban) && Object.keys(jawaban).length === kasus.soal.length, 'Jawab seluruh soal level.')
  const catatan = {}; const salinan = structuredClone(kasus)
  for (const [i,s] of kasus.soal.entries()) {
    const j=jawaban[s.id]; valid(objek(j)); let c
    if (s.jenis === 'pilihan') {
      const pilihan = snapshot.soal?.[i]?.pilihan
      valid(Array.isArray(pilihan) && JSON.stringify([...pilihan].sort()) === JSON.stringify([...s.pilihan].sort()), 'Susunan pilihan tidak sesuai bank soal.')
      valid(Number.isInteger(j.pilihan) && j.pilihan >= 0 && j.pilihan < pilihan.length)
      salinan.soal[i].pilihan = pilihan
      salinan.soal[i].benar = pilihan.indexOf(s.pilihan[s.benar])
      c={benar:pilihan[j.pilihan] === s.pilihan[s.benar],pilihan:j.pilihan}
    } else {
      valid(typeof j.teks === 'string' && j.teks.length <= 5000)
      const norm = x=>x.trim().toLowerCase().replace(/`/g,'').replace(/;\s*$/,'').replace(/\s+/g,'')
      c=s.query ? sqlLevel(SQL,j.teks,kasus,s.query) : {benar:s.jawaban.some(a=>norm(a)===norm(j.teks))}
      c.teks=j.teks
    }
    catatan[s.id]=c
  }
  const benar=Object.values(catatan).filter(j=>j.benar).length, total=kasus.soal.length
  return {level:kasus.level,snapshot:salinan,penilaian:{nilai:Math.round(benar*10000/total)/100,benar,total,catatan}}
}
