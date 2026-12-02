-- Migrasi 2: Tabel riwayat percobaan kuis modul, fungsi SECURITY DEFINER is_admin(), dan policy RLS.
begin;

create table if not exists public.riwayat_kuis_modul (
  id bigint generated always as identity primary key,
  user_id bigint not null references public.app_profiles(id) on delete cascade,
  modul_id text not null check (modul_id ~ '^mod-0[1-5]$'),
  nilai numeric(5,2) not null check (nilai between 0 and 100),
  benar integer not null default 0,
  sebagian integer not null default 0,
  salah integer not null default 0,
  total integer not null default 0,
  detail jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.riwayat_kuis_modul enable row level security;
grant all on public.riwayat_kuis_modul to service_role;
grant usage, select on sequence public.riwayat_kuis_modul_id_seq to service_role;

-- Fungsi SECURITY DEFINER agar policy RLS tidak mengalami rekursi saat mengecek role di app_profiles.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.app_profiles
    where auth_id = auth.uid()
      and role = 'admin'
      and is_active = true
  );
$$;

create or replace function public.is_admin_or_pengajar() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.app_profiles
    where auth_id = auth.uid()
      and role in ('admin', 'pengajar')
      and is_active = true
  );
$$;

revoke all on function public.is_admin(), public.is_admin_or_pengajar() from public;
grant execute on function public.is_admin(), public.is_admin_or_pengajar() to authenticated, service_role;

-- RLS Policy untuk app_profiles
drop policy if exists "profil_select_sendiri" on public.app_profiles;
create policy "profil_select_sendiri" on public.app_profiles
  for select to authenticated
  using (auth_id = auth.uid());

drop policy if exists "profil_select_admin_pengajar" on public.app_profiles;
create policy "profil_select_admin_pengajar" on public.app_profiles
  for select to authenticated
  using (public.is_admin_or_pengajar());

-- RLS Policy untuk progres_modul (siswa: SELECT & INSERT milik sendiri, tanpa UPDATE/DELETE)
drop policy if exists "nilai_select_sendiri" on public.progres_modul;
create policy "nilai_select_sendiri" on public.progres_modul
  for select to authenticated
  using (
    exists (
      select 1 from public.app_profiles ap
      where ap.id = progres_modul.user_id and ap.auth_id = auth.uid() and ap.is_active = true
    )
  );

drop policy if exists "nilai_insert_sendiri" on public.progres_modul;
create policy "nilai_insert_sendiri" on public.progres_modul
  for insert to authenticated
  with check (
    exists (
      select 1 from public.app_profiles ap
      where ap.id = progres_modul.user_id and ap.auth_id = auth.uid() and ap.is_active = true
    )
  );

drop policy if exists "nilai_select_admin_pengajar" on public.progres_modul;
create policy "nilai_select_admin_pengajar" on public.progres_modul
  for select to authenticated
  using (public.is_admin_or_pengajar());

-- RLS Policy untuk riwayat_kuis_modul (siswa: SELECT & INSERT milik sendiri, tanpa UPDATE/DELETE)
drop policy if exists "riwayat_select_sendiri" on public.riwayat_kuis_modul;
create policy "riwayat_select_sendiri" on public.riwayat_kuis_modul
  for select to authenticated
  using (
    exists (
      select 1 from public.app_profiles ap
      where ap.id = riwayat_kuis_modul.user_id and ap.auth_id = auth.uid() and ap.is_active = true
    )
  );

drop policy if exists "riwayat_insert_sendiri" on public.riwayat_kuis_modul;
create policy "riwayat_insert_sendiri" on public.riwayat_kuis_modul
  for insert to authenticated
  with check (
    exists (
      select 1 from public.app_profiles ap
      where ap.id = riwayat_kuis_modul.user_id and ap.auth_id = auth.uid() and ap.is_active = true
    )
  );

drop policy if exists "riwayat_select_admin_pengajar" on public.riwayat_kuis_modul;
create policy "riwayat_select_admin_pengajar" on public.riwayat_kuis_modul
  for select to authenticated
  using (public.is_admin_or_pengajar());

