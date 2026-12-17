# JokiNote — Laporan Jasa Joki (Modern Glass)

Aplikasi pencatatan laporan & pembayaran jasa joki menggunakan **React (Vite + Tailwind CSS)**, **Express.js**, dan database **MySQL**.

## Fitur
- Ringkasan omzet tahunan (Total Nilai Order, Sudah Lunas, Belum Lunas)
- Grafik omzet bulanan (Jan–Des) membandingkan pendapatan Lunas dan Belum Lunas
- Pergantian periode tahun (`<`, dropdown tahun, `>`)
- Form tambah order baru (Nama Klien, Sekolah/Kampus, Jurusan, Harga Jasa, Bulan, Status Pembayaran)
- Filter status (`Semua`, `Belum Lunas`, `Lunas`) & pencarian cepat (nama, sekolah, jurusan)
- Klik badge status langsung di tabel untuk toggle `Lunas` ↔ `Belum Lunas`
- Hapus order langsung tersinkronisasi ke MySQL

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
