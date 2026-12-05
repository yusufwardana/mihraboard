# Admin — Mihrab Connect Board

Halaman admin: **https://mihraboard.vercel.app/#/admin**
(hash routing — path `/admin` biasa akan 404 di hosting statis tanpa rewrite).

## Login

- Login memakai Supabase Auth (email + kata sandi) lewat halaman admin itu
  sendiri. Tidak ada form pendaftaran publik.
- **Akun admin pertama dibuat di dashboard Supabase:**
  buka proyek `mihraboard` → Authentication → Users → Add user,
  isi email + kata sandi, lalu login di halaman admin.
- Setelah login, sesi tersimpan otomatis (supabase-js). Tombol Keluar ada di
  header halaman admin.

## Yang bisa dikelola (semua tersimpan ke database, board update realtime)

- **Jadwal Sholat** — pilih tanggal (default hari ini WIB), ubah jam + iqomah
  per sholat, Simpan (upsert per `prayer_date` + `prayer_key`). Bila tanggal
  itu belum ada jadwalnya, form dimulai dari jadwal hari sebelumnya (atau
  default bila belum ada sama sekali).
- **Pengumuman** — tambah / ubah / hapus; judul, isi, aktif, urutan,
  mulai/sampai (opsional). Board menampilkan pengumuman aktif urutan terkecil.
- **Kas Masjid** — tambah / hapus entri (label, jumlah Rp, masuk/keluar,
  catatan, tanggal); total saldo dihitung dari semua entri.
- **Pengaturan Board** — nama/alamat masjid, tanggal Hijriah, mode board,
  murotal, judul + sisa hari besar, pesan info masjid, teks ticker.

## Catatan

- RLS: anon hanya bisa baca (board TV), akun login bisa tulis. Jangan pernah
  menaruh `service_role` / secret key di frontend atau di env Vercel.
- Drawer Pengaturan di board (tombol gear / tombol `S`) hanya mengubah
  tampilan di perangkat TV itu saja (localStorage) — untuk mengubah data
  yang tampil di semua TV, pakai halaman admin ini.
- Env yang dibutuhkan aplikasi: `VITE_SUPABASE_URL` dan
  `VITE_SUPABASE_ANON_KEY` (publishable key, bukan secret).