-- Perbarui app_data agar setiap submit kuis modul juga mencatat riwayat ke riwayat_kuis_modul
create or replace function public.app_data(a uuid, s uuid, aksi text, d jsonb default '{}') returns jsonb
language plpgsql set search_path = public, pg_temp as $$
declare
  p app_profiles;
  snap jsonb;
  idmod text;
  nomor integer;
  lama numeric;
  rekor boolean;
  l text;
  stars integer;
  pts integer;
  hasil jsonb;
begin
  p = app_assert(a, s);
  if p.wajib_ganti_password then
    raise exception 'Ganti password sementara terlebih dahulu.';
  end if;
  snap = app_snapshot(p.id);
  if aksi = 'snapshot' then
    return jsonb_build_object('data', snap);
  end if;

  if aksi in ('fase', 'modul') then
    idmod = d->>'modulId';
    if idmod is null or idmod !~ '^mod-0[1-5]$' then
      raise exception 'Modul tidak valid.';
    end if;
    nomor = right(idmod, 2)::integer;
    if aksi = 'modul' and nomor > 1 and coalesce((snap#>>array['modul', 'mod-0' || (nomor - 1)::text, 'skor'])::numeric, 0) < 75 then
      raise exception 'Lulus kuis modul sebelumnya terlebih dahulu.';
    end if;

    insert into progres_modul(user_id, modul_id) values (p.id, idmod) on conflict do nothing;

    if aksi = 'fase' then
      if d->>'fase' not in ('konseptual', 'interaktif') or d->>'fase' is null then
        raise exception 'Fase tidak valid.';
      end if;
      update progres_modul
      set materi_selesai = materi_selesai or (d->>'fase' = 'konseptual'),
          simulasi_selesai = simulasi_selesai or (d->>'fase' = 'interaktif'),
          updated_at = now()
      where user_id = p.id and modul_id = idmod;
    else
      select skor_terbaik into lama from progres_modul where user_id = p.id and modul_id = idmod;
      hasil = d->'hasil';
      rekor = lama is null or (hasil->>'nilai')::numeric > lama;

      insert into riwayat_kuis_modul(user_id, modul_id, nilai, benar, sebagian, salah, total, detail)
      values (
        p.id,
        idmod,
        (hasil->>'nilai')::numeric,
        coalesce((hasil->>'benar')::integer, 0),
        coalesce((hasil->>'sebagian')::integer, 0),
        coalesce((hasil->>'salah')::integer, 0),
        coalesce((hasil->>'total')::integer, 0),
        hasil
      );

      update progres_modul
      set kuis_selesai = true,
          skor_terbaik = case when rekor then (hasil->>'nilai')::numeric else skor_terbaik end,
          detail_kuis = case when rekor then hasil else detail_kuis end,
          updated_at = now()
      where user_id = p.id and modul_id = idmod;

      return jsonb_build_object('hasil', hasil, 'rekorBaru', rekor, 'data', app_snapshot(p.id));
    end if;
  elsif aksi in ('kasus', 'tantangan') then
    l = d->>'level';
    stars = case l when 'easy' then 8 when 'medium' then 14 when 'hard' then 18 else 999 end;
    pts = case l when 'easy' then 200 when 'medium' then 350 when 'hard' then 450 else 999 end;
    if (snap#>>'{capaian,bintang}')::integer < stars or (snap#>>'{capaian,poin}')::numeric < pts then
      raise exception 'Capaian kuis modul akun ini belum memenuhi syarat level.';
    end if;
    if aksi = 'kasus' then
      insert into kasus_terakhir values (p.id, l, d->>'kasusId')
      on conflict (user_id, level) do update set kasus_id = excluded.kasus_id;
    else
      insert into hasil_tantangan(user_id, level, kasus_id, attempt_id, snapshot_kasus, jawaban, nilai, durasi_detik)
      values (
        p.id,
        l,
        d->>'kasusId',
        d->>'attemptId',
        d->'snapshot',
        d->'penilaian',
        (d#>>'{penilaian,nilai}')::numeric,
        (d->>'durasiDetik')::integer
      )
      on conflict (user_id, attempt_id) do nothing;
      select jawaban, level into hasil, l from hasil_tantangan where user_id = p.id and attempt_id = d->>'attemptId';
      return jsonb_build_object('penilaian', hasil, 'level', l, 'data', app_snapshot(p.id));
    end if;
  else
    raise exception 'Aksi tidak dikenal.';
  end if;

  return jsonb_build_object('data', app_snapshot(p.id));
end $$;

commit;
