import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider as CustomThemeProvider, useTheme } from './contexts/ThemeContext';
import { CustomerLayout } from './layouts/CustomerLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { ThemeToggleFab } from './components/ThemeToggleFab';

const StandalonePage = ({ children }) => (
  <>
    {children}
    <ThemeToggleFab />
  </>
);

import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { VerifyEmail } from './pages/VerifyEmail';
import { Unauthorized } from './pages/Unauthorized';
import { Home } from './pages/Home';
import { Products } from './pages/Products';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Orders } from './pages/Orders';
import { OrderDetail } from './pages/OrderDetail';
import { Profile } from './pages/Profile';
import { Addresses } from './pages/Addresses';
import { Promotions } from './pages/Promotions';
import { SearchResults } from './pages/SearchResults';
import { OrderConfirmation } from './pages/OrderConfirmation';
import { Payment } from './pages/Payment';
import { PaymentResult } from './pages/PaymentResult';
import { TrackOrder } from './pages/TrackOrder';
import { MyReviews } from './pages/MyReviews';
import { WriteReview } from './pages/WriteReview';
import { ChangePassword } from './pages/ChangePassword';
import { MyNotifications } from './pages/MyNotifications';
import { AdminDashboard } from './pages/admin/Dashboard';
import { AdminProducts } from './pages/admin/Products';
import { AdminCategories } from './pages/admin/Categories';
import { AdminBrands } from './pages/admin/Brands';
import { AdminUsers } from './pages/admin/Users';
import { AdminOrders } from './pages/admin/Orders';
import { AdminPromotions } from './pages/admin/Promotions';
import { AdminCoupons } from './pages/admin/Coupons';
import { AdminInventory } from './pages/admin/Inventory';
import { AdminReports } from './pages/admin/Reports';
import { AuditLogs } from './pages/admin/AuditLogs';
import { AdminReviews, AdminNotifications, SuspiciousActivities } from './pages/admin/ExtraPages';
import { AdminSettings } from './pages/admin/Settings';
import { AdminDeliveries, AdminPayments, AdminRefunds } from './pages/admin/SalesPages';
import { StockMovements, LowStock, OutOfStock } from './pages/admin/StockPages';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (adminOnly) {
    const isAdmin = user?.roles?.some(role => role.name === 'admin');
    if (!isAdmin) {
      return <Navigate to="/" />;
    }
  }

  return children;
};

const AppContent = () => {
  const { mode } = useTheme();

  const theme = createTheme({
    palette: {
      mode: mode,
      primary: {
        main: '#1673F9',
        light: '#4C9AFF',
        dark: '#0B5ED7',
      },
      secondary: {
        main: '#0B9C59',
        light: '#34D399',
        dark: '#087F45',
      },
      background: {
        default: mode === 'dark' ? '#0B1220' : '#F4F6FB',
        paper: mode === 'dark' ? '#141B2D' : '#ffffff',
      },
      text: {
        primary: mode === 'dark' ? '#E6EBF5' : '#14213D',
        secondary: mode === 'dark' ? '#9AA7C7' : '#64748B',
      },
    },
    typography: {
      fontFamily: '"Inter", "Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: {
        fontWeight: 700,
      },
      h2: {
        fontWeight: 600,
      },
      h3: {
        fontWeight: 600,
      },
      h4: {
        fontWeight: 600,
      },
      h5: {
        fontWeight: 600,
      },
      h6: {
        fontWeight: 600,
      },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 8,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            boxShadow: mode === 'dark' 
              ? '0 4px 6px -1px rgba(0, 0, 0, 0.5)' 
              : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 8,
            },
          },
        },
      },
    },
  });

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<StandalonePage><Login /></StandalonePage>} />
          <Route path="/register" element={<StandalonePage><Register /></StandalonePage>} />
          <Route path="/forgot-password" element={<StandalonePage><ForgotPassword /></StandalonePage>} />
          <Route path="/reset-password/:token" element={<StandalonePage><ResetPassword /></StandalonePage>} />
          <Route path="/verify-email/:id/:hash" element={<StandalonePage><VerifyEmail /></StandalonePage>} />
          <Route path="/unauthorized" element={<StandalonePage><Unauthorized /></StandalonePage>} />

          <Route path="/" element={<CustomerLayout />}>
            <Route index element={<Home />} />
            <Route path="shop" element={<Products />} />
            <Route path="shop/category/:id" element={<Products />} />
            <Route path="search" element={<SearchResults />} />
            <Route path="promotions" element={<Promotions />} />
            <Route path="products/:id" element={<ProductDetail />} />
            <Route path="products/:id/review" element={<WriteReview />} />
            <Route
              path="cart"
              element={
                <ProtectedRoute>
                  <Cart />
                </ProtectedRoute>
              }
            />
            <Route
              path="checkout"
              element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              }
            />
            <Route
              path="checkout/confirmation/:id"
              element={
                <ProtectedRoute>
                  <OrderConfirmation />
                </ProtectedRoute>
              }
            />
            <Route
              path="payment/:orderId"
              element={
                <ProtectedRoute>
                  <Payment />
                </ProtectedRoute>
              }
            />
            <Route
              path="checkout/payment/:orderId"
              element={
                <ProtectedRoute>
                  <Payment />
                </ProtectedRoute>
              }
            />
            <Route
              path="payment/result/:reference"
              element={
                <ProtectedRoute>
                  <PaymentResult />
                </ProtectedRoute>
              }
            />
            <Route
              path="customer/orders"
              element={
                <ProtectedRoute>
                  <Orders />
                </ProtectedRoute>
              }
            />
            <Route
              path="customer/orders/:id"
              element={
                <ProtectedRoute>
                  <OrderDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="customer/orders/:id/tracking"
              element={
                <ProtectedRoute>
                  <TrackOrder />
                </ProtectedRoute>
              }
            />
            <Route
              path="customer/addresses"
              element={
                <ProtectedRoute>
                  <Addresses />
                </ProtectedRoute>
              }
            />
            <Route
              path="customer/reviews"
              element={
                <ProtectedRoute>
                  <MyReviews />
                </ProtectedRoute>
              }
            />
            <Route
              path="customer/notifications"
              element={
                <ProtectedRoute>
                  <MyNotifications />
                </ProtectedRoute>
              }
            />
            <Route
              path="customer/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="customer/change-password"
              element={
                <ProtectedRoute>
                  <ChangePassword />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="brands" element={<AdminBrands />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="deliveries" element={<AdminDeliveries />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="refunds" element={<AdminRefunds />} />
            <Route path="promotions" element={<AdminPromotions />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="inventory" element={<AdminInventory />} />
            <Route path="stock-movements" element={<StockMovements />} />
            <Route path="low-stock" element={<LowStock />} />
            <Route path="out-of-stock" element={<OutOfStock />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="audit-logs" element={<AuditLogs />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="security/suspicious-activities" element={<SuspiciousActivities />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};

function App() {
  return (
    <CustomThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </CustomThemeProvider>
  );
}

export default App;
