import { useEffect } from 'react';
import { createPortal } from 'react-dom';

const VARIANT_STYLES = {
  success: {
    icon: 'check_circle',
    iconWrap: 'bg-light-secondary-container text-light-on-secondary-container',
    border: 'border-light-secondary/25',
  },
  delete: {
    icon: 'delete_sweep',
    iconWrap: 'bg-light-error-container text-light-on-error-container',
    border: 'border-light-error/25',
  },
  info: {
    icon: 'info',
    iconWrap: 'bg-light-primary-tint text-light-primary',
    border: 'border-light-primary/25',
  },
};

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      onClose();
    }, 3200);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const style = VARIANT_STYLES[toast.variant] || VARIANT_STYLES.success;

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] max-w-sm w-[calc(100vw-2.5rem)] sm:w-auto pointer-events-auto"
    >
      <div
        className={`flex items-center gap-3 rounded-2xl bg-white/80 backdrop-blur-xl border ${style.border} px-4 py-3 shadow-[0_14px_34px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] animate-card-enter`}
      >
        <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${style.iconWrap}`}>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {style.icon}
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-headline text-label-lg text-light-on-surface">{toast.title}</p>
          {toast.message && (
            <p className="font-body text-body-sm text-light-on-surface-variant truncate">{toast.message}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="w-7 h-7 rounded-full text-light-on-surface-variant hover:bg-light-surface-container flex items-center justify-center transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            close
          </span>
        </button>
      </div>
    </div>,
    document.body
  );
}
