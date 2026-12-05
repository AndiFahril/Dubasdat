-- Migrasi 4: Tabel materi_modul untuk menyimpan versi editan materi oleh guru/admin.
-- Materi bawaan (default) di kode tidak pernah ditimpa atau dihapus.
-- Jika baris untuk suatu modul belum ada (atau dihapus lewat "Kembalikan ke Materi Asli"),
-- aplikasi otomatis menampilkan materi default.
begin;

create table if not exists public.materi_modul (
  modul_id text primary key check (modul_id ~ '^mod-0[1-5]$'),
  data jsonb not null,
  updated_by bigint references public.app_profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.materi_modul enable row level security;

revoke all on public.materi_modul from anon, authenticated;
grant select on public.materi_modul to anon, authenticated;
grant all on public.materi_modul to service_role;

drop policy if exists "materi_select_semua" on public.materi_modul;
create policy "materi_select_semua" on public.materi_modul
  for select to anon, authenticated
  using (true);

drop policy if exists "materi_write_pengajar_admin" on public.materi_modul;
create policy "materi_write_pengajar_admin" on public.materi_modul
  for all to authenticated
  using (public.is_admin_or_pengajar())
  with check (public.is_admin_or_pengajar());

commit;
