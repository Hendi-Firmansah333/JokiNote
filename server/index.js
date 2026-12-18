import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { initDatabase, pool } from './db.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'jokinote-dev-secret-2026';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEMPLATES_DIR = path.join(__dirname, 'uploads', 'templates');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 },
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

function signAuthToken(user) {
  return jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, {
    expiresIn: '7d',
  });
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const queryToken = typeof req.query?.token === 'string' ? req.query.token.trim() : '';
  const token = bearerToken || queryToken;

  if (!token) {
    return res.status(401).json({ error: 'Sesi tidak ditemukan. Silakan login terlebih dahulu.' });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ error: 'Sesi berakhir atau token tidak valid. Silakan login kembali.' });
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

// ========================
// Auth Routes
// ========================
app.post('/api/auth/register', ensureDbReady, async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Nama lengkap minimal 2 karakter.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Format email tidak valid.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Kata sandi minimal 6 karakter.' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Email sudah terdaftar. Silakan masuk.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name.slice(0, 100), email.slice(0, 150), passwordHash]
    );

    const user = { id: result.insertId, name: name.slice(0, 100), email: email.slice(0, 150) };
    res.status(201).json({
      registered: true,
      user,
      message: 'Registrasi berhasil! Silakan login menggunakan akun Anda.',
    });
  } catch (err) {
    console.error('POST /api/auth/register error:', err);
    res.status(500).json({ error: 'Gagal mendaftarkan akun.' });
  }
});

app.post('/api/auth/login', ensureDbReady, async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email dan kata sandi wajib diisi.' });
    }

    const [rows] = await pool.query(
      'SELECT id, name, email, password_hash FROM users WHERE email = ?',
      [email]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Email atau kata sandi salah.' });
    }

    const found = rows[0];
    const isMatch = await bcrypt.compare(password, found.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Email atau kata sandi salah.' });
    }

    const user = { id: found.id, name: found.name, email: found.email };
    const token = signAuthToken(user);
    res.json({ token, user });
  } catch (err) {
    console.error('POST /api/auth/login error:', err);
    res.status(500).json({ error: 'Gagal melakukan login.' });
  }
});

app.get('/api/auth/me', ensureDbReady, requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, email FROM users WHERE id = ?', [req.user.id]);
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Akun tidak ditemukan.' });
    }
    res.json({ user: rows[0] });
  } catch (err) {
    console.error('GET /api/auth/me error:', err);
    res.status(500).json({ error: 'Gagal memverifikasi sesi.' });
  }
});

app.get('/api/orders', ensureDbReady, requireAuth, async (req, res) => {
  try {
    const { tahun } = req.query;
    let sql =
      'SELECT id, tahun, bulan, nama, sekolah, jurusan, harga, status, created_at, updated_at FROM orders WHERE user_id = ?';
    const params = [req.user.id];

    if (tahun !== undefined && tahun !== '') {
      const parsedYear = Number(tahun);
      if (!Number.isInteger(parsedYear) || parsedYear < 2000 || parsedYear > 2100) {
        return res.status(400).json({ error: 'Parameter tahun tidak valid.' });
      }
      sql += ' AND tahun = ?';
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

app.post('/api/orders', ensureDbReady, requireAuth, async (req, res) => {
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
      'INSERT INTO orders (user_id, tahun, bulan, nama, sekolah, jurusan, harga, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, parsedTahun, parsedBulan, cleanNama, cleanSekolah, cleanJurusan, parsedHarga, cleanStatus]
    );

    const [createdRows] = await pool.query(
      'SELECT id, tahun, bulan, nama, sekolah, jurusan, harga, status, created_at, updated_at FROM orders WHERE id = ? AND user_id = ?',
      [result.insertId, req.user.id]
    );

    res.status(201).json(createdRows[0]);
  } catch (err) {
    console.error('POST /api/orders error:', err);
    res.status(500).json({ error: 'Gagal menyimpan order ke database.' });
  }
});

app.put('/api/orders/:id', ensureDbReady, requireAuth, async (req, res) => {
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
      'UPDATE orders SET tahun = ?, bulan = ?, nama = ?, sekolah = ?, jurusan = ?, harga = ?, status = ? WHERE id = ? AND user_id = ?',
      [parsedTahun, parsedBulan, cleanNama, cleanSekolah, cleanJurusan, parsedHarga, cleanStatus, id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order tidak ditemukan.' });
    }

    const [updatedRows] = await pool.query(
      'SELECT id, tahun, bulan, nama, sekolah, jurusan, harga, status, created_at, updated_at FROM orders WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    res.json(updatedRows[0]);
  } catch (err) {
    console.error('PUT /api/orders/:id error:', err);
    res.status(500).json({ error: 'Gagal memperbarui data order.' });
  }
});

app.patch('/api/orders/:id/status', ensureDbReady, requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID order tidak valid.' });
    }

    const [existing] = await pool.query('SELECT id, status FROM orders WHERE id = ? AND user_id = ?', [
      id,
      req.user.id,
    ]);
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

    await pool.query('UPDATE orders SET status = ? WHERE id = ? AND user_id = ?', [nextStatus, id, req.user.id]);

    const [updatedRows] = await pool.query(
      'SELECT id, tahun, bulan, nama, sekolah, jurusan, harga, status, created_at, updated_at FROM orders WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    res.json(updatedRows[0]);
  } catch (err) {
    console.error('PATCH /api/orders/:id/status error:', err);
    res.status(500).json({ error: 'Gagal mengubah status order.' });
  }
});

