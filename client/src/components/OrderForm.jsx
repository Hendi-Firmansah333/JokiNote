import { useState } from 'react';
import { MONTH_FULL_NAMES } from '../utils/format';

const INITIAL_FORM = {
  nama: '',
  sekolah: '',
  jurusan: '',
  harga: '',
  bulan: 11,
  status: 'Belum Lunas',
};

export default function OrderForm({ activeYear, onSubmitOrder, isSubmitting }) {
  const [form, setForm] = useState(INITIAL_FORM);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'bulan' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nama = form.nama.trim();
    const sekolah = form.sekolah.trim();
    const jurusan = form.jurusan.trim();
    if (!nama || !sekolah || !jurusan) return;

    const ok = await onSubmitOrder({
      tahun: activeYear,
      bulan: form.bulan,
      nama,
      sekolah,
      jurusan,
      harga: parseInt(form.harga, 10) || 0,
      status: form.status,
    });

    if (ok) {
      setForm(INITIAL_FORM);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
  };

  return (
    <section aria-label="Form Input Order Baru" className="lg:col-span-4 lg:sticky lg:top-24">
      <article className="bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <header className="border-b border-light-outline-variant/60 pb-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">Catat Order Baru</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            Masukkan data klien dan status pembayarannya.
          </p>
        </header>

        <form onSubmit={handleSubmit} onReset={handleReset} className="flex flex-col gap-gutter-md">
          {/* Input Nama */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Nama Klien</span>
            <input
              name="nama"
              type="text"
              required
              value={form.nama}
              onChange={handleChange}
              placeholder="Contoh: Nadia Putri"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest/90 px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
            />
          </label>

          {/* Input Sekolah */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Sekolah / Kampus</span>
            <input
              name="sekolah"
              type="text"
              required
              value={form.sekolah}
              onChange={handleChange}
              placeholder="Contoh: SMAN 3 Bandung"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest/90 px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
            />
          </label>

          {/* Input Jurusan */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Jurusan</span>
            <input
              name="jurusan"
              type="text"
              required
              value={form.jurusan}
              onChange={handleChange}
              placeholder="Contoh: IPA / Teknik Informatika"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest/90 px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
            />
          </label>

          {/* Input Harga & Bulan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Harga Jasa</span>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 font-mono text-mono-md text-light-on-surface-variant pointer-events-none">
                  Rp
                </span>
                <input
                  name="harga"
                  type="number"
                  min="0"
                  step="1000"
                  required
                  inputMode="numeric"
                  value={form.harga}
                  onChange={handleChange}
                  placeholder="150000"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest/90 pl-10 pr-3.5 py-2.5 font-mono text-mono-md text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Bulan</span>
              <select
                name="bulan"
                value={form.bulan}
                onChange={handleChange}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest/90 px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
              >
                {MONTH_FULL_NAMES.map((label, idx) => (
                  <option key={idx} value={idx}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Input Keterangan Bayar */}
          <fieldset className="flex flex-col gap-1.5">
            <legend className="font-label text-label-sm text-light-on-surface mb-1">
              Keterangan Pembayaran
            </legend>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="Belum Lunas"
                  checked={form.status === 'Belum Lunas'}
                  onChange={handleChange}
                  className="peer sr-only"
                />
                <span className="flex items-center justify-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest/80 px-3 py-2 font-label text-label-sm text-light-on-surface-variant transition-colors duration-state-change peer-checked:border-light-warning peer-checked:bg-light-warning-container peer-checked:text-light-on-warning-container">
                  <span className="w-1.5 h-1.5 rounded-full bg-light-warning" aria-hidden="true" />
                  <span>Belum Lunas</span>
                </span>
              </label>

              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="Lunas"
                  checked={form.status === 'Lunas'}
                  onChange={handleChange}
                  className="peer sr-only"
                />
                <span className="flex items-center justify-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest/80 px-3 py-2 font-label text-label-sm text-light-on-surface-variant transition-colors duration-state-change peer-checked:border-light-secondary peer-checked:bg-light-secondary-container peer-checked:text-light-on-secondary-container">
                  <span className="w-1.5 h-1.5 rounded-full bg-light-secondary" aria-hidden="true" />
                  <span>Lunas</span>
                </span>
              </label>
            </div>
          </fieldset>

          {/* Form Actions */}
          <footer className="pt-gutter-sm flex items-center gap-gutter-sm">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-label-lg shadow-sm transition-colors duration-state-change hover:bg-light-primary-container disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add_circle
              </span>
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Laporan'}</span>
            </button>
            <button
              type="reset"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-full bg-light-surface-container-lowest/80 text-light-on-surface-variant border border-light-outline-variant px-4 py-2.5 font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-container disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
            >
              <span>Reset</span>
            </button>
          </footer>
        </form>
      </article>
    </section>
  );
}
