import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { initDatabase, pool } from './db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEMPLATES_DIR = path.join(__dirname, 'uploads', 'templates');
fs.mkdirSync(TEMPLATES_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, TEMPLATES_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
});

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

/**
 * Middleware to ensure DB schema is initialized before handling API routes.
 */
async function ensureDbReady(req, res, next) {
  try {
    await initDatabase();
    next();
  } catch (err) {
    console.error('[DB Error]', err.message);
    res.status(503).json({
      error: 'Koneksi ke database MySQL gagal. Pastikan service MySQL (XAMPP/Laragon) sudah berjalan dan konfigurasi server/.env sesuai.',
      details: err.message,
    });
  }
}

app.get('/api/health', async (_req, res) => {
  try {
    await initDatabase();
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      message: err.message,
    });
  }
});

app.get('/api/orders', ensureDbReady, async (req, res) => {
  try {
    const { tahun } = req.query;
    let sql =
      'SELECT id, tahun, bulan, nama, sekolah, jurusan, harga, status, created_at, updated_at FROM orders';
    const params = [];

    if (tahun !== undefined && tahun !== '') {
      const parsedYear = Number(tahun);
      if (!Number.isInteger(parsedYear) || parsedYear < 2000 || parsedYear > 2100) {
        return res.status(400).json({ error: 'Parameter tahun tidak valid.' });
      }
      sql += ' WHERE tahun = ?';
      params.push(parsedYear);
    }

    sql += ' ORDER BY id DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('GET /api/orders error:', err);
    res.status(500).json({ error: 'Gagal mengambil data order dari database.' });
  }
});

app.post('/api/orders', ensureDbReady, async (req, res) => {
  try {
    const { tahun, bulan, nama, sekolah, jurusan, harga, status } = req.body;

    const cleanNama = String(nama || '').trim();
    const cleanSekolah = String(sekolah || '').trim();
    const cleanJurusan = String(jurusan || '').trim();
    const parsedTahun = Number(tahun);
    const parsedBulan = Number(bulan);
    const parsedHarga = Math.max(0, parseInt(harga, 10) || 0);
    const cleanStatus = status === 'Lunas' ? 'Lunas' : 'Belum Lunas';

    if (!cleanNama || !cleanSekolah || !cleanJurusan) {
      return res.status(400).json({ error: 'Nama, sekolah, dan jurusan wajib diisi.' });
    }
    if (!Number.isInteger(parsedTahun) || parsedTahun < 2000 || parsedTahun > 2100) {
      return res.status(400).json({ error: 'Tahun tidak valid.' });
    }
    if (!Number.isInteger(parsedBulan) || parsedBulan < 0 || parsedBulan > 11) {
      return res.status(400).json({ error: 'Bulan tidak valid (0-11).' });
    }

    const [result] = await pool.query(
      'INSERT INTO orders (tahun, bulan, nama, sekolah, jurusan, harga, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [parsedTahun, parsedBulan, cleanNama, cleanSekolah, cleanJurusan, parsedHarga, cleanStatus]
    );

    const [createdRows] = await pool.query(
      'SELECT id, tahun, bulan, nama, sekolah, jurusan, harga, status, created_at, updated_at FROM orders WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(createdRows[0]);
  } catch (err) {
    console.error('POST /api/orders error:', err);
    res.status(500).json({ error: 'Gagal menyimpan order ke database.' });
  }
});

app.put('/api/orders/:id', ensureDbReady, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID order tidak valid.' });
    }

    const { tahun, bulan, nama, sekolah, jurusan, harga, status } = req.body;
    const cleanNama = String(nama || '').trim();
    const cleanSekolah = String(sekolah || '').trim();
    const cleanJurusan = String(jurusan || '').trim();
    const parsedTahun = Number(tahun);
    const parsedBulan = Number(bulan);
    const parsedHarga = Math.max(0, parseInt(harga, 10) || 0);
    const cleanStatus = status === 'Lunas' ? 'Lunas' : 'Belum Lunas';

    if (!cleanNama || !cleanSekolah || !cleanJurusan) {
      return res.status(400).json({ error: 'Nama, sekolah, dan jurusan wajib diisi.' });
    }
    if (!Number.isInteger(parsedTahun) || parsedTahun < 2000 || parsedTahun > 2100) {
      return res.status(400).json({ error: 'Tahun tidak valid.' });
    }
    if (!Number.isInteger(parsedBulan) || parsedBulan < 0 || parsedBulan > 11) {
      return res.status(400).json({ error: 'Bulan tidak valid (0-11).' });
    }

    const [result] = await pool.query(
      'UPDATE orders SET tahun = ?, bulan = ?, nama = ?, sekolah = ?, jurusan = ?, harga = ?, status = ? WHERE id = ?',
      [parsedTahun, parsedBulan, cleanNama, cleanSekolah, cleanJurusan, parsedHarga, cleanStatus, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order tidak ditemukan.' });
    }

    const [updatedRows] = await pool.query(
      'SELECT id, tahun, bulan, nama, sekolah, jurusan, harga, status, created_at, updated_at FROM orders WHERE id = ?',
      [id]
    );

    res.json(updatedRows[0]);
  } catch (err) {
    console.error('PUT /api/orders/:id error:', err);
    res.status(500).json({ error: 'Gagal memperbarui data order.' });
  }
});

