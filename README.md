# MADINATI — Jelajahi Bahasa Arab

Aplikasi belajar Bahasa Arab bergaya Modern Islamic Game untuk pemula dan pengguna umum.

## Fitur
- 50 level bertahap × 20 soal = 1.000 soal latihan.
- Materi per level: tujuan belajar, catatan bahasa, kosakata, arti, dan transliterasi.
- Kuis pilihan ganda dengan umpan balik langsung.
- Mini-game Pasangkan Kata dan Tantangan Kilat.
- XP, koin, progres level, streak, lencana, profil, dan leaderboard contoh.
- Progres tersimpan di localStorage browser.
- Responsif untuk desktop, tablet, dan ponsel.

## Menjalankan lokal
Gunakan Node.js 18+:
```bash
npm install
npm run dev
```
Build produksi:
```bash
npm run build
npm run preview
```

## Deploy GitHub + Vercel
1. Ekstrak ZIP dan unggah isi folder ke repository GitHub.
2. Di Vercel pilih **Add New → Project**, lalu impor repository.
3. Framework: **Vite**, Build Command: `npm run build`, Output Directory: `dist`.
4. Klik **Deploy**.

## Catatan
Versi ini menyimpan progres di browser lokal. Leaderboard masih berupa data contoh, belum tersinkron antar pengguna. Untuk akun multi-pengguna dan leaderboard online, integrasikan Supabase atau Firebase.
