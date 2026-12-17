import { useEffect, useState } from 'react';
import { MONTH_FULL_NAMES, formatRupiah } from '../utils/format';

export function EditOrderModal({ order, isSaving, onClose, onSave }) {
  const [form, setForm] = useState({
    nama: order?.nama || '',
    sekolah: order?.sekolah || '',
    jurusan: order?.jurusan || '',
    harga: String(order?.harga ?? 0),
    bulan: Number(order?.bulan ?? 11),
    status: order?.status || 'Belum Lunas',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const nama = form.nama.trim();
    const sekolah = form.sekolah.trim();
    const jurusan = form.jurusan.trim();
    const harga = parseInt(form.harga, 10);

    if (!nama || !sekolah || !jurusan) {
      setError('Nama, sekolah/kampus, dan jurusan wajib diisi.');
      return;
    }
    if (Number.isNaN(harga) || harga < 0) {
      setError('Harga harus berupa angka valid (>= 0).');
      return;
    }

    const ok = await onSave(order.id, {
      tahun: order.tahun,
      bulan: form.bulan,
      nama,
      sekolah,
      jurusan,
      harga,
      status: form.status,
    });
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-slate-900/35 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-modal-title"
        className="w-full max-w-lg rounded-2xl bg-light-surface-container-lowest/90 backdrop-blur-xl border border-white/85 p-gutter-lg shadow-[0_20px_50px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.95)] animate-card-enter"
      >
        <header className="flex items-center justify-between gap-2 border-b border-light-outline-variant/50 pb-3 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-light-primary-tint text-light-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                edit
              </span>
            </span>
            <div>
              <h3 id="edit-modal-title" className="font-headline text-headline-md text-light-on-surface">
                Edit Laporan Order
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Perbarui data klien dengan validasi aman.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal edit"
            className="w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-light-error-container/90 border border-light-error/30 px-3 py-2 font-body text-body-sm text-light-on-error-container"
            >
              {error}
            </div>
          )}

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">Nama Klien</span>
            <input
              type="text"
              required
              value={form.nama}
              onChange={(e) => setForm((p) => ({ ...p, nama: e.target.value }))}
              className="w-full rounded-xl border border-light-outline-variant bg-white/85 px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">Sekolah / Kampus</span>
            <input
              type="text"
              required
              value={form.sekolah}
              onChange={(e) => setForm((p) => ({ ...p, sekolah: e.target.value }))}
              className="w-full rounded-xl border border-light-outline-variant bg-white/85 px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">Jurusan</span>
              <input
                type="text"
                required
                value={form.jurusan}
                onChange={(e) => setForm((p) => ({ ...p, jurusan: e.target.value }))}
                className="w-full rounded-xl border border-light-outline-variant bg-white/85 px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">Bulan</span>
              <select
                value={form.bulan}
                onChange={(e) => setForm((p) => ({ ...p, bulan: Number(e.target.value) }))}
                className="w-full rounded-xl border border-light-outline-variant bg-white/85 px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                {MONTH_FULL_NAMES.map((label, idx) => (
                  <option key={idx} value={idx}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">Harga Jasa</span>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 font-mono text-mono-md text-light-on-surface-variant pointer-events-none">
                  Rp
                </span>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  required
                  value={form.harga}
                  onChange={(e) => setForm((p) => ({ ...p, harga: e.target.value }))}
                  className="w-full rounded-xl border border-light-outline-variant bg-white/85 pl-10 pr-3.5 py-2 font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">Status</span>
              <select
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full rounded-xl border border-light-outline-variant bg-white/85 px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="Belum Lunas">Belum Lunas</option>
                <option value="Lunas">Lunas</option>
              </select>
            </label>
          </div>

          <footer className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant/40 mt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-full border border-light-outline-variant bg-white/80 px-4 py-2 font-label text-label-sm text-light-on-surface-variant hover:bg-light-surface-container transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-light-primary to-blue-600 px-5 py-2 font-label text-label-sm text-light-on-primary shadow-sm hover:brightness-110 disabled:opacity-60 transition-all"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                save
              </span>
              <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}

export function DeleteConfirmModal({ order, isDeleting, onClose, onConfirm }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-slate-900/35 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        className="w-full max-w-md rounded-2xl bg-light-surface-container-lowest/90 backdrop-blur-xl border border-white/85 p-gutter-lg shadow-[0_20px_50px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.95)] animate-card-enter"
      >
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              warning
            </span>
          </span>
          <div className="flex-1">
            <h3 id="delete-modal-title" className="font-headline text-title-md text-light-on-surface">
              Hapus Laporan Order?
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              Data order atas nama <strong className="text-light-on-surface">{order.nama}</strong> ({order.sekolah} —{' '}
              {formatRupiah(order.harga)}) akan dihapus permanen dari database.
            </p>
          </div>
        </div>

        <footer className="flex items-center justify-end gap-2 mt-5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-full border border-light-outline-variant bg-white/80 px-4 py-2 font-label text-label-sm text-light-on-surface-variant hover:bg-light-surface-container transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onConfirm(order.id)}
            disabled={isDeleting}
            className="inline-flex items-center gap-1.5 rounded-full bg-light-error text-light-on-error px-4 py-2 font-label text-label-sm shadow-sm hover:brightness-110 disabled:opacity-60 transition-all"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              delete
            </span>
            <span>{isDeleting ? 'Menghapus...' : 'Ya, Hapus'}</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
