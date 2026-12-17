import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase, pool } from './db.js';

dotenv.config();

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
