# JokiNote — Workspace Rules

## Auto-Dokumentasi & Sinkronisasi GitHub
Setiap kali ada perubahan kode, skema database, konfigurasi, atau fitur pada project ini:
1. **Perbarui Dokumentasi**: Jika ada perubahan fitur, endpoint API, struktur folder, atau langkah setup, perbarui `README.md` agar tetap akurat.
2. **Commit & Push Otomatis ke GitHub**:
   - Pastikan file sensitif (`server/.env`) dan folder hasil build/dependensi (`node_modules/`, `client/dist/`) tetap terabaikan oleh `.gitignore`.
   - Jalankan `git add .` lalu buat commit dengan pesan yang rapi dan deskriptif menggunakan format Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`) beserta ringkasan perubahan yang jelas.
   - Langsung `git push origin main` agar semua perubahan terdokumentasi dan tersimpan otomatis di repository GitHub (`https://github.com/Hendi-Firmansah333/JokiNote.git`).
3. **Verifikasi Sebelum Push**: Pastikan build frontend (`npm run build`) dan sintaks backend (`node --check server/index.js`) lulus sebelum melakukan push.
