import { useMemo } from 'react';
import { formatRupiah } from '../utils/format';

export default function YearlyArchiveCard({ allOrders, yearOptions, activeYear, onSelectYear }) {
  const yearlyStats = useMemo(() => {
    const map = new Map();
    yearOptions.forEach((y) => {
      map.set(y, { year: y, count: 0, paidCount: 0, total: 0, paid: 0, unpaid: 0 });
    });

    allOrders.forEach((o) => {
      const y = Number(o.tahun);
      if (!y) return;
      if (!map.has(y)) {
        map.set(y, { year: y, count: 0, paidCount: 0, total: 0, paid: 0, unpaid: 0 });
      }
      const item = map.get(y);
      const harga = Number(o.harga) || 0;
      item.count += 1;
      item.total += harga;
      if (o.status === 'Lunas') {
        item.paid += harga;
        item.paidCount += 1;
      } else {
        item.unpaid += harga;
      }
    });

    const sorted = Array.from(map.values()).sort((a, b) => a.year - b.year);
    return sorted.map((item, idx) => {
      const prev = idx > 0 ? sorted[idx - 1] : null;
      let growthPct = null;
      if (prev && prev.total > 0) {
        growthPct = Math.round(((item.total - prev.total) / prev.total) * 100);
      } else if (prev && prev.total === 0 && item.total > 0) {
        growthPct = 100;
      }
      const paidPct = item.total > 0 ? Math.round((item.paid / item.total) * 100) : 0;
      return { ...item, growthPct, paidPct };
    });
  }, [allOrders, yearOptions]);

  return (
    <section aria-label="Arsip Rekap & Progres Tahunan">
      <article className="relative bg-white/80 border border-white/85 rounded-xl p-gutter-lg shadow-[0_8px_24px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-light-secondary to-emerald-600 text-white flex items-center justify-center shadow-[0_6px_16px_rgba(15,118,110,0.22)] shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                inventory_2
              </span>
            </span>
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Arsip Rekap &amp; Progres Tahunan
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                Perbandingan omzet antar tahun. Klik kartu tahun untuk melihat detail arsipnya.
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {yearlyStats.map((item) => {
            const isActive = item.year === activeYear;
            const hasGrowth = item.growthPct !== null;
            const isUp = item.growthPct >= 0;

            return (
              <button
                key={item.year}
                type="button"
                onClick={() => onSelectYear(item.year)}
                className={`group text-left rounded-2xl border p-4 transition-[transform,box-shadow,border-color,background-color] duration-200 flex flex-col justify-between gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary ${
                  isActive
                    ? 'bg-gradient-to-br from-light-primary-tint/90 to-white border-light-primary/45 shadow-[0_10px_26px_rgba(29,78,216,0.12)] -translate-y-0.5'
                    : 'bg-light-surface-container-low/75 border-white/85 hover:bg-white hover:border-light-primary/30 hover:-translate-y-0.5 hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-headline text-title-md tabular-nums ${
                        isActive ? 'text-light-primary' : 'text-light-on-surface'
                      }`}
                    >
                      {item.year}
                    </span>
                    {isActive && (
                      <span className="rounded-full bg-light-primary text-white px-2 py-0.5 font-label text-[10px] font-semibold">
                        Aktif
                      </span>
                    )}
                  </div>

                  {hasGrowth ? (
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-label text-[11px] font-semibold tabular-nums ${
                        isUp
                          ? 'bg-emerald-500/15 text-emerald-700'
                          : 'bg-rose-500/15 text-rose-700'
                      }`}
                      title="Perubahan omzet dibanding tahun sebelumnya"
                    >
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                        {isUp ? 'trending_up' : 'trending_down'}
                      </span>
                      <span>
                        {isUp ? '+' : ''}
                        {item.growthPct}%
                      </span>
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-200/70 text-light-on-surface-variant px-2 py-0.5 font-label text-[11px]">
                      Baseline
                    </span>
                  )}
                </div>

                <div>
                  <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    {formatRupiah(item.total)}
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant mt-0.5">
                    {item.count} order • Lunas {item.paidPct}%
                  </p>
                </div>

                <div className="w-full h-1.5 rounded-full bg-light-surface-container-high/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-light-secondary to-emerald-500 transition-all duration-500"
                    style={{ width: `${item.paidPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </article>
    </section>
  );
}
