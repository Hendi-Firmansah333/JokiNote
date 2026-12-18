import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import GlassSelect from './GlassSelect';
import { getTemplateDownloadUrl } from '../api/templatesApi';

const CUSTOM_OPTION = '__CUSTOM__';

const CATEGORY_OPTIONS = [
  { value: 'Laporan PKL', label: 'Laporan PKL' },
  { value: 'Makalah', label: 'Makalah' },
  { value: 'Skripsi / TA', label: 'Skripsi / TA' },
  { value: 'Presentasi', label: 'Presentasi' },
  { value: 'Umum', label: 'Umum' },
  { value: CUSTOM_OPTION, label: '+ Lainnya (Input Kategori sendiri)', isCustom: true },
];

function formatFileSize(bytes) {
  const num = Number(bytes) || 0;
  if (num >= 1024 * 1024) return `${(num / (1024 * 1024)).toFixed(1)} MB`;
  if (num >= 1024) return `${Math.round(num / 1024)} KB`;
  return `${num} B`;
}

function getFileBadge(fileName) {
  const ext = String(fileName || '').split('.').pop().toLowerCase();
  if (ext === 'pdf') return { ext: 'PDF', cls: 'bg-rose-500/15 text-rose-700 border-rose-500/25' };
  if (ext === 'doc' || ext === 'docx')
    return { ext: ext.toUpperCase(), cls: 'bg-blue-500/15 text-blue-700 border-blue-500/25' };
  if (ext === 'xls' || ext === 'xlsx')
    return { ext: ext.toUpperCase(), cls: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/25' };
  if (ext === 'ppt' || ext === 'pptx')
    return { ext: ext.toUpperCase(), cls: 'bg-amber-500/15 text-amber-700 border-amber-500/25' };
  return { ext: (ext || 'FILE').toUpperCase().slice(0, 4), cls: 'bg-slate-500/15 text-slate-700 border-slate-500/25' };
}

function DeleteTemplateModal({ template, isDeleting, onClose, onConfirm }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!template) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-slate-900/35 backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-tpl-title"
        className="relative overflow-hidden w-full max-w-md rounded-2xl bg-white/75 backdrop-blur-2xl border border-white/85 p-gutter-lg shadow-[0_24px_60px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.95)] animate-card-enter"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-14 -right-14 w-36 h-36 rounded-full bg-light-error/20 blur-3xl"
        />

        <div className="relative z-10 flex items-start gap-3.5">
          <span className="w-11 h-11 rounded-2xl bg-light-error-container/90 border border-light-error/20 text-light-on-error-container flex items-center justify-center shrink-0 shadow-sm">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              delete_forever
            </span>
          </span>
          <div className="flex-1">
            <h3 id="delete-tpl-title" className="font-headline text-title-md text-light-on-surface">
              Hapus Template Laporan?
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1.5 leading-relaxed">
              Template <strong className="text-light-on-surface">{template.title}</strong> ({template.category} •{' '}
              {formatFileSize(template.file_size)}) akan dihapus permanen dari server dan database.
            </p>
          </div>
        </div>

        <footer className="relative z-10 flex items-center justify-end gap-2 mt-5 pt-3 border-t border-slate-300/50">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-full border border-white/80 bg-white/65 backdrop-blur-md px-4 py-2 font-label text-label-sm text-light-on-surface-variant hover:bg-white transition-all"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onConfirm(template)}
            disabled={isDeleting}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-light-error to-rose-600 text-light-on-error px-5 py-2 font-label text-label-sm shadow-[0_6px_18px_rgba(220,38,38,0.28)] hover:brightness-110 active:scale-[0.98] disabled:opacity-60 transition-all"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              delete
            </span>
            <span>{isDeleting ? 'Menghapus...' : 'Ya, Hapus'}</span>
          </button>
        </footer>
      </div>
    </div>,
    document.body
  );
}

