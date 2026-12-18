import { useState } from 'react';
import { loginUser, registerUser, setStoredToken } from '../api/authApi';

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isRegister = mode === 'register';

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    if (isRegister) {
      if (name.trim().length < 2) {
        setError('Nama lengkap minimal 2 karakter.');
        return;
      }
      if (password.length < 6) {
        setError('Kata sandi minimal 6 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Konfirmasi kata sandi tidak cocok.');
        return;
      }
    }

    setIsSubmitting(true);
    setSuccessMsg('');
    try {
      if (isRegister) {
        const result = await registerUser({ name: name.trim(), email: cleanEmail, password });
        setMode('login');
        setName('');
        setPassword('');
        setConfirmPassword('');
        setEmail(cleanEmail);
        setSuccessMsg(
          result.message || 'Registrasi berhasil! Silakan masuk menggunakan email dan kata sandi Anda.'
        );
      } else {
        const result = await loginUser({ email: cleanEmail, password });
        setStoredToken(result.token);
        onAuthSuccess(result.user, 'login');
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan autentikasi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-white/80 bg-white/70 backdrop-blur-md pl-10 pr-4 py-2.5 font-body text-body-md text-light-on-surface shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] placeholder:text-light-on-surface-variant focus:bg-white/95 focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-all duration-state-change';

  return (
    <div className="relative min-h-screen flex items-center justify-center p-gutter-md sm:p-gutter-lg overflow-hidden">
      {/* Ambient Glass Backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-28 -left-24 w-96 h-96 rounded-full bg-light-primary/15 blur-3xl" />
        <div className="absolute bottom-0 -right-24 w-96 h-96 rounded-full bg-light-secondary/15 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md animate-card-enter">
        <div className="relative overflow-hidden rounded-2xl bg-white/70 backdrop-blur-2xl border border-white/85 p-gutter-lg sm:p-8 shadow-[0_24px_60px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.95)]">
          {/* Subtle Top Corner Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-light-primary/15 blur-3xl"
          />

          {/* Brand */}
          <header className="relative z-10 flex flex-col items-center text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-light-primary to-blue-600 text-white flex items-center justify-center shadow-[0_8px_20px_rgba(29,78,216,0.3)] mb-3">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                edit_note
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-light-on-surface tracking-tight">JokiNote</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              {isRegister
                ? 'Buat akun baru untuk mulai mencatat laporan jasa joki.'
                : 'Masuk untuk mengelola laporan & pembayaran jasa joki.'}
            </p>
          </header>

          {/* Interactive Glass Segmented Switcher */}
          <div
            role="tablist"
            aria-label="Pilih mode autentikasi"
            className="relative z-10 grid grid-cols-2 gap-1 rounded-full bg-light-surface-container-low/80 backdrop-blur-md border border-white/80 p-1 mb-5 shadow-inner"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              onClick={() => switchMode('login')}
              className={`rounded-full py-2 font-label text-label-sm transition-all duration-200 ${
                !isRegister
                  ? 'bg-gradient-to-r from-light-primary to-blue-600 text-white shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              onClick={() => switchMode('register')}
              className={`rounded-full py-2 font-label text-label-sm transition-all duration-200 ${
                isRegister
                  ? 'bg-gradient-to-r from-light-primary to-blue-600 text-white shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Daftar Akun
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="relative z-10 flex flex-col gap-3.5">
            {successMsg && (
              <div
                role="status"
                className="rounded-xl bg-light-secondary-container/90 border border-light-secondary/30 px-3.5 py-2.5 font-body text-body-sm text-light-on-secondary-container flex items-center gap-2 animate-card-enter"
              >
                <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <span>{successMsg}</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-light-error-container/90 border border-light-error/30 px-3.5 py-2.5 font-body text-body-sm text-light-on-error-container flex items-center gap-2 animate-card-enter"
              >
                <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                  error
                </span>
                <span>{error}</span>
              </div>
            )}

            {isRegister && (
              <label className="flex flex-col gap-1.5 animate-card-enter">
                <span className="font-label text-label-sm text-light-on-surface">Nama Lengkap</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3.5 z-10 text-title-md text-light-primary pointer-events-none"
                    aria-hidden="true"
                  >
                    person
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    className={inputClass}
                  />
                </div>
              </label>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Email</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-3.5 z-10 text-title-md text-light-primary pointer-events-none"
                  aria-hidden="true"
                >
                  mail
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className={inputClass}
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface">Kata Sandi</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-3.5 z-10 text-title-md text-light-primary pointer-events-none"
                  aria-hidden="true"
                >
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-2.5 z-10 w-8 h-8 rounded-full text-light-on-surface-variant hover:text-light-primary flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            {isRegister && (
              <label className="flex flex-col gap-1.5 animate-card-enter">
                <span className="font-label text-label-sm text-light-on-surface">Konfirmasi Kata Sandi</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3.5 z-10 text-title-md text-light-primary pointer-events-none"
                    aria-hidden="true"
                  >
                    verified_user
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi"
                    className={inputClass}
                  />
                </div>
              </label>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-light-primary to-blue-600 text-white px-5 py-3 font-label text-label-lg shadow-[0_8px_20px_rgba(29,78,216,0.3)] hover:brightness-110 active:scale-[0.99] disabled:opacity-60 transition-all"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isRegister ? 'person_add' : 'login'}
              </span>
              <span>
                {isSubmitting
                  ? isRegister
                    ? 'Mendaftarkan...'
                    : 'Memproses...'
                  : isRegister
                    ? 'Daftar Sekarang'
                    : 'Masuk ke JokiNote'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
