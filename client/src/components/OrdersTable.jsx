import { formatRupiah } from '../utils/format';

export default function OrdersTable({
  orders,
  totalCount,
  paidCount,
  unpaidCount,
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  onToggleStatus,
  onDeleteOrder,
  isLoading,
}) {
  const filters = [
    { label: 'Semua', count: totalCount },
    { label: 'Belum Lunas', count: unpaidCount },
    { label: 'Lunas', count: paidCount },
  ];

  return (
    <section aria-label="Daftar Laporan Order" className="lg:col-span-8 flex flex-col gap-gutter-md">
      {/* Toolbar: Search & Filter Chips (Glass Bar) */}
      <div className="bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-surface-container-lowest rounded-lg p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Filter status pembayaran">
          {filters.map(({ label, count }) => {
            const isSelected = activeFilter === label;
            return (
              <button
                key={label}
                type="button"
                onClick={() => onFilterChange(label)}
                className={
                  isSelected
                    ? 'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-sm transition-colors duration-state-change bg-light-primary text-light-on-primary'
                    : 'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-sm transition-colors duration-state-change bg-light-surface-container-low/90 text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container'
                }
              >
                <span>{label}</span>
                <span
                  className={
                    isSelected
                      ? 'inline-flex items-center justify-center min-w-[20px] h-5 rounded-full bg-light-surface-container-lowest text-light-primary px-1.5 font-label text-label-sm tabular-nums'
                      : 'inline-flex items-center justify-center min-w-[20px] h-5 rounded-full bg-light-surface-container-high text-light-on-surface px-1.5 font-label text-label-sm tabular-nums'
                  }
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <label className="relative flex items-center w-full sm:w-64">
          <span className="sr-only">Cari laporan</span>
          <span
            className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-title-md pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama atau sekolah..."
            className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest/90 pl-9 pr-4 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
          />
        </label>
      </div>

      {/* Glass Table Card */}
      <div className="w-full overflow-x-auto rounded-lg border border-light-surface-container-lowest bg-light-surface-container-lowest/80 backdrop-blur-md shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low/80 border-b border-light-outline-variant/60">
            <tr>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                Nama
              </th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                Sekolah
              </th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                Jurusan
              </th>
              <th
                scope="col"
                className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant text-right"
              >
                Harga
              </th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant">
                Keterangan
              </th>
              <th
                scope="col"
                className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant text-right"
              >
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/50">
            {!isLoading &&
              orders.map((o) => {
                const isPaid = o.status === 'Lunas';
                return (
                  <tr key={o.id} className="hover:bg-light-primary-tint/50 transition-colors duration-state-change">
                    <td className="px-gutter-md py-3.5 font-label text-label-lg text-light-on-surface">{o.nama}</td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-light-on-surface-variant">
                      {o.sekolah}
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-light-on-surface-variant">
                      {o.jurusan}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface text-right tabular-nums whitespace-nowrap">
                      {formatRupiah(o.harga)}
                    </td>
                    <td className="px-gutter-md py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(o)}
                        title="Klik untuk ubah status"
                        className={
                          isPaid
                            ? 'inline-flex items-center gap-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container px-3 py-1 font-label text-label-sm hover:opacity-85 transition-opacity duration-state-change cursor-pointer'
                            : 'inline-flex items-center gap-1.5 rounded-full bg-light-warning-container text-light-on-warning-container px-3 py-1 font-label text-label-sm hover:opacity-85 transition-opacity duration-state-change cursor-pointer'
                        }
                      >
                        <span
                          className={
                            isPaid
                              ? 'w-1.5 h-1.5 rounded-full bg-light-secondary'
                              : 'w-1.5 h-1.5 rounded-full bg-light-warning'
                          }
                          aria-hidden="true"
                        />
                        <span>{o.status}</span>
                      </button>
                    </td>
                    <td className="px-gutter-md py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteOrder(o.id)}
                        aria-label={`Hapus order ${o.nama}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>

        {/* Loading State */}
        {isLoading && (
          <div className="p-gutter-xl text-center flex flex-col items-center justify-center gap-gutter-sm">
            <p className="font-body text-body-md text-light-on-surface-variant">Memuat data dari MySQL...</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && orders.length === 0 && (
          <div className="p-gutter-xl text-center flex flex-col items-center justify-center gap-gutter-sm">
            <span className="w-12 h-12 rounded-full bg-light-surface-container text-light-on-surface-variant flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                inbox
              </span>
            </span>
            <p className="font-title text-title-md text-light-on-surface">Belum ada laporan yang cocok</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Coba ubah kata kunci pencarian atau catat order baru di sebelah kiri.
            </p>
          </div>
        )}
      </div>

      <p className="font-body text-body-sm text-light-on-surface-variant px-1">
        Tip: Klik badge status <strong className="font-semibold text-light-on-surface">Lunas</strong> atau{' '}
        <strong className="font-semibold text-light-on-surface">Belum Lunas</strong> di tabel untuk mengubah status
        pembayaran secara langsung.
      </p>
    </section>
  );
}
