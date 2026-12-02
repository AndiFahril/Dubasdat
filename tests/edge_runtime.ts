import { handle } from '../supabase/functions/dubasdat-api/app.ts'
import initSqlJs from 'sql.js'
import { gradeLevel,kasusById } from '../supabase/functions/_shared/grading.mjs'
import { wasmBytes } from '../supabase/functions/_shared/wasm.mjs'
type Case={id:string;soal:({id:string;jenis:'pilihan';benar:number}|{id:string;jenis:'praktik';query?:string;jawaban?:string[]})[]}
const assert=(v: unknown,m='Assertion failed')=>{if(!v)throw new Error(m)}
Deno.test('Edge: WASM SQL latihan berjalan di Deno',async()=>{
 const SQL=await initSqlJs({wasmBinary:wasmBytes().buffer})
 for(const k of Object.values(kasusById) as Case[]) {
  const jawaban=Object.fromEntries(k.soal.map(s=>[s.id,s.jenis==='pilihan'?{pilihan:s.benar}:{teks:s.query??s.jawaban?.[0]}]))
  assert(gradeLevel(k,jawaban,SQL).penilaian.nilai===100,k.id)
 }
})
Deno.test('Edge: CORS, health, tanpa JWT, JSON rusak, password lemah',async()=>{
 Deno.env.set('SUPABASE_URL','http://127.0.0.1:54321')
 Deno.env.set('SUPABASE_SERVICE_ROLE_KEY','test-only-not-real-key')
 const original=globalThis.fetch
 // Hanya transport lokal palsu; tidak ada request ke proyek Supabase pengguna.
 globalThis.fetch=async(input)=>{
  const url=typeof input==='string'?input:input instanceof URL?input.href:input.url
  if(url.includes('/rest/v1/app_profiles?'))return new Response('[]',{headers:{'Content-Type':'application/json'}})
  if(url.endsWith('/rpc/app_limit'))return new Response('true',{headers:{'Content-Type':'application/json'}})
  throw new Error('Unexpected outbound call: '+url)
 }
 const req=(body: string,origin='https://dubasdat.netlify.app')=>new Request('http://local.test',{method:'POST',headers:{'Content-Type':'application/json',origin},body})
 try {
  assert((await handle(req('{"aksi":"health"}'))).status===200)
  assert((await handle(req('{"aksi":"health"}','https://untrusted.example'))).status===403)
  assert((await handle(req('{"aksi":"snapshot"}'))).status===401)
  assert((await handle(req('{'))).status===400)
  assert((await handle(req('{"aksi":"daftar","nis":"000123","nama":"Penguji","kelas":"XI","password":"pendek"}'))).status===422)
  const options=await handle(new Request('http://local.test',{method:'OPTIONS',headers:{origin:'https://dubasdat.netlify.app'}}))
  assert(options.status===204 && options.headers.get('Access-Control-Allow-Origin')==='https://dubasdat.netlify.app')
 } finally {globalThis.fetch=original}
})
