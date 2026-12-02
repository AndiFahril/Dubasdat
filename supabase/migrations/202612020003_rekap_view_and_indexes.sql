-- Migrasi 3: View rekap_nilai_siswa untuk query admin/pengajar yang efisien, serta index yang diperlukan.
begin;

-- Index pada kolom yang sering difilter
create index if not exists idx_progres_modul_user_id on public.progres_modul(user_id);
create index if not exists idx_progres_modul_modul_id on public.progres_modul(modul_id);
create index if not exists idx_riwayat_kuis_user_modul on public.riwayat_kuis_modul(user_id, modul_id, created_at desc);
create index if not exists idx_app_profiles_role_active on public.app_profiles(role, is_active);

-- View rekap nilai siswa (menggabungkan profil siswa dan nilai Modul 1-5 + jumlah percobaan)
create or replace view public.rekap_nilai_siswa
with (security_invoker = true) as
select
  p.id as user_id,
  p.nama,
  p.nis,
  p.email,
  p.kelas,
  p.is_active,
  max(case when pm.modul_id = 'mod-01' and pm.kuis_selesai then pm.skor_terbaik end) as skor_mod_01,
  max(case when pm.modul_id = 'mod-02' and pm.kuis_selesai then pm.skor_terbaik end) as skor_mod_02,
  max(case when pm.modul_id = 'mod-03' and pm.kuis_selesai then pm.skor_terbaik end) as skor_mod_03,
  max(case when pm.modul_id = 'mod-04' and pm.kuis_selesai then pm.skor_terbaik end) as skor_mod_04,
  max(case when pm.modul_id = 'mod-05' and pm.kuis_selesai then pm.skor_terbaik end) as skor_mod_05,
  count(case when pm.kuis_selesai then 1 end)::integer as jumlah_modul_dikerjakan,
  round(avg(case when pm.kuis_selesai then pm.skor_terbaik end), 2) as rata_rata,
  max(case when pm.kuis_selesai then pm.updated_at end) as terakhir_dikerjakan,
  coalesce((select count(*)::integer from public.riwayat_kuis_modul r where r.user_id = p.id), 0) as total_percobaan
from public.app_profiles p
left join public.progres_modul pm on pm.user_id = p.id
where p.role = 'siswa'
group by p.id, p.nama, p.nis, p.email, p.kelas, p.is_active;

grant select on public.rekap_nilai_siswa to service_role, authenticated;

commit;
