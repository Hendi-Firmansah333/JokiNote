export default function LoadingScreen({ message = 'Memuat sesi JokiNote...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative min-h-screen flex items-center justify-center p-gutter-md overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(circle at 15% 15%, rgba(29, 78, 216, 0.12), transparent 40%), radial-gradient(circle at 85% 85%, rgba(15, 118, 110, 0.12), transparent 42%)',
      }}
    >
      <div className="w-full max-w-xs rounded-2xl bg-white/80 backdrop-blur-xl border border-white/85 p-7 shadow-[0_20px_50px_rgba(15,23,42,0.10),inset_0_1px_0_rgba(255,255,255,0.95)] flex flex-col items-center text-center gap-4 animate-card-enter">
        {/* Animated Glass Logo + Orbit Ring */}
        <div className="relative w-16 h-16 flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-light-primary/15 border-t-light-primary animate-spin"
          />
          <span
            aria-hidden="true"
            className="absolute inset-1.5 rounded-full border-2 border-light-secondary/15 border-b-light-secondary animate-spin"
            style={{ animationDirection: 'reverse', animationDuration: '1.6s' }}
          />
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-light-primary to-blue-600 text-white flex items-center justify-center shadow-[0_6px_16px_rgba(29,78,216,0.28)]">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              edit_note
            </span>
          </div>
        </div>

        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface tracking-tight">JokiNote</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">{message}</p>
        </div>

        {/* Sleek Shimmer Progress Bar */}
        <div className="w-full h-1.5 rounded-full bg-light-surface-container-high/80 overflow-hidden relative">
          <div className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-light-primary via-blue-400 to-light-secondary animate-shimmer" />
        </div>
      </div>
    </div>
  );
}
