import { useMemo, useState } from 'react';
import { MONTH_FULL_NAMES, MONTH_NAMES, formatCompactRupiah, formatRupiah } from '../utils/format';

const CHART_TABS = [
  { id: 'bulan', label: 'Per Bulan', icon: 'calendar_month' },
  { id: 'sekolah', label: 'Per Sekolah', icon: 'school' },
  { id: 'jurusan', label: 'Per Jurusan', icon: 'menu_book' },
  { id: 'tahun', label: 'Per Tahun', icon: 'trending_up' },
];

function aggregateByKey(list, getKey) {
  const map = new Map();
  list.forEach((o) => {
    const key = getKey(o) || 'Lainnya';
    if (!map.has(key)) {
      map.set(key, { key, label: key, paid: 0, unpaid: 0, total: 0, count: 0 });
    }
    const item = map.get(key);
    const harga = Number(o.harga) || 0;
    if (o.status === 'Lunas') {
      item.paid += harga;
    } else {
      item.unpaid += harga;
    }
    item.total += harga;
    item.count += 1;
  });
  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}

export default function MonthlyChart({ activeYear, orders, allOrders = [], onSelectYear }) {
  const [activeTab, setActiveTab] = useState('bulan');
  const [hoveredKey, setHoveredKey] = useState(null);

  const monthlyBuckets = useMemo(() => {
    const buckets = MONTH_NAMES.map((label, idx) => ({
      key: String(idx),
      label,
      fullLabel: `${MONTH_FULL_NAMES[idx]} ${activeYear}`,
      paid: 0,
      unpaid: 0,
      total: 0,
      count: 0,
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
        buckets[idx].count += 1;
      }
    });
    return buckets;
  }, [orders, activeYear]);

  const schoolBuckets = useMemo(
    () => aggregateByKey(orders, (o) => String(o.sekolah || '').trim()),
    [orders]
  );

  const majorBuckets = useMemo(
    () => aggregateByKey(orders, (o) => String(o.jurusan || '').trim()),
    [orders]
  );

  const yearBuckets = useMemo(() => {
    const source = allOrders.length > 0 ? allOrders : orders;
    return aggregateByKey(source, (o) => String(o.tahun))
      .sort((a, b) => Number(a.key) - Number(b.key))
      .map((b) => ({ ...b, fullLabel: `Tahun ${b.label}` }));
  }, [allOrders, orders]);

  const currentData =
    activeTab === 'bulan'
      ? monthlyBuckets
      : activeTab === 'sekolah'
        ? schoolBuckets
        : activeTab === 'jurusan'
          ? majorBuckets
          : yearBuckets;

  const activeItem = useMemo(() => {
    if (!hoveredKey) return null;
    return currentData.find((d) => d.key === hoveredKey) || null;
  }, [currentData, hoveredKey]);

  const maxTotal = useMemo(() => Math.max(...currentData.map((d) => d.total), 100000), [currentData]);

  const titleText =
    activeTab === 'bulan'
      ? `Grafik Omzet Bulanan (${activeYear})`
      : activeTab === 'sekolah'
        ? `Omzet per Sekolah (${activeYear})`
        : activeTab === 'jurusan'
          ? `Omzet per Jurusan (${activeYear})`
          : 'Perbandingan Omzet per Tahun';

  const subtitleText =
    activeTab === 'tahun'
      ? 'Klik batang tahun untuk berpindah periode secara langsung.'
      : 'Arahkan kursor ke grafik untuk melihat detail Lunas dan Belum Lunas.';

  return (
    <section aria-label="Grafik Analitik Omzet">
      <article className="relative overflow-hidden bg-light-surface-container-lowest/65 backdrop-blur-xl border border-white/75 rounded-xl p-gutter-lg shadow-[0_8px_30px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.85)] flex flex-col gap-gutter-md">
        {/* Ambient Glass Accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-16 w-56 h-56 rounded-full bg-light-primary/10 blur-3xl"
        />

        {/* Header + Tabs */}
        <header className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">{titleText}</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">{subtitleText}</p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md">
            {/* Segmented Glass Tabs */}
            <div
              role="tablist"
              aria-label="Mode tampilan grafik"
              className="inline-flex flex-wrap items-center gap-1 rounded-full bg-light-surface-container-low/80 backdrop-blur-md border border-white/80 p-1 shadow-inner"
            >
              {CHART_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setHoveredKey(null);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-label text-label-sm transition-all duration-state-change ${
                      isActive
                        ? 'bg-light-primary text-light-on-primary shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-lowest/70'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-gutter-md">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-light-secondary" aria-hidden="true" />
                <span>Lunas</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-light-warning" aria-hidden="true" />
                <span>Belum Lunas</span>
              </span>
            </div>
          </div>
        </header>

        {/* Interactive Glass Hover Detail Strip */}
        <div className="relative z-10 min-h-[42px] rounded-xl bg-light-surface-container-low/70 backdrop-blur-md border border-white/80 px-gutter-md py-2 flex flex-wrap items-center justify-between gap-gutter-sm transition-all duration-200">
          {activeItem ? (
            <>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-light-primary" aria-hidden="true" />
                <span className="font-headline text-label-lg text-light-on-surface">
                  {activeItem.fullLabel || activeItem.label}
                </span>
                <span className="rounded-full bg-light-primary-tint text-light-primary px-2 py-0.5 font-label text-[11px] font-semibold tabular-nums">
                  {activeItem.count} order
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-md font-mono text-body-sm tabular-nums">
                <span className="text-light-secondary font-medium">Lunas: {formatRupiah(activeItem.paid)}</span>
                <span className="text-light-warning font-medium">Belum: {formatRupiah(activeItem.unpaid)}</span>
                <span className="text-light-on-surface font-semibold">Total: {formatRupiah(activeItem.total)}</span>
              </div>
            </>
          ) : (
            <p className="font-body text-body-sm text-light-on-surface-variant flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">
                touch_app
              </span>
              <span>Arahkan kursor ke salah satu batang grafik untuk melihat rincian omzet.</span>
            </p>
          )}
        </div>

        {/* Chart Body */}
        {(activeTab === 'bulan' || activeTab === 'tahun') && (
          <div
            key={activeTab}
            className={`relative z-10 grid gap-gutter-sm items-end pt-gutter-sm animate-card-enter ${
              activeTab === 'bulan' ? 'grid-cols-6 sm:grid-cols-12' : 'grid-cols-2 sm:grid-cols-4 md:grid-cols-6'
            }`}
          >
            {currentData.map((b) => {
              const paidPct = Math.round((b.paid / maxTotal) * 100);
              const unpaidPct = Math.round((b.unpaid / maxTotal) * 100);
              const isHovered = hoveredKey === b.key;
              const isCurrentYear = activeTab === 'tahun' && Number(b.key) === activeYear;

              return (
                <button
                  key={b.key}
                  type="button"
                  onMouseEnter={() => setHoveredKey(b.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onFocus={() => setHoveredKey(b.key)}
                  onBlur={() => setHoveredKey(null)}
                  onClick={() => {
                    if (activeTab === 'tahun' && onSelectYear) {
                      onSelectYear(Number(b.key));
                    }
                  }}
                  className={`group flex flex-col items-center gap-1.5 text-center rounded-xl p-1 transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary ${
                    activeTab === 'tahun' ? 'cursor-pointer' : 'cursor-default'
                  } ${isHovered ? 'bg-light-primary-tint/50 -translate-y-0.5' : ''}`}
                >
                  <span
                    className={`font-label text-label-sm tabular-nums transition-colors duration-200 ${
                      isHovered ? 'text-light-primary font-semibold' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {b.total > 0 ? formatCompactRupiah(b.total) : '—'}
                  </span>
                  <div
                    className={`w-full h-32 rounded-lg backdrop-blur-sm border p-1.5 flex flex-col justify-end gap-0.5 transition-all duration-300 ${
                      isCurrentYear || isHovered
                        ? 'bg-light-surface-container-lowest/90 border-light-primary/40 shadow-sm'
                        : 'bg-light-surface-container-low/70 border-white/80'
                    }`}
                  >
                    {unpaidPct > 0 && (
                      <div
                        className="w-full rounded-sm bg-gradient-to-t from-light-warning to-amber-500 transition-all duration-500 ease-out group-hover:brightness-110"
                        style={{ height: `${Math.max(unpaidPct, 8)}%` }}
                      />
                    )}
                    {paidPct > 0 && (
                      <div
                        className="w-full rounded-sm bg-gradient-to-t from-light-secondary to-emerald-500 transition-all duration-500 ease-out group-hover:brightness-110"
                        style={{ height: `${Math.max(paidPct, 8)}%` }}
                      />
                    )}
                  </div>
                  <span
                    className={`font-label text-label-sm transition-colors duration-200 ${
                      isCurrentYear
                        ? 'text-light-primary font-semibold'
                        : isHovered
                          ? 'text-light-on-surface font-semibold'
                          : 'text-light-on-surface'
                    }`}
                  >
                    {b.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {(activeTab === 'sekolah' || activeTab === 'jurusan') && (
          <div key={activeTab} className="relative z-10 flex flex-col gap-2.5 animate-card-enter">
            {currentData.length === 0 ? (
              <p className="py-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant">
                Belum ada data pada periode {activeYear}.
              </p>
            ) : (
              currentData.map((item, idx) => {
                const paidWidth = Math.round((item.paid / maxTotal) * 100);
                const unpaidWidth = Math.round((item.unpaid / maxTotal) * 100);
                const isHovered = hoveredKey === item.key;

                return (
                  <div
                    key={item.key}
                    onMouseEnter={() => setHoveredKey(item.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    className={`rounded-xl border px-3.5 py-2.5 transition-all duration-200 ${
                      isHovered
                        ? 'bg-light-surface-container-lowest/90 border-light-primary/35 shadow-sm -translate-y-0.5'
                        : 'bg-light-surface-container-low/65 border-white/80'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-light-primary-tint text-light-primary font-label text-[11px] font-semibold tabular-nums">
                          {idx + 1}
                        </span>
                        <span className="font-label text-label-lg text-light-on-surface truncate">{item.label}</span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          ({item.count} order)
                        </span>
                      </div>
                      <span className="font-mono text-mono-md text-light-on-surface font-semibold tabular-nums">
                        {formatRupiah(item.total)}
                      </span>
                    </div>

                    <div className="h-2.5 w-full rounded-full bg-light-surface-container-high/70 overflow-hidden flex gap-0.5 p-0.5">
                      {paidWidth > 0 && (
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-light-secondary to-emerald-500 transition-all duration-500 ease-out"
                          style={{ width: `${Math.max(paidWidth, 4)}%` }}
                        />
                      )}
                      {unpaidWidth > 0 && (
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-light-warning to-amber-500 transition-all duration-500 ease-out"
                          style={{ width: `${Math.max(unpaidWidth, 4)}%` }}
                        />
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </article>
    </section>
  );
}
