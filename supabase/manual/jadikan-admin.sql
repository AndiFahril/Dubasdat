-- Daftarkan akun kamu melalui web terlebih dahulu.
-- Ganti GANTI_NIS_ADMIN dengan NIS akun milikmu, pertahankan tanda petik.
-- Jalankan di SQL Editor proyek Supabase, bukan di MySQL/phpMyAdmin.
do $$
declare target_nis text := 'GANTI_NIS_ADMIN'; n integer;
begin
 if target_nis='GANTI_NIS_ADMIN' then raise exception 'Isi NIS admin terlebih dahulu.'; end if;
 update public.app_profiles set role='admin' where nis=target_nis;
 get diagnostics n=row_count;
 if n<>1 then raise exception 'NIS tidak ditemukan. Daftarkan akun terlebih dahulu.'; end if;
end $$;
-- Keluar dari web lalu masuk lagi. Halaman admin: /admin.
