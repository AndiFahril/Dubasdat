-- Jalankan hanya di proyek Supabase yang dipilih, melalui SQL Editor.
-- Tidak menghapus atau menyalin database MySQL lama.
begin;
create table public.app_profiles (
 id bigint generated always as identity primary key,
 auth_id uuid not null unique references auth.users(id) on delete cascade,
 nis text not null unique check (nis ~ '^[0-9]{1,30}$'),
 nama text not null check (length(nama) between 2 and 100),
 kelas text not null check (length(kelas) between 2 and 60),
 role text not null default 'siswa' check (role in ('siswa','admin')),
 wajib_ganti_password boolean not null default false,
 session_version integer not null default 1,
 password_pending boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.app_sessions (
 session_id uuid primary key, user_id bigint not null references public.app_profiles(id) on delete cascade,
 version integer not null, expires_at timestamptz not null default now()+interval '7 days'
);
create index on public.app_sessions(user_id);
create table public.progres_modul (
 user_id bigint not null references public.app_profiles(id) on delete cascade,
 modul_id text not null check (modul_id ~ '^mod-0[1-5]$'),
 materi_selesai boolean not null default false, simulasi_selesai boolean not null default false,
 kuis_selesai boolean not null default false, skor_terbaik numeric(5,2) check (skor_terbaik between 0 and 100),
 detail_kuis jsonb, updated_at timestamptz not null default now(), primary key(user_id,modul_id)
);
create table public.hasil_tantangan (
 id bigint generated always as identity primary key,
 user_id bigint not null references public.app_profiles(id) on delete cascade,
 level text not null check (level in ('easy','medium','hard')), kasus_id text not null,
 attempt_id text not null, snapshot_kasus jsonb not null, jawaban jsonb not null,
 nilai numeric(5,2) not null check (nilai between 0 and 100), durasi_detik integer not null check (durasi_detik between 0 and 86400),
 created_at timestamptz not null default now(), unique(user_id,attempt_id)
);
create index on public.hasil_tantangan(user_id,id desc);
create table public.kasus_terakhir (
 user_id bigint not null references public.app_profiles(id) on delete cascade,
 level text not null, kasus_id text not null, primary key(user_id,level)
);
create table public.admin_audit (
 id bigint generated always as identity primary key,
 admin_id bigint references public.app_profiles(id) on delete set null,
 siswa_id bigint references public.app_profiles(id) on delete set null,
 aksi text not null, created_at timestamptz not null default now()
);
create table public.app_rate_limits (key text primary key, mulai timestamptz not null, jumlah integer not null);

-- Tak ada akses langsung ke tabel dari publishable key, termasuk setelah login.
alter table public.app_profiles enable row level security;
alter table public.app_sessions enable row level security;
alter table public.progres_modul enable row level security;
alter table public.hasil_tantangan enable row level security;
alter table public.kasus_terakhir enable row level security;
alter table public.admin_audit enable row level security;
alter table public.app_rate_limits enable row level security;
revoke all on public.app_profiles,public.app_sessions,public.progres_modul,public.hasil_tantangan,public.kasus_terakhir,public.admin_audit,public.app_rate_limits from anon,authenticated;
grant all on public.app_profiles,public.app_sessions,public.progres_modul,public.hasil_tantangan,public.kasus_terakhir,public.admin_audit,public.app_rate_limits to service_role;
grant usage,select on sequence public.app_profiles_id_seq,public.hasil_tantangan_id_seq,public.admin_audit_id_seq to service_role;
revoke all on sequence public.app_profiles_id_seq,public.hasil_tantangan_id_seq,public.admin_audit_id_seq from anon,authenticated;

create function public.app_limit(k text, maksimum integer, detik integer) returns boolean
language plpgsql set search_path=public,pg_temp as $$
declare n integer;
begin
 insert into app_rate_limits values(k,now(),1)
 on conflict(key) do update set
 jumlah=case when app_rate_limits.mulai < now()-make_interval(secs=>detik) then 1 else app_rate_limits.jumlah+1 end,
 mulai=case when app_rate_limits.mulai < now()-make_interval(secs=>detik) then now() else app_rate_limits.mulai end
 returning jumlah into n;
 -- Pembersihan kecil agar bucket tidak bertambah tanpa batas.
 delete from app_rate_limits where key in (select key from app_rate_limits where mulai < now()-interval '1 day' limit 100);
 return n<=maksimum;
end $$;

create function public.app_user(p app_profiles) returns jsonb language sql immutable as $$
 select jsonb_build_object('id',p.id,'nis',p.nis,'nama',p.nama,'kelas',p.kelas,'role',p.role,'wajibGantiPassword',p.wajib_ganti_password)
$$;

create function public.app_assert(a uuid, s uuid) returns app_profiles
language plpgsql set search_path=public,pg_temp as $$
declare p app_profiles;
begin
 select * into p from app_profiles where auth_id=a for update;
 if p.id is null or p.password_pending or not exists(select 1 from app_sessions where session_id=s and user_id=p.id and version=p.session_version and expires_at>now()) then
 raise exception using errcode='P0001',message='Sesi berakhir atau password direset. Masuk kembali.';
 end if;
 return p;
end $$;

create function public.app_snapshot(uid bigint) returns jsonb
language plpgsql set search_path=public,pg_temp as $$
declare m jsonb='{}'; h jsonb='{}'; akhir jsonb='{}'; percobaan jsonb='[]'; r record;
 poin numeric=0; bintang integer=0; v jsonb;
begin
 for r in select * from progres_modul where user_id=uid loop
 m=m||jsonb_build_object(r.modul_id,jsonb_build_object('skor',r.skor_terbaik,'konseptual',r.materi_selesai,'interaktif',r.simulasi_selesai,'evaluasi',coalesce(r.skor_terbaik>=75,false),'dikerjakan',r.kuis_selesai,'detail',r.detail_kuis,'updatedAt',r.updated_at));
 poin=poin+coalesce(r.skor_terbaik,0);
 bintang=bintang+case when r.skor_terbaik>=100 then 4 when r.skor_terbaik>=75 then 3 when r.skor_terbaik>=50 then 2 when r.skor_terbaik>=25 then 1 else 0 end;
 end loop;
 for r in select distinct on(level) *,max(nilai) over(partition by level) terbaik from hasil_tantangan where user_id=uid order by level,id desc loop
 v=jsonb_build_object('nilai',r.nilai,'benar',(r.jawaban->>'benar')::integer,'total',(r.jawaban->>'total')::integer,'kasus',r.kasus_id,'selesaiPada',r.created_at,'durasiDetik',r.durasi_detik,'terbaik',r.terbaik);
 h=h||jsonb_build_object(r.level,v); akhir=akhir||jsonb_build_object(r.level,r.kasus_id);
 end loop;
 for r in select * from kasus_terakhir where user_id=uid loop akhir=akhir||jsonb_build_object(r.level,r.kasus_id); end loop;
 for r in select *,max(nilai) over(partition by level) terbaik from hasil_tantangan where user_id=uid order by id desc limit 10 loop
 percobaan=percobaan||jsonb_build_array(jsonb_build_object('id',r.id,'level',r.level,'nilai',r.nilai,'benar',(r.jawaban->>'benar')::integer,'total',(r.jawaban->>'total')::integer,'kasus',r.kasus_id,'selesaiPada',r.created_at,'durasiDetik',r.durasi_detik,'terbaik',r.terbaik));
 end loop;
 return jsonb_build_object('versi',1,'userId',uid,'modul',m,'capaian',jsonb_build_object('poin',poin,'bintang',bintang),'riwayat',jsonb_build_object('terakhir',akhir,'hasil',h),'percobaan',percobaan);
end $$;

-- Satu transaksi mengunci profil, memeriksa ulang sesi dan menyimpan hasil.
-- Payload nilai hanya berasal dari penilai Edge, bukan browser.
create function public.app_data(a uuid,s uuid,aksi text,d jsonb default '{}') returns jsonb
language plpgsql set search_path=public,pg_temp as $$
declare p app_profiles; snap jsonb; idmod text; nomor integer; lama numeric; rekor boolean; l text; stars integer; pts integer; hasil jsonb;
begin
 p=app_assert(a,s);
 if p.wajib_ganti_password then raise exception 'Ganti password sementara terlebih dahulu.'; end if;
 snap=app_snapshot(p.id);
 if aksi='snapshot' then return jsonb_build_object('data',snap); end if;
 if aksi in ('fase','modul') then
 idmod=d->>'modulId';
 if idmod is null or idmod !~ '^mod-0[1-5]$' then raise exception 'Modul tidak valid.'; end if;
 nomor=right(idmod,2)::integer;
 if aksi='modul' and nomor>1 and coalesce((snap#>>array['modul','mod-0'||(nomor-1)::text,'skor'])::numeric,0)<75 then raise exception 'Lulus kuis modul sebelumnya terlebih dahulu.'; end if;
 insert into progres_modul(user_id,modul_id) values(p.id,idmod) on conflict do nothing;
 if aksi='fase' then
 if d->>'fase' not in ('konseptual','interaktif') or d->>'fase' is null then raise exception 'Fase tidak valid.'; end if;
 update progres_modul set materi_selesai=materi_selesai or d->>'fase'='konseptual',simulasi_selesai=simulasi_selesai or d->>'fase'='interaktif',updated_at=now() where user_id=p.id and modul_id=idmod;
 else
 select skor_terbaik into lama from progres_modul where user_id=p.id and modul_id=idmod;
 hasil=d->'hasil'; rekor=lama is null or (hasil->>'nilai')::numeric>lama;
 update progres_modul set kuis_selesai=true,skor_terbaik=case when rekor then (hasil->>'nilai')::numeric else skor_terbaik end,detail_kuis=case when rekor then hasil else detail_kuis end,updated_at=now() where user_id=p.id and modul_id=idmod;
 return jsonb_build_object('hasil',hasil,'rekorBaru',rekor,'data',app_snapshot(p.id));
 end if;
 elsif aksi in ('kasus','tantangan') then
 l=d->>'level';
 stars=case l when 'easy' then 8 when 'medium' then 14 when 'hard' then 18 else 999 end;
 pts=case l when 'easy' then 200 when 'medium' then 350 when 'hard' then 450 else 999 end;
 if (snap#>>'{capaian,bintang}')::integer<stars or (snap#>>'{capaian,poin}')::numeric<pts then raise exception 'Capaian kuis modul akun ini belum memenuhi syarat level.'; end if;
 if aksi='kasus' then
 insert into kasus_terakhir values(p.id,l,d->>'kasusId') on conflict(user_id,level) do update set kasus_id=excluded.kasus_id;
 else
 insert into hasil_tantangan(user_id,level,kasus_id,attempt_id,snapshot_kasus,jawaban,nilai,durasi_detik)
 values(p.id,l,d->>'kasusId',d->>'attemptId',d->'snapshot',d->'penilaian',(d#>>'{penilaian,nilai}')::numeric,(d->>'durasiDetik')::integer) on conflict(user_id,attempt_id) do nothing;
 select jawaban,level into hasil,l from hasil_tantangan where user_id=p.id and attempt_id=d->>'attemptId';
 return jsonb_build_object('penilaian',hasil,'level',l,'data',app_snapshot(p.id));
 end if;
 else raise exception 'Aksi tidak dikenal.';
 end if;
 return jsonb_build_object('data',app_snapshot(p.id));
end $$;

create function public.app_session_start(a uuid,s uuid,v integer) returns jsonb
language plpgsql set search_path=public,pg_temp as $$
declare p app_profiles;
begin
 select * into p from app_profiles where auth_id=a for update;
 if p.id is null or p.password_pending or p.session_version<>v then raise exception 'Akun berubah. Masuk kembali.'; end if;
 delete from app_sessions where user_id=p.id and expires_at<now();
 insert into app_sessions(session_id,user_id,version) values(s,p.id,v) on conflict(session_id) do nothing;
 return app_user(p);
end $$;

-- Fail closed: versi berubah sebelum password diubah di Supabase Auth.
create function public.app_password_begin(a uuid,s uuid,target_id bigint) returns app_profiles
language plpgsql set search_path=public,pg_temp as $$
declare p app_profiles; t app_profiles;
begin
 p=app_assert(a,s);
 if p.id<>target_id and (p.role<>'admin' or p.wajib_ganti_password) then raise exception 'Akses ditolak.'; end if;
 select * into t from app_profiles where id=target_id for update;
 if t.id is null or (p.id<>target_id and t.role<>'siswa') then raise exception 'Siswa tidak ditemukan.'; end if;
 update app_profiles set session_version=session_version+1,wajib_ganti_password=true,password_pending=true where id=target_id returning * into t;
 delete from app_sessions where user_id=target_id;
 return t;
end $$;
create function public.app_password_finish(uid bigint,v integer,paksa boolean default false,auditor bigint default null) returns void
language plpgsql set search_path=public,pg_temp as $$
begin
 update app_profiles set wajib_ganti_password=paksa,password_pending=false where id=uid and session_version=v;
 if not found then raise exception 'Akun berubah saat password diganti. Masuk kembali.'; end if;
 if auditor is not null then insert into admin_audit(admin_id,siswa_id,aksi) values(auditor,uid,'reset-password'); end if;
end $$;

-- Seluruh fungsi ini khusus Edge Function; publishable key tidak dapat menjalankannya.
revoke all on function public.app_limit(text,integer,integer),public.app_user(app_profiles),public.app_assert(uuid,uuid),public.app_snapshot(bigint),public.app_data(uuid,uuid,text,jsonb),public.app_session_start(uuid,uuid,integer),public.app_password_begin(uuid,uuid,bigint),public.app_password_finish(bigint,integer,boolean,bigint) from public,anon,authenticated;
grant execute on function public.app_limit(text,integer,integer),public.app_user(app_profiles),public.app_assert(uuid,uuid),public.app_snapshot(bigint),public.app_data(uuid,uuid,text,jsonb),public.app_session_start(uuid,uuid,integer),public.app_password_begin(uuid,uuid,bigint),public.app_password_finish(bigint,integer,boolean,bigint) to service_role;
commit;
