import { useState } from 'react';
import { MONTH_FULL_NAMES } from '../utils/format';
import GlassSelect from './GlassSelect';

const CUSTOM_OPTION = '__CUSTOM__';

const SCHOOL_LIST = [
  'SMKN 1 NEGERI KATON',
  'SMKN 3 BUNGO',
  'SMKN 9 BUNGO',
  'SMK LABORATORIUM GLONBAL',
  'SMK NU PACE',
  'SMKN 1 GADINGREJO',
  'SMKN 2 TANGGERANG',
  'SMKN 9 SAMARINDA',
  'SMKS MUHAMMADIYAH PRINGSEWU',
  'SMK MUHAMMADIYAH SAMPANG',
  'SMKS YPKP TIK SANTANI',
  'UNIVERSITAS UMMI BOGOR',
  'SMKN 1 MENTANGAI',
  'SMKN 8 KOTA SERANG',
  'SMK IBNU SINA',
  'SMKN 1 BRAJA SELEBAH',
  'SMKN 1 MARTAPURA',
  'SMKN UNGGUL TERPADU LAMTENG',
  'SMKN 2 TARAKAN',
  'SMKPPN PARINGIN',
];

const SCHOOL_OPTIONS = [
  ...SCHOOL_LIST.map((name) => ({ value: name, label: name })),
  { value: CUSTOM_OPTION, label: '+ Lainnya (Input Sekolah / Univ sendiri)', isCustom: true },
];

const MAJOR_OPTIONS = [
  { value: 'TKJ', label: 'TKJ' },
  { value: 'TKR', label: 'TKR' },
  { value: 'ATU', label: 'ATU' },
  { value: 'TSM', label: 'TSM' },
  { value: CUSTOM_OPTION, label: '+ Lainnya (Input Jurusan sendiri)', isCustom: true },
];

const PRICE_OPTIONS = [
  { value: '100000', label: 'Rp 100.000' },
  { value: '150000', label: 'Rp 150.000' },
  { value: CUSTOM_OPTION, label: '+ Lainnya (Input Harga custom)', isCustom: true },
];

const MONTH_OPTIONS = MONTH_FULL_NAMES.map((label, idx) => ({
  value: idx,
  label,
}));

const INITIAL_FORM = {
  nama: '',
  sekolahSelect: '',
  sekolahCustom: '',
  jurusanSelect: '',
  jurusanCustom: '',
  hargaSelect: '100000',
  hargaCustom: '',
  bulan: 11,
  status: 'Belum Lunas',
};

