import { useEffect, useState } from 'react';
import { MONTH_NAMES, formatRupiah } from '../utils/format';
import { exportToExcel, exportToPDF } from '../utils/exportReports';
import GlassSelect from './GlassSelect';
import { DeleteConfirmModal, EditOrderModal } from './OrderModals';

export default function OrdersTable({
  activeYear,
  orders,
  totalCount,
  paidCount,
  unpaidCount,
  activeFilter,
  onFilterChange,
  schoolFilter,
  schoolOptions,
  onSchoolFilterChange,
  majorFilter,
  majorOptions,
  onMajorFilterChange,
  searchQuery,
  onSearchChange,
  onToggleStatus,
  onUpdateOrder,
  onDeleteOrder,
  onModalOpenChange,
  isLoading,
}) {
  const [editingOrder, setEditingOrder] = useState(null);
  const [deletingOrder, setDeletingOrder] = useState(null);
  const [isMutating, setIsMutating] = useState(false);

  useEffect(() => {
    onModalOpenChange?.(Boolean(editingOrder || deletingOrder));
  }, [editingOrder, deletingOrder, onModalOpenChange]);

  const filters = [
    { label: 'Semua', count: totalCount },
    { label: 'Belum Lunas', count: unpaidCount },
    { label: 'Lunas', count: paidCount },
  ];

  const schoolSelectOptions = [
    { value: 'Semua', label: 'Semua Sekolah' },
    ...schoolOptions.map((s) => ({ value: s, label: s })),
  ];

  const majorSelectOptions = [
    { value: 'Semua', label: 'Semua Jurusan' },
    ...majorOptions.map((m) => ({ value: m, label: m })),
  ];

  const handleSaveEdit = async (id, payload) => {
    setIsMutating(true);
    try {
      return await onUpdateOrder(id, payload);
    } finally {
      setIsMutating(false);
    }
  };

  const handleConfirmDelete = async (id) => {
    setIsMutating(true);
    try {
      const ok = await onDeleteOrder(id);
      if (ok) setDeletingOrder(null);
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <section aria-label="Daftar Laporan Order" className="lg:col-span-8 flex flex-col gap-gutter-md">
      {/* Toolbar: Status Chips, School & Major Filters, Search & Export (Glass Bar) */}
      <div className="relative z-20 bg-white/80 border border-white/85 rounded-xl p-gutter-md shadow-[0_8px_24px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] flex flex-col gap-gutter-sm">
        {/* Row 1: Filter Chips + Export Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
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
                      ? 'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-sm transition-all duration-state-change bg-light-primary text-light-on-primary shadow-sm'
                      : 'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-sm transition-all duration-state-change bg-light-surface-container-low/80 text-light-on-surface-variant border border-white/80 hover:bg-light-surface-container-lowest'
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

          {/* Export Excel & PDF */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={orders.length === 0}
              onClick={() => exportToExcel(orders, activeYear)}
              title="Unduh laporan dalam format Excel (.xlsx)"
              className="inline-flex items-center gap-1.5 rounded-full border border-light-secondary/30 bg-light-secondary-container/70 backdrop-blur-sm px-3 py-1.5 font-label text-label-sm text-light-on-secondary-container hover:bg-light-secondary-container transition-all duration-state-change disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                table_view
              </span>
              <span>Excel</span>
            </button>
            <button
              type="button"
              disabled={orders.length === 0}
              onClick={() => exportToPDF(orders, activeYear)}
              title="Unduh laporan dalam format PDF (.pdf)"
              className="inline-flex items-center gap-1.5 rounded-full border border-light-error/25 bg-light-error-container/70 backdrop-blur-sm px-3 py-1.5 font-label text-label-sm text-light-on-error-container hover:bg-light-error-container transition-all duration-state-change disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                picture_as_pdf
              </span>
              <span>PDF</span>
            </button>
          </div>
        </div>

        {/* Row 2: Filter Sekolah + Filter Jurusan + Search Input */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm items-center pt-1">
          <GlassSelect
            placeholder="Semua Sekolah"
            searchable
            icon="school"
            value={schoolFilter}
            options={schoolSelectOptions}
            onChange={onSchoolFilterChange}
          />

          <GlassSelect
            placeholder="Semua Jurusan"
            searchable
            icon="menu_book"
            value={majorFilter}
            options={majorSelectOptions}
            onChange={onMajorFilterChange}
          />

          <label className="relative flex items-center w-full">
            <span className="sr-only">Cari laporan</span>
            <span
              className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant text-title-md pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari nama..."
              className="w-full rounded-xl border border-light-outline-variant/80 bg-light-surface-container-lowest/75 backdrop-blur-md pl-10 pr-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:bg-light-surface-container-lowest/95 transition-all duration-state-change"
            />
          </label>
        </div>
      </div>

      {/* Scrollable Glass Table Card */}
      <div className="relative z-10 w-full rounded-xl border border-white/85 bg-white/80 shadow-[0_8px_24px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] overflow-hidden">
        <div className="max-h-[480px] overflow-y-auto overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-50/95 border-b border-light-outline-variant/60">
              <tr>
                <th
                  scope="col"
                  className="pl-gutter-md pr-2 py-3 font-label text-label-sm text-light-on-surface-variant text-center w-12"
                >
                  No
                </th>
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
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40">
              {!isLoading &&
                orders.map((o, idx) => {
                  const isPaid = o.status === 'Lunas';
                  return (
                    <tr
                      key={o.id}
                      className="group hover:bg-light-primary-tint/55 transition-colors duration-state-change"
                    >
                      <td className="pl-gutter-md pr-2 py-3.5 text-center">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-light-surface-container-low/90 border border-white/80 font-mono text-body-sm text-light-on-surface-variant tabular-nums group-hover:bg-light-primary-tint group-hover:text-light-primary transition-colors duration-state-change">
                          {idx + 1}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3.5">
                        <div className="font-label text-label-lg text-light-on-surface">{o.nama}</div>
                        <div className="font-body text-[11px] text-light-on-surface-variant">
                          {MONTH_NAMES[Number(o.bulan)] || '-'} {o.tahun}
                        </div>
                      </td>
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
                              ? 'inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500/15 to-teal-500/15 border border-emerald-500/30 text-emerald-800 px-3 py-1 font-label text-label-sm shadow-[0_2px_8px_rgba(16,185,129,0.10)] hover:scale-[1.03] active:scale-95 transition-transform duration-150 cursor-pointer'
                              : 'inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500/15 to-orange-500/15 border border-amber-500/30 text-amber-800 px-3 py-1 font-label text-label-sm shadow-[0_2px_8px_rgba(245,158,11,0.10)] hover:scale-[1.03] active:scale-95 transition-transform duration-150 cursor-pointer'
                          }
                        >
                          <span
                            className={`material-symbols-outlined text-[15px] ${
                              isPaid ? 'text-emerald-600' : 'text-amber-600'
                            }`}
                            aria-hidden="true"
                          >
                            {isPaid ? 'check_circle' : 'schedule'}
                          </span>
                          <span>{o.status}</span>
                        </button>
                      </td>
                      <td className="px-gutter-md py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingOrder(o)}
                            aria-label={`Edit order ${o.nama}`}
                            title="Edit order"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-primary-tint hover:text-light-primary transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              edit
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingOrder(o)}
                            aria-label={`Hapus order ${o.nama}`}
                            title="Hapus order"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              delete
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>

          {/* Loading Skeleton Rows */}
          {isLoading && (
            <div className="p-gutter-md flex flex-col gap-3" aria-label="Memuat data laporan">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-12 rounded-xl bg-light-surface-container-low/80 border border-white/80 overflow-hidden relative"
                >
                  <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent animate-shimmer" />
                </div>
              ))}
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
                Coba ubah filter atau kata kunci pencarian, atau catat order baru di sebelah kiri.
              </p>
            </div>
          )}
        </div>
      </div>

      <p className="font-body text-body-sm text-light-on-surface-variant px-1">
        Tip: Klik badge status <strong className="font-semibold text-light-on-surface">Lunas</strong> atau{' '}
        <strong className="font-semibold text-light-on-surface">Belum Lunas</strong> di tabel untuk mengubah status
        pembayaran secara langsung.
      </p>

      {editingOrder && (
        <EditOrderModal
          order={editingOrder}
          isSaving={isMutating}
          onClose={() => setEditingOrder(null)}
          onSave={handleSaveEdit}
        />
      )}

      {deletingOrder && (
        <DeleteConfirmModal
          order={deletingOrder}
          isDeleting={isMutating}
          onClose={() => setDeletingOrder(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </section>
  );
}
