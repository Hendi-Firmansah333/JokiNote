import { useEffect, useRef, useState } from 'react';

/**
 * Reusable frosted-glass dropdown with optional search and custom-input option.
 */
export default function GlassSelect({
  label,
  value,
  options,
  placeholder = 'Pilih opsi...',
  searchable = false,
  onChange,
  icon,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const selectedOption = options.find((opt) => String(opt.value) === String(value));
  const filteredOptions = searchable && query.trim()
    ? options.filter((opt) => opt.label.toLowerCase().includes(query.trim().toLowerCase()))
    : options;

  const handleSelect = (optValue) => {
    onChange(optValue);
    setIsOpen(false);
    setQuery('');
  };

  return (
    <div className="relative flex flex-col gap-1.5" ref={containerRef}>
      {label && <span className="font-label text-label-sm text-light-on-surface">{label}</span>}

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left font-body text-body-md transition-all duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary ${
          isOpen
            ? 'bg-light-surface-container-lowest/95 border-light-primary ring-1 ring-light-primary shadow-sm'
            : 'bg-light-surface-container-lowest/75 backdrop-blur-md border-light-outline-variant/80 hover:border-light-primary/50 hover:bg-light-surface-container-lowest/90'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {icon && (
            <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
              {icon}
            </span>
          )}
          <span className={`truncate ${selectedOption ? 'text-light-on-surface' : 'text-light-on-surface-variant'}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <span
          className={`material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-light-primary' : ''
          }`}
          aria-hidden="true"
        >
          expand_more
        </span>
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl bg-light-surface-container-lowest/95 backdrop-blur-xl border border-white/85 p-1.5 shadow-[0_14px_34px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] animate-card-enter z-40">
          {searchable && (
            <div className="relative mb-1.5 px-1 pt-0.5">
              <span
                className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[16px] text-light-on-surface-variant pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari..."
                autoFocus
                className="w-full rounded-lg border border-light-outline-variant/70 bg-light-surface-container-low/80 pl-8 pr-2.5 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>
          )}

          <ul role="listbox" className="max-h-52 overflow-y-auto flex flex-col gap-0.5 pr-0.5">
            {filteredOptions.length === 0 ? (
              <li className="px-3 py-2 font-body text-body-sm text-light-on-surface-variant text-center">
                Tidak ditemukan
              </li>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = String(opt.value) === String(value);
                const isCustom = opt.isCustom;
                return (
                  <li key={String(opt.value)}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(opt.value)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left font-body text-body-sm transition-colors duration-state-change ${
                        isSelected
                          ? 'bg-light-primary text-light-on-primary font-semibold'
                          : isCustom
                            ? 'text-light-primary hover:bg-light-primary-tint font-medium border-t border-light-outline-variant/40 mt-0.5 pt-2'
                            : 'text-light-on-surface hover:bg-light-primary-tint hover:text-light-primary'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {isSelected && (
                        <span className="material-symbols-outlined text-[16px] shrink-0" aria-hidden="true">
                          check
                        </span>
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