export default function OrderForm({ activeYear, onSubmitOrder, isSubmitting }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');

  const resolvedSekolah =
    form.sekolahSelect === CUSTOM_OPTION ? form.sekolahCustom.trim() : form.sekolahSelect.trim();
  const resolvedJurusan =
    form.jurusanSelect === CUSTOM_OPTION ? form.jurusanCustom.trim() : form.jurusanSelect.trim();
  const resolvedHarga =
    form.hargaSelect === CUSTOM_OPTION
      ? parseInt(form.hargaCustom, 10) || 0
      : parseInt(form.hargaSelect, 10) || 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const nama = form.nama.trim();
    if (!nama) {
      setFormError('Nama klien wajib diisi.');
      return;
    }
    if (!resolvedSekolah) {
      setFormError('Pilih atau masukkan nama sekolah / kampus.');
      return;
    }
    if (!resolvedJurusan) {
      setFormError('Pilih atau masukkan jurusan.');
      return;
    }
    if (form.hargaSelect === CUSTOM_OPTION && resolvedHarga <= 0) {
      setFormError('Masukkan nominal harga jasa yang valid.');
      return;
    }

    const ok = await onSubmitOrder({
      tahun: activeYear,
      bulan: form.bulan,
      nama,
      sekolah: resolvedSekolah,
      jurusan: resolvedJurusan,
      harga: resolvedHarga,
      status: form.status,
    });

    if (ok) {
      setForm(INITIAL_FORM);
      setFormError('');
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setFormError('');
  };

  return (
    <section aria-label="Form Input Order Baru" className="relative z-20 lg:col-span-4 lg:sticky lg:top-28">
      <article className="relative bg-light-surface-container-lowest/65 backdrop-blur-xl border border-white/75 rounded-xl p-gutter-lg shadow-[0_8px_30px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.85)] flex flex-col gap-gutter-md">
        {/* Ambient Glass Accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-light-primary/10 blur-2xl"
        />

        <header className="relative z-10 border-b border-light-outline-variant/50 pb-gutter-md flex items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">Catat Order Baru</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              Masukkan data klien dan status pembayarannya.
            </p>
          </div>
          <span className="w-9 h-9 rounded-xl bg-light-primary-tint/90 text-light-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              post_add
            </span>
          </span>
        </header>

        <form onSubmit={handleSubmit} onReset={handleReset} className="relative z-10 flex flex-col gap-gutter-md">
          {formError && (
            <div
              role="alert"
              className="rounded-xl bg-light-error-container/90 border border-light-error/30 px-3 py-2 font-body text-body-sm text-light-on-error-container animate-card-enter"
            >
              {formError}
            </div>
          )}

          {/* Input Nama */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">Nama Klien</span>
            <input
              name="nama"
              type="text"
              required
              value={form.nama}
              onChange={(e) => setForm((prev) => ({ ...prev, nama: e.target.value }))}
              placeholder="Contoh: Nadia Putri"
              className="w-full rounded-xl border border-light-outline-variant/80 bg-light-surface-container-lowest/75 backdrop-blur-md px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:bg-light-surface-container-lowest/95 transition-all duration-state-change"
            />
          </label>

          {/* Dropdown Sekolah / Kampus + Custom Input */}
          <div className="flex flex-col gap-2">
            <GlassSelect
              label="Sekolah / Kampus"
              placeholder="Pilih sekolah atau kampus..."
              searchable
              icon="school"
              value={form.sekolahSelect}
              options={SCHOOL_OPTIONS}
              onChange={(val) =>
                setForm((prev) => ({
                  ...prev,
                  sekolahSelect: val,
                  sekolahCustom: val === CUSTOM_OPTION ? prev.sekolahCustom : '',
                }))
              }
            />
            {form.sekolahSelect === CUSTOM_OPTION && (
              <input
                type="text"
                required
                autoFocus
                value={form.sekolahCustom}
                onChange={(e) => setForm((prev) => ({ ...prev, sekolahCustom: e.target.value }))}
                placeholder="Ketik nama sekolah / universitas..."
                className="w-full rounded-xl border border-light-primary/50 bg-light-surface-container-lowest/90 backdrop-blur-md px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary animate-card-enter"
              />
            )}
          </div>

          {/* Dropdown Jurusan + Custom Input */}
          <div className="flex flex-col gap-2">
            <GlassSelect
              label="Jurusan"
              placeholder="Pilih jurusan..."
              icon="menu_book"
              value={form.jurusanSelect}
              options={MAJOR_OPTIONS}
              onChange={(val) =>
                setForm((prev) => ({
                  ...prev,
                  jurusanSelect: val,
                  jurusanCustom: val === CUSTOM_OPTION ? prev.jurusanCustom : '',
                }))
              }
            />
            {form.jurusanSelect === CUSTOM_OPTION && (
              <input
                type="text"
                required
                autoFocus
                value={form.jurusanCustom}
                onChange={(e) => setForm((prev) => ({ ...prev, jurusanCustom: e.target.value }))}
                placeholder="Ketik nama jurusan..."
                className="w-full rounded-xl border border-light-primary/50 bg-light-surface-container-lowest/90 backdrop-blur-md px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary animate-card-enter"
              />
            )}
          </div>

          {/* Harga Jasa & Bulan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm items-start">
            <div className="flex flex-col gap-2">
              <GlassSelect
                label="Harga Jasa"
                placeholder="Pilih harga..."
                icon="payments"
                value={form.hargaSelect}
                options={PRICE_OPTIONS}
                onChange={(val) =>
                  setForm((prev) => ({
                    ...prev,
                    hargaSelect: val,
                    hargaCustom: val === CUSTOM_OPTION ? prev.hargaCustom : '',
                  }))
                }
              />
              {form.hargaSelect === CUSTOM_OPTION && (
                <div className="relative flex items-center animate-card-enter">
                  <span className="absolute left-3.5 font-mono text-mono-md text-light-on-surface-variant pointer-events-none">
                    Rp
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    required
                    autoFocus
                    inputMode="numeric"
                    value={form.hargaCustom}
                    onChange={(e) => setForm((prev) => ({ ...prev, hargaCustom: e.target.value }))}
                    placeholder="200000"
                    className="w-full rounded-xl border border-light-primary/50 bg-light-surface-container-lowest/90 backdrop-blur-md pl-10 pr-3.5 py-2.5 font-mono text-mono-md text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              )}
            </div>

            <GlassSelect
              label="Bulan"
              icon="calendar_month"
              value={form.bulan}
              options={MONTH_OPTIONS}
              onChange={(val) => setForm((prev) => ({ ...prev, bulan: Number(val) }))}
            />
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
                  onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                  className="peer sr-only"
                />
                <span className="flex items-center justify-center gap-1.5 rounded-full border border-white/80 bg-light-surface-container-lowest/70 backdrop-blur-sm px-3 py-2.5 font-label text-label-sm text-light-on-surface-variant transition-all duration-state-change hover:bg-white peer-checked:border-amber-500/40 peer-checked:bg-gradient-to-r peer-checked:from-amber-500/20 peer-checked:to-orange-500/15 peer-checked:text-amber-800 peer-checked:shadow-[0_4px_14px_rgba(245,158,11,0.18)]">
                  <span className="material-symbols-outlined text-[16px] text-amber-600" aria-hidden="true">
                    schedule
                  </span>
                  <span>Belum Lunas</span>
                </span>
              </label>

              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="Lunas"
                  checked={form.status === 'Lunas'}
                  onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                  className="peer sr-only"
                />
                <span className="flex items-center justify-center gap-1.5 rounded-full border border-white/80 bg-light-surface-container-lowest/70 backdrop-blur-sm px-3 py-2.5 font-label text-label-sm text-light-on-surface-variant transition-all duration-state-change hover:bg-white peer-checked:border-emerald-500/40 peer-checked:bg-gradient-to-r peer-checked:from-emerald-500/20 peer-checked:to-teal-500/15 peer-checked:text-emerald-800 peer-checked:shadow-[0_4px_14px_rgba(16,185,129,0.18)]">
                  <span className="material-symbols-outlined text-[16px] text-emerald-600" aria-hidden="true">
                    check_circle
                  </span>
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
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-light-primary to-blue-600 text-light-on-primary px-5 py-2.5 font-label text-label-lg shadow-[0_6px_18px_rgba(29,78,216,0.28)] transition-all duration-state-change hover:brightness-110 active:scale-[0.98] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add_circle
              </span>
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Laporan'}</span>
            </button>
            <button
              type="reset"
              disabled={isSubmitting}
              aria-label="Reset formulir"
              title="Reset formulir"
              className="group inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest/80 backdrop-blur-sm text-light-on-surface-variant border border-white/85 shadow-sm transition-all duration-state-change hover:bg-white hover:text-light-primary active:scale-95 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary shrink-0"
            >
              <span
                className="material-symbols-outlined text-title-md transition-transform duration-300 group-hover:-rotate-90"
                aria-hidden="true"
              >
                restart_alt
              </span>
            </button>
          </footer>
        </form>
      </article>
    </section>
  );
}
