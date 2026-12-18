import { formatRupiah } from '../utils/format';

export default function SummaryCards({
  activeYear,
  totalCount,
  totalAmount,
  paidCount,
  paidAmount,
  unpaidCount,
  unpaidAmount,
}) {
  const paidPct = totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0;
  const unpaidPct = totalAmount > 0 ? Math.round((unpaidAmount / totalAmount) * 100) : 0;

  const cards = [
    {
      key: 'total',
      title: 'Total Nilai Order',
      amount: totalAmount,
      subtitle: `Dari ${totalCount} order tahun ${activeYear}`,
      badgeText: `${totalCount} Order`,
      icon: 'account_balance_wallet',
      delay: '0ms',
      amountClass: 'text-light-on-surface',
      iconWrapClass: 'bg-light-primary-tint/90 text-light-primary ring-1 ring-light-primary/15',
      badgeClass: 'bg-light-primary-tint/80 text-light-primary',
      glowClass: 'bg-light-primary/15 group-hover:bg-light-primary/25',
      hoverBorderClass: 'hover:border-light-primary/30',
      progress: (
        <div className="h-1.5 w-full rounded-full bg-light-surface-container-high/70 overflow-hidden flex">
          <div
            className="h-full bg-light-secondary transition-all duration-500 ease-out"
            style={{ width: `${paidPct}%` }}
          />
          <div
            className="h-full bg-light-warning transition-all duration-500 ease-out"
            style={{ width: `${unpaidPct}%` }}
          />
        </div>
      ),
    },
    {
      key: 'paid',
      title: 'Sudah Lunas',
      amount: paidAmount,
      subtitle: `${paidCount} order sudah dibayar`,
      badgeText: `${paidPct}%`,
      icon: 'check_circle',
      delay: '70ms',
      amountClass: 'text-light-secondary',
      iconWrapClass: 'bg-light-secondary-container/90 text-light-on-secondary-container ring-1 ring-light-secondary/20',
      badgeClass: 'bg-light-secondary-container/80 text-light-on-secondary-container',
      glowClass: 'bg-light-secondary/15 group-hover:bg-light-secondary/25',
      hoverBorderClass: 'hover:border-light-secondary/35',
      progress: (
        <div className="h-1.5 w-full rounded-full bg-light-surface-container-high/70 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-light-secondary to-emerald-500 transition-all duration-500 ease-out"
            style={{ width: `${paidPct}%` }}
          />
        </div>
      ),
    },
    {
      key: 'unpaid',
      title: 'Belum Lunas',
      amount: unpaidAmount,
      subtitle: `${unpaidCount} order menunggu pembayaran`,
      badgeText: `${unpaidPct}%`,
      icon: 'schedule',
      delay: '140ms',
      amountClass: 'text-light-warning',
      iconWrapClass: 'bg-light-warning-container/90 text-light-on-warning-container ring-1 ring-light-warning/20',
      badgeClass: 'bg-light-warning-container/80 text-light-on-warning-container',
      glowClass: 'bg-light-warning/15 group-hover:bg-light-warning/25',
      hoverBorderClass: 'hover:border-light-warning/35',
      progress: (
        <div className="h-1.5 w-full rounded-full bg-light-surface-container-high/70 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-light-warning to-amber-500 transition-all duration-500 ease-out"
            style={{ width: `${unpaidPct}%` }}
          />
        </div>
      ),
    },
  ];

  return (
    <section aria-label="Ringkasan Omzet" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
      {cards.map((card) => (
        <article
          key={card.key}
          style={{ animationDelay: card.delay }}
          className={`group relative overflow-hidden h-full bg-white/80 border border-white/85 ${card.hoverBorderClass} rounded-xl p-gutter-lg shadow-[0_8px_24px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(15,23,42,0.09),inset_0_1px_0_rgba(255,255,255,0.95)] transition-[transform,box-shadow,border-color] duration-200 ease-out flex flex-col justify-between gap-gutter-md animate-card-enter`}
        >
          {/* Ambient corner glow */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full opacity-60 transition-transform duration-300 group-hover:scale-125 ${card.glowClass}`}
            style={{ filter: 'blur(24px)' }}
          />

          {/* Subtle glass sheen sweep on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/35 to-transparent"
          />

          <header className="relative z-10 flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-2">
              <h2 className="font-label text-label-sm text-light-on-surface-variant">{card.title}</h2>
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 font-label text-[11px] font-semibold tabular-nums ${card.badgeClass}`}
              >
                {card.badgeText}
              </span>
            </div>
            <span
              className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3 ${card.iconWrapClass}`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {card.icon}
              </span>
            </span>
          </header>

          <div className="relative z-10 flex flex-col gap-gutter-sm">
            <div>
              <p className={`font-headline text-headline-lg tabular-nums transition-transform duration-300 origin-left group-hover:scale-[1.01] ${card.amountClass}`}>
                {formatRupiah(card.amount)}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{card.subtitle}</p>
            </div>
            {card.progress}
          </div>
        </article>
      ))}
    </section>
  );
}
