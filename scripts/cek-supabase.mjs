const url=process.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/,'')
const key=process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
if(!url || !key) throw new Error('Isi .env.local dari .env.example terlebih dahulu.')
try {
 const r=await fetch(`${url}/functions/v1/dubasdat-api`,{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Origin:'https://dubasdat.netlify.app'},body:JSON.stringify({aksi:'health'}),signal:AbortSignal.timeout(20000)})
 const result=await r.json()
 if(!r.ok || !result.berhasil) throw new Error(result.pesan??result.message??`HTTP ${r.status}`)
 console.log('BERHASIL: Edge Function dan tabel Supabase terjangkau. Berikutnya uji daftar/login di website.')
} catch(e) { console.error('BELUM TERHUBUNG:',e instanceof Error?e.message:'Periksa koneksi.'); process.exitCode=1 }