app.delete('/api/orders/:id', ensureDbReady, requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID order tidak valid.' });
    }

    const [result] = await pool.query('DELETE FROM orders WHERE id = ? AND user_id = ?', [id, req.user.id]);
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
app.get('/api/templates', ensureDbReady, requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, title, category, original_name, mime_type, file_size, download_count, created_at FROM templates WHERE user_id = ? ORDER BY id DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/templates error:', err);
    res.status(500).json({ error: 'Gagal mengambil daftar template.' });
  }
});

app.post('/api/templates', ensureDbReady, requireAuth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'File template wajib dipilih.' });
    }

    const rawTitle = String(req.body?.title || '').trim();
    const fallbackTitle = path.basename(req.file.originalname, path.extname(req.file.originalname));
    const title = rawTitle || fallbackTitle || 'Template Laporan';
    const category = String(req.body?.category || 'Umum').trim() || 'Umum';

    const [result] = await pool.query(
      'INSERT INTO templates (user_id, title, category, original_name, stored_name, mime_type, file_size, file_data) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        req.user.id,
        title.slice(0, 150),
        category.slice(0, 60),
        req.file.originalname.slice(0, 255),
        '',
        req.file.mimetype || 'application/octet-stream',
        req.file.size,
        req.file.buffer,
      ]
    );

    const [rows] = await pool.query(
      'SELECT id, title, category, original_name, mime_type, file_size, download_count, created_at FROM templates WHERE id = ? AND user_id = ?',
      [result.insertId, req.user.id]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /api/templates error:', err);
    res.status(500).json({ error: 'Gagal mengunggah template.' });
  }
});

app.get('/api/templates/:id/download', ensureDbReady, requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID template tidak valid.' });
    }

    const [rows] = await pool.query(
      'SELECT id, original_name, stored_name, mime_type, file_data FROM templates WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Template tidak ditemukan.' });
    }

    const tpl = rows[0];
    await pool.query('UPDATE templates SET download_count = download_count + 1 WHERE id = ? AND user_id = ?', [
      id,
      req.user.id,
    ]);

    if (tpl.file_data) {
      res.setHeader('Content-Type', tpl.mime_type || 'application/octet-stream');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${encodeURIComponent(tpl.original_name)}"`
      );
      return res.send(tpl.file_data);
    }

    const filePath = tpl.stored_name ? path.join(TEMPLATES_DIR, tpl.stored_name) : '';
    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File fisik template tidak ditemukan di server.' });
    }

    return res.download(filePath, tpl.original_name);
  } catch (err) {
    console.error('GET /api/templates/:id/download error:', err);
    res.status(500).json({ error: 'Gagal mengunduh template.' });
  }
});

app.delete('/api/templates/:id', ensureDbReady, requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID template tidak valid.' });
    }

    const [rows] = await pool.query('SELECT id, stored_name FROM templates WHERE id = ? AND user_id = ?', [
      id,
      req.user.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Template tidak ditemukan.' });
    }

    const filePath = rows[0].stored_name ? path.join(TEMPLATES_DIR, rows[0].stored_name) : '';
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await pool.query('DELETE FROM templates WHERE id = ? AND user_id = ?', [id, req.user.id]);
    res.json({ deleted: true, id });
  } catch (err) {
    console.error('DELETE /api/templates/:id error:', err);
    res.status(500).json({ error: 'Gagal menghapus template.' });
  }
});

if (!process.env.VERCEL) {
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
}

export default app;
