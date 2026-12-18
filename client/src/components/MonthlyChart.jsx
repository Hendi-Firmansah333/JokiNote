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

/**
 * Builds a smooth monotonic-style cubic bezier SVG path through points.
 */
function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = ((p0.x + p1.x) / 2).toFixed(2);
    d += ` C ${midX} ${p0.y.toFixed(2)}, ${midX} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

function buildAreaPath(points, baseY) {
  if (points.length === 0) return '';
  const linePath = buildSmoothPath(points);
  const last = points[points.length - 1];
  const first = points[0];
  return `${linePath} L ${last.x.toFixed(2)} ${baseY.toFixed(2)} L ${first.x.toFixed(2)} ${baseY.toFixed(2)} Z`;
}

export default function MonthlyChart({ activeYear, orders, allOrders = [], yearOptions = [], onSelectYear }) {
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
    const map = new Map();
    yearOptions.forEach((y) => {
      map.set(String(y), {
        key: String(y),
        label: String(y),
        fullLabel: `Tahun ${y}`,
        paid: 0,
        unpaid: 0,
        total: 0,
        count: 0,
      });
    });

    source.forEach((o) => {
      const k = String(o.tahun);
      if (!map.has(k)) {
        map.set(k, { key: k, label: k, fullLabel: `Tahun ${k}`, paid: 0, unpaid: 0, total: 0, count: 0 });
      }
      const item = map.get(k);
      const harga = Number(o.harga) || 0;
      if (o.status === 'Lunas') {
        item.paid += harga;
      } else {
        item.unpaid += harga;
      }
      item.total += harga;
      item.count += 1;
    });

    return Array.from(map.values()).sort((a, b) => Number(a.key) - Number(b.key));
  }, [allOrders, orders, yearOptions]);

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

  const maxVal = useMemo(() => {
    const peak = Math.max(...currentData.map((d) => Math.max(d.paid, d.unpaid)), 100000);
    return Math.ceil(peak / 50000) * 50000;
  }, [currentData]);

  // SVG coordinate system
  const SVG_W = 860;
  const SVG_H = 250;
  const PAD_LEFT = 54;
  const PAD_RIGHT = 24;
  const PAD_TOP = 20;
  const PAD_BOTTOM = 38;
  const PLOT_W = SVG_W - PAD_LEFT - PAD_RIGHT;
  const PLOT_H = SVG_H - PAD_TOP - PAD_BOTTOM;
  const BASE_Y = PAD_TOP + PLOT_H;

  const chartPoints = useMemo(() => {
    const n = currentData.length;
    if (n === 0) return [];
    return currentData.map((d, idx) => {
      const x = n === 1 ? PAD_LEFT + PLOT_W / 2 : PAD_LEFT + (idx / (n - 1)) * PLOT_W;
      const paidY = BASE_Y - (d.paid / maxVal) * PLOT_H;
      const unpaidY = BASE_Y - (d.unpaid / maxVal) * PLOT_H;
      return { ...d, x, paidY, unpaidY };
    });
  }, [currentData, maxVal, PLOT_W, PLOT_H, BASE_Y]);

  const paidLinePath = useMemo(
    () => buildSmoothPath(chartPoints.map((p) => ({ x: p.x, y: p.paidY }))),
    [chartPoints]
  );
  const paidAreaPath = useMemo(
    () => buildAreaPath(chartPoints.map((p) => ({ x: p.x, y: p.paidY })), BASE_Y),
    [chartPoints, BASE_Y]
  );
  const unpaidLinePath = useMemo(
    () => buildSmoothPath(chartPoints.map((p) => ({ x: p.x, y: p.unpaidY }))),
    [chartPoints]
  );
  const unpaidAreaPath = useMemo(
    () => buildAreaPath(chartPoints.map((p) => ({ x: p.x, y: p.unpaidY })), BASE_Y),
    [chartPoints, BASE_Y]
  );

  const gridTicks = [0, 0.33, 0.66, 1].map((ratio) => ({
    y: BASE_Y - ratio * PLOT_H,
    value: Math.round(maxVal * ratio),
  }));

  const titleText =
    activeTab === 'bulan'
      ? `Statistik Omzet Bulanan (${activeYear})`
      : activeTab === 'sekolah'
        ? `Statistik Omzet per Sekolah (${activeYear})`
        : activeTab === 'jurusan'
          ? `Statistik Omzet per Jurusan (${activeYear})`
          : 'Statistik Perbandingan Omzet per Tahun';

  const subtitleText =
    activeTab === 'tahun'
      ? 'Klik titik tahun pada diagram garis untuk berpindah periode secara langsung.'
      : 'Arahkan kursor ke titik diagram garis untuk melihat detail Lunas dan Belum Lunas.';

  const hoveredPoint = chartPoints.find((p) => p.key === hoveredKey) || null;

  return (
    <section aria-label="Grafik Analitik Omzet">
      <article className="relative overflow-hidden bg-white/80 border border-white/85 rounded-xl p-gutter-lg shadow-[0_8px_24px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] flex flex-col gap-gutter-md">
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
              className="inline-flex flex-wrap items-center gap-1 rounded-full bg-light-surface-container-low/90 border border-white/80 p-1 shadow-inner"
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
                <span className="w-3 h-1 rounded-full bg-light-secondary" aria-hidden="true" />
                <span>Lunas</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
                <span className="w-3 h-1 rounded-full bg-light-warning" aria-hidden="true" />
                <span>Belum Lunas</span>
              </span>
            </div>
          </div>
        </header>

        {/* Interactive Glass Hover Detail Strip */}
        <div className="relative z-10 min-h-[42px] rounded-xl bg-light-surface-container-low/80 border border-white/80 px-gutter-md py-2 flex flex-wrap items-center justify-between gap-gutter-sm transition-colors duration-150">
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
                show_chart
              </span>
              <span>Arahkan kursor ke titik diagram garis untuk melihat rincian omzet.</span>
            </p>
          )}
        </div>

        {/* Modern SVG Line & Area Chart */}
        <div key={activeTab} className="relative z-10 w-full animate-card-enter">
          {chartPoints.length === 0 ? (
            <p className="py-gutter-xl text-center font-body text-body-sm text-light-on-surface-variant">
              Belum ada data pada periode {activeYear}.
            </p>
          ) : (
            <div className="w-full rounded-xl bg-light-surface-container-low/65 border border-white/80 p-3 sm:p-4">
              <svg
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                className="w-full h-56 sm:h-64 overflow-visible select-none"
                role="img"
                aria-label={titleText}
              >
                <defs>
                  <linearGradient id="grad-paid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0F766E" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#0F766E" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="grad-unpaid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#B45309" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#B45309" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines & Y-Axis Labels */}
                {gridTicks.map((tick, i) => (
                  <g key={i}>
                    <line
                      x1={PAD_LEFT}
                      x2={SVG_W - PAD_RIGHT}
                      y1={tick.y}
                      y2={tick.y}
                      stroke="#CBD5E1"
                      strokeOpacity="0.55"
                      strokeDasharray={i === 0 ? undefined : '4 4'}
                    />
                    <text
                      x={PAD_LEFT - 10}
                      y={tick.y + 4}
                      textAnchor="end"
                      className="fill-light-on-surface-variant font-label text-[11px] tabular-nums"
                    >
                      {formatCompactRupiah(tick.value)}
                    </text>
                  </g>
                ))}

                {/* Area Fills */}
                <path d={unpaidAreaPath} fill="url(#grad-unpaid)" className="transition-all duration-500 ease-out" />
                <path d={paidAreaPath} fill="url(#grad-paid)" className="transition-all duration-500 ease-out" />

                {/* Smooth Curves */}
                <path
                  d={unpaidLinePath}
                  fill="none"
                  stroke="#B45309"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-all duration-500 ease-out"
                />
                <path
                  d={paidLinePath}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-all duration-500 ease-out"
                />

                {/* Active Vertical Crosshair */}
                {hoveredPoint && (
                  <line
                    x1={hoveredPoint.x}
                    x2={hoveredPoint.x}
                    y1={PAD_TOP}
                    y2={BASE_Y}
                    stroke="#1D4ED8"
                    strokeOpacity="0.35"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                )}

                {/* Data Points, X Labels & Interactive Hit Zones */}
                {chartPoints.map((p, idx) => {
                  const isHovered = hoveredKey === p.key;
                  const isCurrentYear = activeTab === 'tahun' && Number(p.key) === activeYear;
                  const colWidth = chartPoints.length > 1 ? PLOT_W / chartPoints.length : PLOT_W;
                  const shortLabel =
                    p.label.length > 12 ? `${p.label.slice(0, 11)}…` : p.label;

                  return (
                    <g
                      key={p.key}
                      onMouseEnter={() => setHoveredKey(p.key)}
                      onMouseLeave={() => setHoveredKey(null)}
                      onClick={() => {
                        if (activeTab === 'tahun' && onSelectYear) {
                          onSelectYear(Number(p.key));
                        }
                      }}
                      className={activeTab === 'tahun' ? 'cursor-pointer' : 'cursor-default'}
                    >
                      {/* Invisible wider hit zone for smooth hovering */}
                      <rect
                        x={p.x - colWidth / 2}
                        y={PAD_TOP}
                        width={colWidth}
                        height={PLOT_H + PAD_BOTTOM}
                        fill="transparent"
                      />

                      {/* Belum Lunas Dot */}
                      <circle
                        cx={p.x}
                        cy={p.unpaidY}
                        r={isHovered ? 6 : 3.5}
                        fill="#FFFFFF"
                        stroke="#B45309"
                        strokeWidth={isHovered ? 3 : 2}
                        className="transition-all duration-200"
                      />

                      {/* Lunas Dot */}
                      <circle
                        cx={p.x}
                        cy={p.paidY}
                        r={isHovered || isCurrentYear ? 6.5 : 4}
                        fill="#FFFFFF"
                        stroke="#0F766E"
                        strokeWidth={isHovered || isCurrentYear ? 3 : 2.5}
                        className="transition-all duration-200"
                      />

                      {/* X-Axis Label */}
                      <text
                        x={p.x}
                        y={BASE_Y + 22}
                        textAnchor="middle"
                        className={`font-label text-[11px] transition-colors duration-200 ${
                          isHovered || isCurrentYear
                            ? 'fill-light-primary font-semibold'
                            : 'fill-light-on-surface-variant'
                        }`}
                      >
                        {chartPoints.length > 8 && idx % 1 === 0 ? shortLabel : shortLabel}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>
      </article>
    </section>
  );
}