app.patch('/api/orders/:id/status', ensureDbReady, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID order tidak valid.' });
    }

    const [existing] = await pool.query('SELECT id, status FROM orders WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Order tidak ditemukan.' });
    }

    const requestedStatus = req.body?.status;
    const nextStatus =
      requestedStatus === 'Lunas' || requestedStatus === 'Belum Lunas'
        ? requestedStatus
        : existing[0].status === 'Lunas'
          ? 'Belum Lunas'
          : 'Lunas';

    await pool.query('UPDATE orders SET status = ? WHERE id = ?', [nextStatus, id]);

    const [updatedRows] = await pool.query(
      'SELECT id, tahun, bulan, nama, sekolah, jurusan, harga, status, created_at, updated_at FROM orders WHERE id = ?',
      [id]
    );

    res.json(updatedRows[0]);
  } catch (err) {
    console.error('PATCH /api/orders/:id/status error:', err);
    res.status(500).json({ error: 'Gagal mengubah status order.' });
  }
});

app.delete('/api/orders/:id', ensureDbReady, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID order tidak valid.' });
    }

    const [result] = await pool.query('DELETE FROM orders WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order tidak ditemukan.' });
    }

    res.json({ deleted: true, id });
  } catch (err) {
    console.error('DELETE /api/orders/:id error:', err);
    res.status(500).json({ error: 'Gagal menghapus order.' });
  }
});

// ========================
// Template Laporan Routes
// ========================
app.get('/api/templates', ensureDbReady, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, title, category, original_name, mime_type, file_size, download_count, created_at FROM templates ORDER BY id DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/templates error:', err);
    res.status(500).json({ error: 'Gagal mengambil daftar template.' });
  }
});

app.post('/api/templates', ensureDbReady, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'File template wajib dipilih.' });
    }

    const rawTitle = String(req.body?.title || '').trim();
    const fallbackTitle = path.basename(req.file.originalname, path.extname(req.file.originalname));
    const title = rawTitle || fallbackTitle || 'Template Laporan';
    const category = String(req.body?.category || 'Umum').trim() || 'Umum';

    const [result] = await pool.query(
      'INSERT INTO templates (title, category, original_name, stored_name, mime_type, file_size) VALUES (?, ?, ?, ?, ?, ?)',
      [
        title.slice(0, 150),
        category.slice(0, 60),
        req.file.originalname.slice(0, 255),
        req.file.filename,
        req.file.mimetype || 'application/octet-stream',
        req.file.size,
      ]
    );

    const [rows] = await pool.query(
      'SELECT id, title, category, original_name, mime_type, file_size, download_count, created_at FROM templates WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /api/templates error:', err);
    res.status(500).json({ error: 'Gagal mengunggah template.' });
  }
});

app.get('/api/templates/:id/download', ensureDbReady, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID template tidak valid.' });
    }

    const [rows] = await pool.query(
      'SELECT id, original_name, stored_name FROM templates WHERE id = ?',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Template tidak ditemukan.' });
    }

    const tpl = rows[0];
    const filePath = path.join(TEMPLATES_DIR, tpl.stored_name);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File fisik template tidak ditemukan di server.' });
    }

    await pool.query('UPDATE templates SET download_count = download_count + 1 WHERE id = ?', [id]);
    res.download(filePath, tpl.original_name);
  } catch (err) {
    console.error('GET /api/templates/:id/download error:', err);
    res.status(500).json({ error: 'Gagal mengunduh template.' });
  }
});

app.delete('/api/templates/:id', ensureDbReady, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID template tidak valid.' });
    }

    const [rows] = await pool.query('SELECT id, stored_name FROM templates WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Template tidak ditemukan.' });
    }

    const filePath = path.join(TEMPLATES_DIR, rows[0].stored_name);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await pool.query('DELETE FROM templates WHERE id = ?', [id]);
    res.json({ deleted: true, id });
  } catch (err) {
    console.error('DELETE /api/templates/:id error:', err);
    res.status(500).json({ error: 'Gagal menghapus template.' });
  }
});

app.listen(PORT, async () => {
  console.log(`JokiNote API running on http://localhost:${PORT}`);
  try {
    await initDatabase();
    console.log('MySQL database initialized and ready.');
  } catch (err) {
    console.warn('MySQL not reachable at startup:', err.message);
    console.warn('Start MySQL (XAMPP/Laragon) and the API will auto-initialize on the next request.');
  }
});
