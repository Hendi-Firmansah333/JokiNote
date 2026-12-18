# JokiNote — Laporan Jasa Joki (Modern Glass)

Aplikasi pencatatan laporan & pembayaran jasa joki menggunakan **React (Vite + Tailwind CSS)**, **Express.js**, dan database **MySQL**.

## Fitur
- **Autentikasi Login & Register** dengan tampilan *glassmorphism*, password terenkripsi (`bcryptjs`), dan sesi JWT tersimpan di MySQL (`users`)
- Ringkasan omzet tahunan (Total Nilai Order, Sudah Lunas, Belum Lunas) dengan kartu glassmorphism & progress bar
- Statistik diagram garis & area modern (Per Bulan, Per Sekolah, Per Jurusan, Per Tahun)
- Form tambah order baru dengan dropdown kaca interaktif (Sekolah/Kampus, Jurusan, Harga Jasa + input custom)
- Filter status (`Semua`, `Belum Lunas`, `Lunas`), filter per Sekolah/Kampus, & pencarian cepat
- Ekspor laporan langsung ke **Excel (`.xlsx`)** dan **PDF (`.pdf`)** lengkap dengan 3 card statistik
- Tabel laporan *scrollable* dengan header sticky, kolom `No`, badge status modern, serta **Edit** & **Hapus** dengan validasi dan konfirmasi aman
- **Pustaka Template Laporan**: Upload file template dokumen (`.docx`, `.pdf`, `.xlsx`, `.pptx`, `.zip`) ke server/MySQL dan unduh kapan saja

## Persiapan Database MySQL
1. Jalankan MySQL server (melalui **XAMPP** atau **Laragon**).
2. Sesuaikan konfigurasi koneksi di `server/.env` (default: `DB_HOST=localhost`, `DB_PORT=3306`, `DB_USER=root`, `DB_PASSWORD=`, `DB_NAME=jokinote`).
3. Database `jokinote`, tabel `orders`, dan data awal akan dibuat **secara otomatis** saat backend dijalankan, atau Anda bisa mengimpor `server/schema.sql` secara manual melalui phpMyAdmin / MySQL CLI.

## Cara Menjalankan
```bash
# Install dependencies (root, server, client)
npm install
npm run install:all

# Jalankan backend Express (:5000) & frontend React (:5173) bersamaan
npm run dev
```
Buka browser ke `http://localhost:5173`.
