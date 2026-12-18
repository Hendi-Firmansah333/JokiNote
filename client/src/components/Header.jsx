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
      aria-hidden={isHidden}
      className={`fixed top-0 inset-x-0 z-30 px-gutter-md sm:px-gutter-lg pt-3 pointer-events-none transition-all duration-200 ${
        isHidden ? 'opacity-0 -translate-y-4' : 'opacity-100 translate-y-0'
      }`}
    >
      <nav
        aria-label="Navigasi utama"
        className={`relative max-w-7xl mx-auto rounded-2xl border transition-all duration-300 ease-out px-gutter-md sm:px-gutter-lg py-3 flex flex-wrap items-center justify-between gap-gutter-md ${
          isHidden ? 'pointer-events-none' : 'pointer-events-auto'
        } ${
          isScrolled
            ? 'bg-light-surface-container-lowest/80 backdrop-blur-xl border-white/85 shadow-[0_12px_36px_rgba(15,23,42,0.10),inset_0_1px_0_rgba(255,255,255,0.95)]'
            : 'bg-light-surface-container-lowest/65 backdrop-blur-lg border-white/75 shadow-[0_8px_28px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.85)]'
        }`}
      >
        {/* Brand */}
        <div className="group flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-light-primary to-blue-600 text-light-on-primary flex items-center justify-center shadow-[0_6px_16px_rgba(29,78,216,0.28)] transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-rotate-3">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              edit_note
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-headline text-headline-md text-light-on-surface tracking-tight">JokiNote</h1>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-light-primary-tint/90 border border-light-primary/15 px-2 py-0.5 font-label text-[11px] font-semibold text-light-primary">
                <span className="w-1.5 h-1.5 rounded-full bg-light-secondary animate-pulse" aria-hidden="true" />
                Tracker
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Pencatatan Laporan &amp; Pembayaran Jasa Joki
            </p>
          </div>
        </div>

        {/* Right Controls: Year Switcher + User Profile + Logout */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center" ref={dropdownRef}>
            <div className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-lowest/75 backdrop-blur-md border border-white/80 p-1 shadow-[0_4px_14px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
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
                className="absolute right-0 top-full mt-2 w-40 rounded-xl bg-light-surface-container-lowest/90 backdrop-blur-xl border border-white/85 p-1.5 shadow-[0_14px_34px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] animate-card-enter z-40"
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
            <div className="inline-flex items-center gap-2 rounded-full bg-light-surface-container-lowest/75 backdrop-blur-md border border-white/80 pl-3 pr-1 py-1 shadow-[0_4px_14px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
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
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
