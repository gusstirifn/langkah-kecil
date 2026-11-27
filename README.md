# Langkah Kecil

Game edukasi berbasis web (PWA) untuk anak berkebutuhan khusus, berisi dua modul:
**Huruf & Angka Sentuh** dan **Rutinitas Harian**. Dirancang untuk tablet layar sentuh,
bisa dimainkan offline, tanpa akun. Semua data tersimpan di perangkat.

Status: **Fase 2 selesai.** Sudah ada pilih profil, menu modul, panel guru (kelola profil), dan PWA.
Kedua modul masih berupa layar "Sedang dibuat" (Fase 3 dan 4).

## Menjalankan di komputer

Butuh [Node.js](https://nodejs.org) versi 20 ke atas.

```bash
npm install      # sekali saja, memasang Vite dan font
npm run dev      # buka alamat yang muncul, mis. http://localhost:5173
```

`npm run dev` memakai `--host`, jadi tablet di Wi-Fi yang sama bisa membuka
alamat **Network** yang tertera (mis. `http://192.168.1.10:5173`) untuk mencoba langsung di layar sentuh.

Coba alurnya:
1. Tahan tombol gembok (kanan atas) selama 3 detik, lalu jawab soal penjumlahan.
2. Tambahkan satu atau dua profil anak, lalu kembali.
3. Ketuk profil, lalu pilih modul.

## Struktur

```
src/
├─ main.js            titik masuk, daftar layar
├─ core/
│  ├─ router.js       pindah layar (#/home, #/menu, #/guru, ...)
│  ├─ storage.js      profil, pengaturan, progres (localStorage)
│  ├─ audio.js        rekaman suara, cadangan suara perangkat (id-ID)
│  ├─ dom.js          helper membuat elemen + ikon
│  └─ ui.js           wajah/avatar, maskot, tombol, tombol tahan
├─ screens/           home, menu, teacher, comingSoon
├─ data/routines.json rutinitas bawaan
└─ styles/main.css    gaya clay 3D
public/
├─ icons/             ikon aplikasi
├─ audio/             taruh rekaman suara di sini (lihat bawah)
└─ images/            ilustrasi 3D kartu
```

## Suara

`say('nama-file', 'teks cadangan')` akan memutar `public/audio/nama-file.mp3`.
Kalau file belum ada, teks cadangan dibacakan oleh suara bawaan perangkat.
Jadi game sudah bisa dicoba sebelum semua rekaman siap.

## Deploy ke Netlify (gratis)

1. Buat repositori baru di GitHub, lalu dari folder ini jalankan:
   ```bash
   git init
   git add .
   git commit -m "Fase 2: kerangka Langkah Kecil"
   git branch -M main
   git remote add origin https://github.com/<username>/langkah-kecil.git
   git push -u origin main
   ```
2. Masuk ke [app.netlify.com](https://app.netlify.com) dengan akun GitHub, lalu pilih
   **Add new site → Import an existing project → GitHub** dan pilih repositori `langkah-kecil`.
3. Pengaturan build terbaca otomatis dari `netlify.toml` (`npm run build`, folder `dist`). Klik **Deploy**.
4. Setelah selesai, buka alamat `https://<nama>.netlify.app` di tablet. Di Chrome Android,
   pilih menu ⋮ → **Instal aplikasi** / **Tambahkan ke layar utama**.

Setiap `git push` berikutnya akan otomatis di-deploy ulang.

## Lisensi aset

Font Fredoka dan Lexend: SIL Open Font License (dipasang lewat paket `@fontsource`).
Catat sumber dan lisensi setiap gambar/suara yang ditambahkan nanti.
