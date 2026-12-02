import assert from 'node:assert/strict'
import initSqlJs from 'sql.js'
import { gradeModul,gradeLevel,kasusById,sqlLevel } from '../supabase/functions/_shared/grading.mjs'
import { daftarChallenge } from '../supabase/functions/_shared/bank/data/kuis/index.mjs'
const SQL=await initSqlJs()
const ent=(id,nama,fks=[],extra=[])=>({id,nama,atribut:[{nama:'id',pk:true,fk:null},...fks.map(fk=>({nama:'id_'+fk,pk:false,fk})),...extra.map(nama=>({nama,pk:false,fk:null}))]})
const rel=(dari,ke)=>({dari,ke,kardinalitas:'1:N'})
const erds=[{entitas:[ent('p','pelanggan'),ent('s','pesanan',['p'])],relasi:[rel('p','s')]},{entitas:[ent('p','pelanggan'),ent('b','produk'),ent('t','transaksi',['p','b'])],relasi:[rel('p','t'),rel('b','t')]},{entitas:[ent('k','kelas'),ent('s','siswa',['k']),ent('m','mapel'),ent('n','nilai',['s','m'],['nilai'])],relasi:[rel('k','s'),rel('s','n'),rel('m','n')]}]
for(const [id,bank] of Object.entries(daftarChallenge)) {
 let ei=0
 const jawaban=bank.soal.map(s=>{
  if(s.jenis==='pilihan') return {pilihan:s.benar,benar:false,poin:0}
  if(s.jenis==='erd') return {erd:erds[ei++]}
  if(s.jenis==='sql') return {teks:s.jawaban}
  if(s.jenis==='cli') {
   const cmds=s.sudahLogin?[]:['mysql -u root -p']
   for(const a of s.aturan) {
    if(a.tipe==='dbTidakAda')cmds.push(`DROP DATABASE IF EXISTS ${a.nama};`)
    if(a.tipe==='dbAda' || a.tipe==='dbAktif')cmds.push(`CREATE DATABASE IF NOT EXISTS ${a.nama};`)
    if(a.tipe==='dbAktif')cmds.push(`USE ${a.nama};`)
    if(a.tipe==='show')cmds.push('SHOW DATABASES;')
   }
   return {teks:cmds.join('\n')}
  }
  if(s.jenis==='normalisasi') {
   const baris=s.aturan.find(a=>a.server.tipe==='barisSama')?.server.harapan??[]
   const nf3=s.aturan.some(a=>a.server.tipe==='adaTabel' && JSON.stringify(a.server.pk)==='["NIS"]')
   const tabel=[{id:'a',nama:'alat',kolom:['KodeAlat','NamaAlat'],pk:['KodeAlat']},{id:'d',nama:'detail',kolom:['NoPinjam','KodeAlat','Jumlah'],pk:['NoPinjam','KodeAlat']},{id:'p',nama:'pinjam',kolom:['NoPinjam','NIS',...(nf3?[]:['NamaSiswa'])],pk:['NoPinjam']}]
   if(nf3)tabel.push({id:'s',nama:'siswa',kolom:['NIS','NamaSiswa'],pk:['NIS']})
   return {normalisasi:{header:s.baris?.header??[],baris,tabel}}
  }
  throw new Error('Unsupported')
 })
 const result=gradeModul(id,jawaban,SQL)
 assert.equal(result.nilai,100,id)
 assert.throws(()=>gradeModul(id,[],SQL))
 const salah=structuredClone(jawaban)
 salah[0].pilihan=(salah[0].pilihan+1)%bank.soal[0].pilihan.length
 salah[0].poin=100000; salah[0].benar=true
 assert.ok(gradeModul(id,salah,SQL).nilai<100)
}
let n=0
for(const kasus of Object.values(kasusById)) {
 const snapshot=structuredClone(kasus),jawaban={}
 for(const s of snapshot.soal) {
  if(s.jenis==='pilihan') {const correct=s.pilihan[s.benar];s.pilihan.reverse();jawaban[s.id]={pilihan:s.pilihan.indexOf(correct),benar:false}}
  else jawaban[s.id]={teks:s.query??s.jawaban[0],benar:false}
 }
 const r=gradeLevel(snapshot,jawaban,SQL); assert.equal(r.penilaian.nilai,100,kasus.id)
 const first=Object.keys(jawaban)[0]; jawaban[first]={pilihan:99,benar:true}
 assert.throws(()=>gradeLevel(snapshot,jawaban,SQL)); n+=kasus.soal.length
 const q=kasus.soal.find(s=>s.query)
 assert.equal(sqlLevel(SQL,'DROP TABLE app_profiles',kasus,q.query).benar,false)
 assert.equal(sqlLevel(SQL,'WITH RECURSIVE n AS (SELECT 1) SELECT * FROM n',kasus,q.query).benar,false)
}
console.log(`LULUS penilai: 5 modul semua jenis praktik, ${n} soal dari 9 kasus, pilihan acak, klaim poin palsu, kueri terlarang.`)
