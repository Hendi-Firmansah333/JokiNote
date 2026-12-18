import { useEffect, useRef, useState } from 'react';

export default function Header({ activeYear, yearOptions, onChangeYear, isHidden = false, user, onLogout }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setIsDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSelectYear = (year) => {
    onChangeYear(year);
    setIsDropdownOpen(false);
  };

  return (
    <header
      inert={isHidden || undefined}
      className={`fixed top-0 inset-x-0 z-30 px-3 sm:px-gutter-lg pt-2.5 sm:pt-3 pointer-events-none transition-all duration-200 ${
        isHidden ? 'opacity-0 -translate-y-4' : 'opacity-100 translate-y-0'
      }`}
    >
      <nav
        aria-label="Navigasi utama"
        className={`relative max-w-7xl mx-auto rounded-2xl border transition-[background-color,box-shadow,border-color] duration-200 px-3.5 sm:px-gutter-lg py-2.5 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-gutter-md backdrop-blur-md ${
          isHidden ? 'pointer-events-none' : 'pointer-events-auto'
        } ${
          isScrolled
            ? 'bg-white/88 border-white/90 shadow-[0_10px_30px_rgba(15,23,42,0.09),inset_0_1px_0_rgba(255,255,255,0.95)]'
            : 'bg-white/75 border-white/80 shadow-[0_6px_22px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.85)]'
        }`}
      >
        {/* Top Row on Mobile / Left on Desktop: Brand + Mobile Logout */}
        <div className="flex items-center justify-between gap-2">
          <div className="group flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-light-primary to-blue-600 text-light-on-primary flex items-center justify-center shadow-[0_6px_16px_rgba(29,78,216,0.28)] shrink-0 transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-rotate-3">
              <span className="material-symbols-outlined text-title-md sm:text-headline-md" aria-hidden="true">
                edit_note
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-headline text-title-md sm:text-headline-md text-light-on-surface tracking-tight truncate">
                  JokiNote
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-light-primary-tint/90 border border-light-primary/15 px-2 py-0.5 font-label text-[10px] sm:text-[11px] font-semibold text-light-primary shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-light-secondary animate-pulse" aria-hidden="true" />
                  Tracker
                </span>
              </div>
              <p className="hidden sm:block font-body text-body-sm text-light-on-surface-variant truncate">
                Pencatatan Laporan &amp; Pembayaran Jasa Joki
              </p>
            </div>
          </div>

          {/* Mobile Logout Button (kept on Row 1 to save vertical space) */}
          {user && (
            <button
              type="button"
              onClick={onLogout}
              title="Keluar dari akun"
              aria-label="Keluar dari akun"
              className="sm:hidden inline-flex items-center gap-1 rounded-full bg-light-error-container/85 text-light-on-error-container px-2.5 py-1.5 font-label text-[12px] font-semibold active:scale-95 transition-all shrink-0"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                logout
              </span>
              <span>Keluar</span>
            </button>
          )}
        </div>

        {/* Bottom Row on Mobile / Right on Desktop: Year Switcher + Desktop User Profile */}
        <div className="flex items-center justify-between sm:justify-end gap-2.5">
          <div className="relative flex items-center w-full sm:w-auto justify-center" ref={dropdownRef}>
            <div className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-start gap-1 rounded-full bg-light-surface-container-lowest/80 border border-white/85 p-1 shadow-[0_4px_14px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <button
                type="button"
                onClick={() => onChangeYear(activeYear - 1)}
                aria-label="Tahun sebelumnya"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-primary-tint hover:text-light-primary active:scale-90 transition-all duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_left
                </span>
              </button>

              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isDropdownOpen}
                aria-label="Pilih periode tahun"
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full hover:bg-light-primary-tint/70 active:scale-95 transition-all duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
              >
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                  calendar_today
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">Periode</span>
                <span className="font-headline text-title-md text-light-on-surface tabular-nums">{activeYear}</span>
                <span
                  className={`material-symbols-outlined text-title-md text-light-on-surface-variant transition-transform duration-200 ${
                    isDropdownOpen ? 'rotate-180 text-light-primary' : ''
                  }`}
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>

              <button
                type="button"
                onClick={() => onChangeYear(activeYear + 1)}
                aria-label="Tahun berikutnya"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-primary-tint hover:text-light-primary active:scale-90 transition-all duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>

            {/* Animated Glass Dropdown Menu */}
            {isDropdownOpen && (
              <ul
                role="listbox"
                aria-label="Daftar periode tahun"
                className="absolute left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-0 top-full mt-2 w-40 rounded-xl bg-white/95 backdrop-blur-xl border border-white/85 p-1.5 shadow-[0_14px_34px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] animate-card-enter z-40"
              >
                {yearOptions.map((y) => {
                  const isSelected = y === activeYear;
                  return (
                    <li key={y}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelectYear(y)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-headline text-body-md tabular-nums transition-all duration-state-change ${
                          isSelected
                            ? 'bg-light-primary text-light-on-primary shadow-sm'
                            : 'text-light-on-surface hover:bg-light-primary-tint hover:text-light-primary'
                        }`}
                      >
                        <span>{y}</span>
                        {isSelected && (
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            check
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {user && (
            <div className="hidden sm:inline-flex items-center gap-2 rounded-full bg-light-surface-container-lowest/80 border border-white/85 pl-3 pr-1 py-1 shadow-[0_4px_14px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] shrink-0">
              <span className="hidden md:inline font-label text-label-sm text-light-on-surface max-w-[120px] truncate">
                {user.name}
              </span>
              <button
                type="button"
                onClick={onLogout}
                title="Keluar dari akun"
                aria-label="Keluar dari akun"
                className="inline-flex items-center gap-1 rounded-full bg-light-error-container/80 text-light-on-error-container px-2.5 py-1 font-label text-[12px] font-semibold hover:bg-light-error-container active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  logout
                </span>
                <span>Keluar</span>
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
