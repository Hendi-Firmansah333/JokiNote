import { useEffect, useState } from 'react';

export default function Header({ activeYear, yearOptions, onChangeYear }) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-30 border-b transition-all duration-surface-enter ${
        isScrolled
          ? 'bg-light-surface-container-lowest/85 backdrop-blur-xl border-light-outline-variant/80 shadow-md'
          : 'bg-light-surface-container-lowest/75 backdrop-blur-md border-light-outline-variant/60'
      }`}
    >
      <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              edit_note
            </span>
          </div>
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface">JokiNote</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Pencatatan Laporan &amp; Pembayaran Jasa Joki
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-lowest/80 backdrop-blur-sm border border-light-outline-variant/70 p-1 shadow-sm">
            <button
              type="button"
              onClick={() => onChangeYear(activeYear - 1)}
              aria-label="Tahun sebelumnya"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-primary-tint hover:text-light-primary transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                chevron_left
              </span>
            </button>
            <label htmlFor="year-select" className="inline-flex items-center gap-1.5 px-2 cursor-pointer">
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                calendar_today
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">Periode</span>
              <select
                id="year-select"
                aria-label="Pilih periode tahun"
                value={activeYear}
                onChange={(e) => onChangeYear(Number(e.target.value))}
                className="border-0 bg-transparent py-0.5 pl-1 pr-6 font-headline text-title-md text-light-on-surface focus:ring-0 cursor-pointer tabular-nums"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => onChangeYear(activeYear + 1)}
              aria-label="Tahun berikutnya"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-primary-tint hover:text-light-primary transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
