import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import OrdersSection from './components/OrdersSection';
import { useCheckAdminAccessQuery } from './features/api/apiSlice';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AuthPage from './pages/AuthPage';
import CartPage from './pages/CartPage';
import AdminPage from './pages/AdminPage';

function AdminRoute({ children }) {
  const token = localStorage.getItem('access_token');
  const { data, error, isLoading, isFetching } = useCheckAdminAccessQuery(undefined, {
    skip: !token,
    refetchOnMountOrArgChange: true,
  });

  if (!token || error?.status === 401) {
    return <Navigate to="/auth" replace />;
  }

  if (isLoading || isFetching) {
    return (
      <div className="px-4 py-10 text-center text-sm text-slate-600" role="status">
        Checking admin access...
      </div>
    );
  }

  if (error?.status === 403) {
    return <Navigate to="/" replace />;
  }

  if (error) {
    return (
      <div className="px-4 py-10 text-center text-sm text-rose-700" role="alert">
        Unable to verify admin access. Please try again later.
      </div>
    );
  }

  if (data?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}

function OrdersPage() {
  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <OrdersSection />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <Navbar />

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminPage />
                </AdminRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}