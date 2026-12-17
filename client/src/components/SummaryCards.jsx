import { formatRupiah } from '../utils/format';

export default function SummaryCards({ activeYear, totalCount, totalAmount, paidCount, paidAmount, unpaidCount, unpaidAmount }) {
  return (
    <section aria-label="Ringkasan Omzet" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
      {/* Card 1: Total Nilai Order */}
      <article className="h-full bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-label text-label-sm text-light-on-surface-variant">Total Nilai Order</h2>
          <span className="w-9 h-9 rounded-full bg-light-primary-tint text-light-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              account_balance_wallet
            </span>
          </span>
        </header>
        <div>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {formatRupiah(totalAmount)}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            Dari {totalCount} order tahun {activeYear}
          </p>
        </div>
      </article>

      {/* Card 2: Sudah Lunas */}
      <article className="h-full bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-label text-label-sm text-light-on-surface-variant">Sudah Lunas</h2>
          <span className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              check_circle
            </span>
          </span>
        </header>
        <div>
          <p className="font-headline text-headline-lg text-light-secondary tabular-nums">
            {formatRupiah(paidAmount)}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            {paidCount} order sudah dibayar
          </p>
        </div>
      </article>

      {/* Card 3: Belum Lunas */}
      <article className="h-full bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-label text-label-sm text-light-on-surface-variant">Belum Lunas</h2>
          <span className="w-9 h-9 rounded-full bg-light-warning-container text-light-on-warning-container flex items-center justify-center">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              schedule
            </span>
          </span>
        </header>
        <div>
          <p className="font-headline text-headline-lg text-light-warning tabular-nums">
            {formatRupiah(unpaidAmount)}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
            {unpaidCount} order menunggu pembayaran
          </p>
        </div>
      </article>
    </section>
  );
}
