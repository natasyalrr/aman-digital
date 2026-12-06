# Aman Digital — Game Keamanan Digital SMP Kelas VIII

Web statis (HTML + Tailwind CDN). Jalan di HP, iPad, dan laptop.

## Struktur folder
```
index.html            # markup 21 layar (HTML saja)
config.js             # kunci Supabase (isi sendiri)
supabase.sql          # tabel + aturan keamanan database
css/style.css         # gaya tambahan: responsif, tombol suara, toast
js/tailwind.config.js # token desain Stitch (warna, font, radius)
js/images.js          # daftar gambar -> assets/img
js/screens.js         # logika layar bawaan (uji sandi, bagikan/tahan, malware, LKPD)
js/app.js             # inti game: state, XP, navigasi, kuis, suara Obi, peringkat
assets/img/           # semua ilustrasi (JPG)
```
Soal kuis ada di `js/app.js` (array `B`), materi misi 2-6 di array `MD`.

## Deploy ke GitHub Pages
1. Upload semua file ini ke repo.
2. Settings > Pages > Deploy from a branch > `main` / root.

## Menyalakan database papan peringkat (Supabase, gratis)
1. Buat project di supabase.com.
2. SQL Editor: jalankan isi `supabase.sql`.
3. Project Settings > API: salin **Project URL** dan **anon public key** ke `config.js`.
4. Commit. Papan peringkat langsung aktif.

Tanpa langkah ini game tetap jalan (progres tersimpan di browser siswa), tetapi papan peringkat hanya menampilkan pemain itu sendiri.

## Daftar & masuk
- **Siswa baru:** satu layar *Profil Pemain Baru*: nama panggilan, kelas, sekolah, email, kata sandi (min. 8 karakter), avatar, lalu **Mulai bermain**.
- **Siswa lama:** di layar yang sama tekan *Sudah punya akun? Masuk*, isi email dan kata sandi. Progres dipulihkan dari database.
- **Guru/Admin:** tombol *Masuk sebagai Guru / Admin* di layar Masuk. Peran diberikan lewat SQL (lihat `supabase.sql` bagian 4).
- Untuk kelas, pertimbangkan mematikan *Confirm email* di Supabase (Authentication > Sign In / Providers > Email) supaya siswa tidak perlu konfirmasi lewat surel.
- Tanpa Supabase (`config.js` kosong), kolom email/sandi disembunyikan dan game berjalan lokal.

## Data & privasi
- Awalnya kosong: tidak ada pemain contoh.
- Yang dikirim ke database hanya: nama panggilan, kelas, sekolah, XP (siswa menyetujui di layar Masuk). Gunakan nama panggilan, bukan nama lengkap.
- Gunakan hanya anon key. Jangan pernah menaruh service_role key di repo.
- Setiap siswa punya akun (email + kata sandi, disimpan aman oleh Supabase Auth). Aturan database (RLS) hanya mengizinkan siswa menulis data miliknya sendiri, jadi data siswa lain tidak bisa diubah.
