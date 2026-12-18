import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import SummaryCards from './components/SummaryCards';
import MonthlyChart from './components/MonthlyChart';
import YearlyArchiveCard from './components/YearlyArchiveCard';
import OrderForm from './components/OrderForm';
import OrdersTable from './components/OrdersTable';
import TemplateLibraryCard from './components/TemplateLibraryCard';
import { LogoutConfirmModal } from './components/OrderModals';
import AuthPage from './components/AuthPage';
import LoadingScreen from './components/LoadingScreen';
import Toast from './components/Toast';
import { clearStoredToken, fetchCurrentUser, getStoredToken } from './api/authApi';
import { createOrder, deleteOrder, fetchOrders, toggleOrderStatus, updateOrder } from './api/ordersApi';
import { deleteTemplate, fetchTemplates, uploadTemplate } from './api/templatesApi';

const DEFAULT_YEARS = [2024, 2025, 2026, 2027];

export default function App() {
  const [user, setUser] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(() => Boolean(getStoredToken()));
  const [orders, setOrders] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [activeYear, setActiveYear] = useState(2026);
  const [activeFilter, setActiveFilter] = useState('Semua');
  const [schoolFilter, setSchoolFilter] = useState('Semua');
  const [majorFilter, setMajorFilter] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setIsCheckingAuth(false);
      return;
    }

    fetchCurrentUser()
      .then((res) => {
        setUser(res.user);
      })
      .catch(() => {
        clearStoredToken();
        setUser(null);
      })
      .finally(() => {
        setIsCheckingAuth(false);
      });
  }, []);

  const yearOptions = useMemo(() => {
    const set = new Set(DEFAULT_YEARS);
    set.add(activeYear);
    orders.forEach((o) => {
      if (o.tahun) set.add(Number(o.tahun));
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [activeYear, orders]);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const [ordersData, templatesData] = await Promise.all([fetchOrders(), fetchTemplates()]);
      setOrders(ordersData);
      setTemplates(templatesData);
    } catch (err) {
      if (err.status === 401) {
        clearStoredToken();
        setUser(null);
        return;
      }
      setErrorMessage(err.message || 'Gagal terhubung ke server.');
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user, loadOrders]);

  const handleChangeYear = (year) => {
    setActiveYear(year);
    setSchoolFilter('Semua');
    setMajorFilter('Semua');
  };

  const handleAuthSuccess = (authedUser, mode) => {
    setUser(authedUser);
    setToast({
      id: Date.now(),
      variant: 'success',
      title: mode === 'register' ? 'Akun berhasil dibuat' : 'Berhasil masuk',
      message: `Selamat datang, ${authedUser.name}!`,
    });
  };

  const handleLogout = () => {
    setIsLogoutOpen(false);
    clearStoredToken();
    setUser(null);
    setOrders([]);
    setTemplates([]);
    setToast({
      id: Date.now(),
      variant: 'info',
      title: 'Berhasil keluar',
      message: 'Sesi Anda telah diakhiri.',
    });
  };

  const yearOrders = useMemo(
    () => orders.filter((o) => Number(o.tahun) === activeYear),
    [orders, activeYear]
  );

  const summary = useMemo(() => {
    let totalAmount = 0;
    let paidAmount = 0;
    let unpaidAmount = 0;
    let paidCount = 0;
    let unpaidCount = 0;

    yearOrders.forEach((o) => {
      const harga = Number(o.harga) || 0;
      totalAmount += harga;
      if (o.status === 'Lunas') {
        paidAmount += harga;
        paidCount += 1;
      } else {
        unpaidAmount += harga;
        unpaidCount += 1;
      }
    });

    return {
      totalCount: yearOrders.length,
      totalAmount,
      paidCount,
      paidAmount,
      unpaidCount,
      unpaidAmount,
    };
  }, [yearOrders]);

  const schoolOptions = useMemo(() => {
    const set = new Set();
    yearOrders.forEach((o) => {
      if (o.sekolah) set.add(o.sekolah);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [yearOrders]);

  const majorOptions = useMemo(() => {
    const set = new Set();
    yearOrders.forEach((o) => {
      if (o.jurusan) set.add(o.jurusan);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [yearOrders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return yearOrders.filter((o) => {
      const matchesFilter = activeFilter === 'Semua' || o.status === activeFilter;
      const matchesSchool = schoolFilter === 'Semua' || o.sekolah === schoolFilter;
      const matchesMajor = majorFilter === 'Semua' || o.jurusan === majorFilter;
      const matchesQuery =
        !q ||
        o.nama.toLowerCase().includes(q) ||
        o.sekolah.toLowerCase().includes(q) ||
        o.jurusan.toLowerCase().includes(q);
      return matchesFilter && matchesSchool && matchesMajor && matchesQuery;
    });
  }, [yearOrders, activeFilter, schoolFilter, majorFilter, searchQuery]);

  const handleSubmitOrder = async (payload) => {
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      const created = await createOrder(payload);
      setOrders((prev) => [created, ...prev]);
      setToast({
        id: Date.now(),
        variant: 'success',
        title: 'Order ditambahkan',
        message: `${created.nama} (${created.sekolah}) berhasil dicatat.`,
      });
      return true;
    } catch (err) {
      setErrorMessage(err.message || 'Gagal menyimpan order.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (order) => {
    const nextStatus = order.status === 'Lunas' ? 'Belum Lunas' : 'Lunas';
    setErrorMessage('');
    try {
      const updated = await toggleOrderStatus(order.id, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
      setToast({
        id: Date.now(),
        variant: 'info',
        title: 'Status diperbarui',
        message: `${order.nama} ditandai ${updated.status}.`,
      });
    } catch (err) {
      setErrorMessage(err.message || 'Gagal mengubah status.');
    }
  };

  const handleUpdateOrder = async (id, payload) => {
    setErrorMessage('');
    try {
      const updated = await updateOrder(id, payload);
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
      setToast({
        id: Date.now(),
        variant: 'success',
        title: 'Data berhasil diperbarui',
        message: `Order atas nama ${updated.nama} telah disimpan.`,
      });
      return true;
    } catch (err) {
      setErrorMessage(err.message || 'Gagal memperbarui order.');
      return false;
    }
  };

  const handleDeleteOrder = async (id) => {
    setErrorMessage('');
    try {
      const target = orders.find((o) => o.id === id);
      await deleteOrder(id);
      setOrders((prev) => prev.filter((o) => o.id !== id));
      setToast({
        id: Date.now(),
        variant: 'delete',
        title: 'Data berhasil dihapus',
        message: target ? `Order atas nama ${target.nama} telah dihapus.` : 'Order telah dihapus.',
      });
      return true;
    } catch (err) {
      setErrorMessage(err.message || 'Gagal menghapus order.');
      return false;
    }
  };

  const handleUploadTemplate = async (payload) => {
    const created = await uploadTemplate(payload);
    setTemplates((prev) => [created, ...prev]);
    setToast({
      id: Date.now(),
      variant: 'success',
      title: 'Template diunggah',
      message: `${created.title} siap diunduh.`,
    });
    return true;
  };

  const handleDeleteTemplate = async (tpl) => {
    try {
      await deleteTemplate(tpl.id);
      setTemplates((prev) => prev.filter((t) => t.id !== tpl.id));
      setToast({
        id: Date.now(),
        variant: 'delete',
        title: 'Template dihapus',
        message: `${tpl.title} telah dihapus.`,
      });
      return true;
    } catch (err) {
      setErrorMessage(err.message || 'Gagal menghapus template.');
      return false;
    }
  };

  const handleTemplateDownloaded = (id) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, download_count: (Number(t.download_count) || 0) + 1 } : t))
    );
  };

  if (isCheckingAuth) {
    return <LoadingScreen message="Memeriksa sesi Anda..." />;
  }

  if (!user) {
    return (
      <>
        <AuthPage onAuthSuccess={handleAuthSuccess} />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-clip">
      {/* Lightweight Ambient Glass Backdrop (zero GPU blur cost on scroll) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 8% 6%, rgba(29, 78, 216, 0.11), transparent 38%), radial-gradient(circle at 92% 38%, rgba(15, 118, 110, 0.10), transparent 40%)',
        }}
      />

      <Header
        activeYear={activeYear}
        yearOptions={yearOptions}
        onChangeYear={handleChangeYear}
        isHidden={isModalOpen || isLogoutOpen}
        user={user}
        onLogout={() => setIsLogoutOpen(true)}
      />

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-gutter-lg pt-32 sm:pt-28 pb-gutter-xl flex flex-col gap-gutter-lg">
        {errorMessage && (
          <div
            role="alert"
            className="bg-light-error-container/90 backdrop-blur-md border border-light-error/30 text-light-on-error-container rounded-lg px-gutter-md py-3 flex flex-wrap items-center justify-between gap-gutter-sm shadow-sm"
          >
            <div className="flex items-center gap-2 font-body text-body-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                error
              </span>
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => loadOrders(activeYear)}
              className="rounded-full bg-light-surface-container-lowest text-light-on-error-container px-3 py-1 font-label text-label-sm hover:opacity-90 transition-opacity"
            >
              Coba Lagi
            </button>
          </div>
        )}

        <SummaryCards activeYear={activeYear} {...summary} />

        <MonthlyChart
          activeYear={activeYear}
          orders={yearOrders}
          allOrders={orders}
          yearOptions={yearOptions}
          onSelectYear={handleChangeYear}
        />

        <YearlyArchiveCard
          allOrders={orders}
          yearOptions={yearOptions}
          activeYear={activeYear}
          onSelectYear={handleChangeYear}
        />

        <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <OrderForm activeYear={activeYear} onSubmitOrder={handleSubmitOrder} isSubmitting={isSubmitting} />

          <OrdersTable
            activeYear={activeYear}
            orders={filteredOrders}
            totalCount={summary.totalCount}
            paidCount={summary.paidCount}
            unpaidCount={summary.unpaidCount}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            schoolFilter={schoolFilter}
            schoolOptions={schoolOptions}
            onSchoolFilterChange={setSchoolFilter}
            majorFilter={majorFilter}
            majorOptions={majorOptions}
            onMajorFilterChange={setMajorFilter}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onToggleStatus={handleToggleStatus}
            onUpdateOrder={handleUpdateOrder}
            onDeleteOrder={handleDeleteOrder}
            onModalOpenChange={setIsModalOpen}
            isLoading={isLoading}
          />
        </div>

        <TemplateLibraryCard
          templates={templates}
          onUploadTemplate={handleUploadTemplate}
          onDeleteTemplate={handleDeleteTemplate}
          onDownloaded={handleTemplateDownloaded}
          onModalOpenChange={setIsModalOpen}
        />
      </main>

      {isLogoutOpen && (
        <LogoutConfirmModal
          user={user}
          onClose={() => setIsLogoutOpen(false)}
          onConfirm={handleLogout}
        />
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
