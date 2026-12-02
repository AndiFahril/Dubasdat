// PostgreSQL di memori; tidak memakai data atau kredensial proyek Supabase.
import { PGlite } from '@electric-sql/pglite'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const db=new PGlite()
await db.exec('create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users(id uuid primary key);')
await db.exec(await readFile(new URL('../supabase/migrations/202611120001_dubasdat.sql',import.meta.url),'utf8'))
const a='00000000-0000-0000-0000-000000000001',b='00000000-0000-0000-0000-000000000002',admin='00000000-0000-0000-0000-000000000003'
const sa='10000000-0000-0000-0000-000000000001',sb='10000000-0000-0000-0000-000000000002',sc='10000000-0000-0000-0000-000000000003'
for(const [i,uuid] of [a,b,admin].entries()) {
 await db.query('insert into auth.users values($1)',[uuid])
 await db.query("insert into app_profiles(auth_id,nis,nama,kelas,role) values($1,$2,$3,'XI PPLG',$4)",[uuid,'000'+(i+1),'Penguji '+i,i===2?'admin':'siswa'])
 await db.query('select app_session_start($1,$2,1)',[uuid,[sa,sb,sc][i]])
}
const call=async(aksi,d={},who=a,s=sa)=>(await db.query('select app_data($1,$2,$3,$4) v',[who,s,aksi,JSON.stringify(d)])).rows[0].v
assert.equal((await call('snapshot')).data.capaian.bintang,0)
assert.equal((await db.query('select nis from app_profiles where id=1')).rows[0].nis,'0001')
await assert.rejects(call('snapshot',{},a,sb),/Sesi berakhir/)
await assert.rejects(call('modul',{modulId:'mod-02',hasil:{nilai:100}}),/sebelumnya/)
await assert.rejects(call('kasus',{level:'easy',kasusId:'easy-1'}),/syarat level/)
for(let i=1;i<=5;i++) await call('modul',{modulId:'mod-0'+i,hasil:{nilai:100,benar:10,total:10,catatan:[]}})
assert.equal((await call('snapshot')).data.capaian.bintang,20)
assert.equal((await call('snapshot')).data.capaian.poin,500)
const low=await call('modul',{modulId:'mod-01',hasil:{nilai:10,catatan:[]}})
assert.equal(low.rekorBaru,false); assert.equal(low.data.modul['mod-01'].skor,100)
await call('fase',{modulId:'mod-01',fase:'interaktif'})
assert.equal((await call('snapshot')).data.modul['mod-01'].interaktif,true)
assert.equal((await call('snapshot',{},b,sb)).data.capaian.poin,0)
await call('kasus',{level:'hard',kasusId:'hard-2'})
assert.equal((await call('snapshot')).data.riwayat.terakhir.hard,'hard-2')
const attempt={level:'easy',kasusId:'easy-1',attemptId:'test-0000000000001',snapshot:{id:'easy-1'},penilaian:{nilai:80,benar:8,total:10},durasiDetik:12}
await call('tantangan',attempt)
const duplicate=await call('tantangan',{...attempt,penilaian:{nilai:100,benar:10,total:10}})
assert.equal(duplicate.penilaian.nilai,80); assert.equal(duplicate.data.percobaan.length,1)
assert.equal((await call('snapshot',{},b,sb)).data.percobaan.length,0)
await assert.rejects(db.query('select app_password_begin($1,$2,1)',[b,sb]),/Akses ditolak/)
await db.query('select app_password_begin($1,$2,1)',[admin,sc])
await assert.rejects(call('snapshot'),/Sesi berakhir/)
await assert.rejects(db.query('select app_session_start($1,$2,1)',[a,sa]),/Akun berubah/)
await assert.rejects(db.query('select app_session_start($1,$2,2)',[a,sa]),/Akun berubah/)
await db.query('select app_password_finish(1,2,true,3)')
await db.query('select app_session_start($1,$2,2)',[a,sa])
await assert.rejects(call('snapshot'),/Ganti password/)
await db.query('select app_password_finish(1,2)')
assert.equal((await call('snapshot')).data.capaian.poin,500)
await db.exec('set role authenticated')
await assert.rejects(db.query('select * from app_profiles'),/permission denied/)
await assert.rejects(db.query('select app_snapshot(1)'),/permission denied/)
await assert.rejects(db.query("select app_data($1,$2,'snapshot','{}')",[a,sa]),/permission denied/)
await db.exec('reset role')
assert.equal((await db.query("select app_limit('test',1,900) v")).rows[0].v,true)
assert.equal((await db.query("select app_limit('test',1,900) v")).rows[0].v,false)
await db.close()
console.log('LULUS PostgreSQL: isolasi 2 siswa, hak akses, syarat bintang, nilai terbaik, idempotensi, reset/sesi, rate limit.')
