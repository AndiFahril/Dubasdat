-- Migrasi 1: Kolom email, is_active, role 'pengajar', dan pembaruan fungsi sesi/profil.
-- Aman dijalankan pada database yang sudah memiliki data.
begin;

alter table public.app_profiles
  add column if not exists email text,
  add column if not exists is_active boolean not null default true;

-- Pastikan email unik (jika diisi)
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'app_profiles_email_key'
      and conrelid = 'public.app_profiles'::regclass
  ) then
    alter table public.app_profiles add constraint app_profiles_email_key unique (email);
  end if;
end $$;

-- Perbarui constraint role agar mendukung siswa, pengajar, dan admin
alter table public.app_profiles drop constraint if exists app_profiles_role_check;
alter table public.app_profiles
  add constraint app_profiles_role_check check (role in ('siswa', 'pengajar', 'admin'));

-- Perbarui app_user agar menyertakan email dan isActive
create or replace function public.app_user(p public.app_profiles) returns jsonb
language sql immutable as $$
  select jsonb_build_object(
    'id', p.id,
    'nis', p.nis,
    'email', p.email,
    'nama', p.nama,
    'kelas', p.kelas,
    'role', p.role,
    'isActive', p.is_active,
    'wajibGantiPassword', p.wajib_ganti_password
  )
$$;

-- Tolak akun nonaktif pada app_assert
create or replace function public.app_assert(a uuid, s uuid) returns public.app_profiles
language plpgsql set search_path = public, pg_temp as $$
declare p public.app_profiles;
begin
  select * into p from app_profiles where auth_id = a for update;
  if p.id is null then
    raise exception using errcode = 'P0001', message = 'Sesi berakhir atau profil tidak ditemukan. Masuk kembali.';
  end if;
  if not p.is_active then
    raise exception using errcode = 'P0001', message = 'Akun Anda telah dinonaktifkan oleh admin. Hubungi admin atau pengajar.';
  end if;
  if p.password_pending or not exists(
    select 1 from app_sessions
    where session_id = s and user_id = p.id and version = p.session_version and expires_at > now()
  ) then
    raise exception using errcode = 'P0001', message = 'Sesi berakhir atau password direset. Masuk kembali.';
  end if;
  return p;
end $$;

-- Tolak akun nonaktif saat mulai sesi
create or replace function public.app_session_start(a uuid, s uuid, v integer) returns jsonb
language plpgsql set search_path = public, pg_temp as $$
declare p public.app_profiles;
begin
  select * into p from app_profiles where auth_id = a for update;
  if p.id is null or p.password_pending or p.session_version <> v then
    raise exception 'Akun berubah. Masuk kembali.';
  end if;
  if not p.is_active then
    raise exception 'Akun Anda telah dinonaktifkan oleh admin. Hubungi admin atau pengajar.';
  end if;
  delete from app_sessions where user_id = p.id and expires_at < now();
  insert into app_sessions(session_id, user_id, version) values (s, p.id, v)
  on conflict (session_id) do nothing;
  return app_user(p);
end $$;

-- Izinkan admin mereset password siswa maupun pengajar (tetap larang reset sesama admin/diri sendiri lewat endpoint ini)
create or replace function public.app_password_begin(a uuid, s uuid, target_id bigint) returns public.app_profiles
language plpgsql set search_path = public, pg_temp as $$
declare p public.app_profiles; t public.app_profiles;
begin
  p = app_assert(a, s);
  if p.id <> target_id and (p.role <> 'admin' or p.wajib_ganti_password) then
    raise exception 'Akses ditolak.';
  end if;
  select * into t from app_profiles where id = target_id for update;
  if t.id is null or (p.id <> target_id and t.role = 'admin') then
    raise exception 'Pengguna target tidak ditemukan atau tidak dapat direset.';
  end if;
  update app_profiles
  set session_version = session_version + 1, wajib_ganti_password = true, password_pending = true
  where id = target_id
  returning * into t;
  delete from app_sessions where user_id = target_id;
  return t;
end $$;

commit;
