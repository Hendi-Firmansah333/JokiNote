import { MONTH_NAMES, formatCompactRupiah, formatRupiah } from '../utils/format';

export default function MonthlyChart({ activeYear, orders }) {
  const buckets = MONTH_NAMES.map((label, idx) => ({
    label,
    bulan: idx,
    paid: 0,
    unpaid: 0,
    total: 0,
  }));

  orders.forEach((o) => {
    const idx = Number(o.bulan);
    if (idx >= 0 && idx < 12) {
      const harga = Number(o.harga) || 0;
      if (o.status === 'Lunas') {
        buckets[idx].paid += harga;
      } else {
        buckets[idx].unpaid += harga;
      }
      buckets[idx].total += harga;
    }
  });

  const maxTotal = Math.max(...buckets.map((b) => b.total), 100000);

  return (
    <section aria-label="Grafik Omzet Bulanan">
      <article className="bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Grafik Omzet Bulanan ({activeYear})
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              Perbandingan pendapatan Lunas dan Belum Lunas sepanjang tahun.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
              <span className="w-2.5 h-2.5 rounded-full bg-light-secondary" aria-hidden="true" />
              <span>Lunas</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
              <span className="w-2.5 h-2.5 rounded-full bg-light-warning" aria-hidden="true" />
              <span>Belum Lunas</span>
            </span>
          </div>
        </header>

        <div className="grid grid-cols-6 sm:grid-cols-12 gap-gutter-sm items-end pt-gutter-sm">
          {buckets.map((b) => {
            const paidPct = Math.round((b.paid / maxTotal) * 100);
            const unpaidPct = Math.round((b.unpaid / maxTotal) * 100);
            const tooltip = `${b.label} ${activeYear}: Lunas ${formatRupiah(b.paid)}, Belum Lunas ${formatRupiah(b.unpaid)}`;

            return (
              <div key={b.bulan} className="flex flex-col items-center gap-1.5" title={tooltip}>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                  {b.total > 0 ? formatCompactRupiah(b.total) : '—'}
                </span>
                <div className="w-full h-28 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/60 p-1 flex flex-col justify-end gap-0.5">
                  {unpaidPct > 0 && (
                    <div
                      className="w-full rounded-sm bg-light-warning transition-opacity duration-surface-enter"
                      style={{ height: `${Math.max(unpaidPct, 8)}%` }}
                    />
                  )}
                  {paidPct > 0 && (
                    <div
                      className="w-full rounded-sm bg-light-secondary transition-opacity duration-surface-enter"
                      style={{ height: `${Math.max(paidPct, 8)}%` }}
                    />
                  )}
                </div>
                <span className="font-label text-label-sm text-light-on-surface">{b.label}</span>
              </div>
            );
          })}
        </div>
      </article>
    </section>
  );
}
