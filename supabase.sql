-- Jalankan SELURUH file ini di Supabase > SQL Editor (aman diulang).

-- 1) Profil & peran. Siswa otomatis berperan 'siswa'; guru/admin dipromosikan manual (lihat bagian bawah).
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  role text not null default 'siswa' check (role in ('siswa','guru','admin')),
  created_at timestamptz default now()
);
alter table profiles enable row level security;

create or replace function is_staff() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from profiles where id = auth.uid() and role in ('guru','admin'))
$$;

create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin insert into profiles (id) values (new.id) on conflict do nothing; return new; end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

drop policy if exists "baca profil" on profiles;
create policy "baca profil" on profiles for select to authenticated using (id = auth.uid() or is_staff());
-- Tidak ada kebijakan insert/update: pengguna tidak bisa mengubah perannya sendiri.

-- 2) Data pemain (peringkat & hasil)
create table if not exists players (
  id text primary key,
  name text not null check (char_length(name) <= 30),
  kelas text check (char_length(kelas) <= 20),
  sekolah text check (char_length(sekolah) <= 60),
  xp int not null default 0 check (xp between 0 and 5000),
  progress jsonb,
  updated_at timestamptz default now()
);
alter table players add column if not exists progress jsonb;
alter table players enable row level security;
drop policy if exists "baca peringkat" on players;
drop policy if exists "daftar pemain" on players;
drop policy if exists "perbarui xp" on players;
drop policy if exists "baca" on players;
drop policy if exists "tulis sendiri" on players;
drop policy if exists "ubah sendiri" on players;
drop policy if exists "staf hapus" on players;
create policy "baca" on players for select to authenticated using (true);
create policy "tulis sendiri" on players for insert to authenticated with check (id = auth.uid()::text);
create policy "ubah sendiri" on players for update to authenticated using (id = auth.uid()::text) with check (id = auth.uid()::text);
create policy "staf hapus" on players for delete to authenticated using (is_staff());

-- 3) Misi tambahan (hanya guru/admin yang boleh menulis)
create table if not exists missions (
  id uuid primary key default gen_random_uuid(),
  judul text not null check (char_length(judul) <= 60),
  materi text not null check (char_length(materi) <= 4000),
  soal jsonb not null,
  created_at timestamptz default now()
);
alter table missions enable row level security;
drop policy if exists "baca misi" on missions;
drop policy if exists "guru kelola misi" on missions;
create policy "baca misi" on missions for select to authenticated using (true);
create policy "staf kelola misi" on missions for all to authenticated using (is_staff()) with check (is_staff());

-- 4) Menjadikan seseorang guru/admin: minta orangnya mendaftar dulu lewat aplikasi, lalu jalankan:
--   update profiles set role = 'guru'  where id = (select id from auth.users where email = 'guru@contoh.id');
--   update profiles set role = 'admin' where id = (select id from auth.users where email = 'admin@contoh.id');
-- Catatan: untuk kelas, pertimbangkan mematikan "Confirm email" di Authentication > Sign In / Providers > Email.

-- 5) Pendaftaran guru lewat KODE RAHASIA (tanpa perlu menjalankan SQL untuk tiap guru)
create table if not exists app_settings (key text primary key, value text);
alter table app_settings enable row level security;  -- tanpa kebijakan: tidak bisa dibaca lewat API
create or replace function claim_staff(kode text) returns text
language plpgsql security definer set search_path = public as $$
declare k text;
begin
  if auth.uid() is null then raise exception 'Masuk dulu.'; end if;
  select value into k from app_settings where key = 'kode_guru';
  if k is null or length(k) < 10 or kode is distinct from k then
    perform pg_sleep(1.5);                       -- memperlambat tebakan kode
    raise exception 'Kode guru salah.';
  end if;
  update profiles set role = 'guru' where id = auth.uid() and role = 'siswa';
  return (select role from profiles where id = auth.uid());
end $$;
revoke all on function claim_staff(text) from public, anon;
grant execute on function claim_staff(text) to authenticated;

-- Tentukan kode guru (minimal 10 karakter, rahasiakan, ganti bila bocor). Jalankan sekali dengan kodemu sendiri:
--   insert into app_settings (key, value) values ('kode_guru', 'GANTI-DENGAN-KODE-PANJANG-ANDA')
--   on conflict (key) do update set value = excluded.value;
-- Admin pertama tetap dijadikan lewat SQL (bagian 4). Guru lain cukup daftar di aplikasi memakai kode di atas.