export default function TemplateLibraryCard({
  templates,
  onUploadTemplate,
  onDeleteTemplate,
  onDownloaded,
  onModalOpenChange,
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [title, setTitle] = useState('');
  const [categorySelect, setCategorySelect] = useState('Laporan PKL');
  const [categoryCustom, setCategoryCustom] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingTemplate, setDeletingTemplate] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    onModalOpenChange?.(Boolean(deletingTemplate));
  }, [deletingTemplate, onModalOpenChange]);

  const resolvedCategory =
    categorySelect === CUSTOM_OPTION ? categoryCustom.trim() : categorySelect.trim();

  const pickFile = (file) => {
    if (!file) return;
    setError('');
    setSelectedFile(file);
    if (!title.trim()) {
      const base = file.name.replace(/\.[^/.]+$/, '');
      setTitle(base);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) pickFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!selectedFile) {
      setError('Pilih atau seret file template terlebih dahulu.');
      return;
    }
    if (!resolvedCategory) {
      setError('Masukkan nama kategori custom terlebih dahulu.');
      return;
    }

    setIsUploading(true);
    try {
      const ok = await onUploadTemplate({
        file: selectedFile,
        title: title.trim() || selectedFile.name,
        category: resolvedCategory,
      });
      if (ok) {
        setSelectedFile(null);
        setTitle('');
        setCategorySelect('Laporan PKL');
        setCategoryCustom('');
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err.message || 'Gagal mengunggah template.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleConfirmDelete = async (tpl) => {
    setIsDeleting(true);
    try {
      const ok = await onDeleteTemplate(tpl);
      if (ok) setDeletingTemplate(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section aria-label="Pustaka Template Laporan" className="relative z-10">
      <article className="relative bg-light-surface-container-lowest/65 backdrop-blur-xl border border-white/75 rounded-xl p-gutter-lg shadow-[0_8px_30px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.85)] flex flex-col gap-gutter-lg">
        {/* Clipped Ambient Glass Glows */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
          <div className="absolute -top-20 -right-16 w-64 h-64 rounded-full bg-light-primary/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-light-secondary/10 blur-3xl" />
        </div>

        {/* Header */}
        <header className="relative z-10 flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant/45 pb-gutter-md">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-light-primary to-blue-600 text-white flex items-center justify-center shadow-[0_6px_16px_rgba(29,78,216,0.25)]">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                folder_copy
              </span>
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-headline text-headline-md text-light-on-surface">Template Laporan</h2>
                <span className="inline-flex items-center rounded-full bg-light-primary-tint/90 border border-light-primary/15 px-2.5 py-0.5 font-label text-[11px] font-semibold text-light-primary tabular-nums">
                  {templates.length} File
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                Upload template dokumen (Word, PDF, Excel, PPT) agar mudah diunduh kapan saja.
              </p>
            </div>
          </div>
        </header>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left: Upload Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-5 flex flex-col gap-3.5">
            {error && (
              <div
                role="alert"
                className="rounded-xl bg-light-error-container/90 border border-light-error/30 px-3 py-2 font-body text-body-sm text-light-on-error-container animate-card-enter"
              >
                {error}
              </div>
            )}

            {/* Drag & Drop Glass Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`group cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition-all duration-200 flex flex-col items-center justify-center gap-2 ${
                isDragging
                  ? 'border-light-primary bg-light-primary-tint/70 scale-[1.01]'
                  : selectedFile
                    ? 'border-light-secondary/50 bg-light-secondary-tint/60'
                    : 'border-light-primary/30 bg-light-surface-container-low/65 hover:border-light-primary/60 hover:bg-light-primary-tint/40'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".doc,.docx,.pdf,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.txt"
                onChange={(e) => pickFile(e.target.files?.[0])}
                className="sr-only"
              />
              <span
                className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${
                  selectedFile
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'bg-light-primary-tint text-light-primary'
                }`}
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  {selectedFile ? 'task' : 'cloud_upload'}
                </span>
              </span>
              {selectedFile ? (
                <div>
                  <p className="font-label text-label-lg text-light-on-surface break-all">{selectedFile.name}</p>
                  <p className="font-body text-body-sm text-light-secondary mt-0.5">
                    {formatFileSize(selectedFile.size)} • Klik untuk ganti file
                  </p>
                </div>
              ) : (
                <div>
                  <p className="font-label text-label-lg text-light-on-surface">
                    Klik atau seret file template ke sini
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                    DOCX, PDF, XLSX, PPTX, ZIP (Maks. 20 MB)
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm items-start">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface">Nama Template</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Template Laporan PKL"
                  className="w-full rounded-xl border border-light-outline-variant/80 bg-light-surface-container-lowest/75 backdrop-blur-md px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-all"
                />
              </label>

              <div className="flex flex-col gap-2">
                <GlassSelect
                  label="Kategori"
                  icon="label"
                  value={categorySelect}
                  options={CATEGORY_OPTIONS}
                  onChange={(val) => {
                    setCategorySelect(val);
                    if (val !== CUSTOM_OPTION) setCategoryCustom('');
                  }}
                />
                {categorySelect === CUSTOM_OPTION && (
                  <input
                    type="text"
                    required
                    autoFocus
                    value={categoryCustom}
                    onChange={(e) => setCategoryCustom(e.target.value)}
                    placeholder="Ketik kategori sendiri..."
                    className="w-full rounded-xl border border-light-primary/50 bg-light-surface-container-lowest/90 backdrop-blur-md px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary animate-card-enter"
                  />
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isUploading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-light-primary to-blue-600 text-light-on-primary px-5 py-2.5 font-label text-label-lg shadow-[0_6px_18px_rgba(29,78,216,0.28)] hover:brightness-110 active:scale-[0.99] disabled:opacity-60 transition-all"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                upload_file
              </span>
              <span>{isUploading ? 'Mengunggah...' : 'Upload Template'}</span>
            </button>
          </form>

          {/* Right: Uploaded Templates List */}
          <div className="lg:col-span-7 flex flex-col gap-2.5 max-h-[340px] overflow-y-auto pr-1">
            {templates.length === 0 ? (
              <div className="rounded-2xl border border-white/80 bg-light-surface-container-low/55 backdrop-blur-md p-gutter-xl text-center flex flex-col items-center justify-center gap-2">
                <span className="w-12 h-12 rounded-full bg-light-surface-container text-light-on-surface-variant flex items-center justify-center">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    folder_open
                  </span>
                </span>
                <p className="font-title text-title-md text-light-on-surface">Belum ada template tersimpan</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Upload template laporan di sebelah kiri agar bisa diunduh kapan saja.
                </p>
              </div>
            ) : (
              templates.map((tpl) => {
                const badge = getFileBadge(tpl.original_name);
                return (
                  <div
                    key={tpl.id}
                    className="group rounded-2xl border border-white/80 bg-light-surface-container-lowest/75 backdrop-blur-md px-4 py-3 shadow-sm hover:bg-white/90 hover:border-light-primary/30 hover:-translate-y-0.5 transition-all duration-200 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 animate-card-enter"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span
                        className={`w-11 h-11 rounded-xl border font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${badge.cls}`}
                      >
                        {badge.ext}
                      </span>
                      <div className="min-w-0">
                        <p className="font-label text-label-lg text-light-on-surface truncate">{tpl.title}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-0.5 font-body text-[12px] text-light-on-surface-variant">
                          <span className="rounded-full bg-light-primary-tint/80 text-light-primary px-2 py-0.5 font-label text-[11px] font-medium">
                            {tpl.category}
                          </span>
                          <span>{formatFileSize(tpl.file_size)}</span>
                          <span>•</span>
                          <span className="tabular-nums">{tpl.download_count || 0}x diunduh</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={getTemplateDownloadUrl(tpl.id)}
                        download={tpl.original_name}
                        onClick={() => onDownloaded?.(tpl.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500/15 to-teal-500/15 border border-emerald-500/30 text-emerald-800 px-3.5 py-1.5 font-label text-label-sm hover:shadow-sm hover:scale-[1.03] active:scale-95 transition-all"
                      >
                        <span className="material-symbols-outlined text-[16px] text-emerald-600" aria-hidden="true">
                          download
                        </span>
                        <span>Unduh</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => setDeletingTemplate(tpl)}
                        aria-label={`Hapus template ${tpl.title}`}
                        title="Hapus template"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container transition-colors"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </article>

      {deletingTemplate && (
        <DeleteTemplateModal
          template={deletingTemplate}
          isDeleting={isDeleting}
          onClose={() => setDeletingTemplate(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </section>
  );
}
