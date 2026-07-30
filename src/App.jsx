import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CartProvider } from './context/CartContext'

// Auth pages
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'

// User pages
import ServicesPage from './pages/user/ServicesPage'
import CartPage from './pages/user/CartPage'
import CheckoutPage from './pages/user/CheckoutPage'
import MyBookingsPage from './pages/user/MyBookingsPage'
import BookingDetailPage from './pages/user/BookingDetailPage'
import ProfilePage from './pages/user/ProfilePage'

// Technician pages
import TechLeadsPage from './pages/technician/TechLeadsPage'
import TechBookingsPage from './pages/technician/TechBookingsPage'
import TechBookingDetailPage from './pages/technician/TechBookingDetailPage'

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminServices from './pages/admin/AdminServices'
import AdminTechnicians from './pages/admin/AdminTechnicians'
import AdminBookings from './pages/admin/AdminBookings'
import AdminUsers from './pages/admin/AdminUsers'

// Layout
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

const AppLayout = ({ children, sidebar }) => {
  const { user } = useAuth()
  if (!user) return children
  if (sidebar) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <div style={{ flex: 1, overflow: 'auto' }}>
          <Navbar />
          <main style={{ padding: '24px' }}>{children}</main>
        </div>
      </div>
    )
  }
  return (
    <div>
      <Navbar />
      <main>{children}</main>
    </div>
  )
}

const RoleRouter = () => {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" />
  if (user.role === 'superadmin') return <Navigate to="/admin" />
  if (user.role === 'technician') return <Navigate to="/tech/leads" />
  return <Navigate to="/services" />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
          <Routes>
            {/* Public */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/" element={<ProtectedRoute><RoleRouter /></ProtectedRoute>} />

            {/* User routes */}
            <Route path="/services" element={
              <ProtectedRoute roles={['user']}>
                <AppLayout><ServicesPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/cart" element={
              <ProtectedRoute roles={['user']}>
                <AppLayout><CartPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/checkout" element={
              <ProtectedRoute roles={['user']}>
                <AppLayout><CheckoutPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/my-bookings" element={
              <ProtectedRoute roles={['user']}>
                <AppLayout><MyBookingsPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/bookings/:id" element={
              <ProtectedRoute roles={['user']}>
                <AppLayout><BookingDetailPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <AppLayout><ProfilePage /></AppLayout>
              </ProtectedRoute>
            } />

            {/* Technician routes */}
            <Route path="/tech/leads" element={
              <ProtectedRoute roles={['technician']}>
                <AppLayout sidebar><TechLeadsPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/tech/bookings" element={
              <ProtectedRoute roles={['technician']}>
                <AppLayout sidebar><TechBookingsPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/tech/bookings/:id" element={
              <ProtectedRoute roles={['technician']}>
                <AppLayout sidebar><TechBookingDetailPage /></AppLayout>
              </ProtectedRoute>
            } />

            {/* Admin routes */}
            <Route path="/admin" element={
              <ProtectedRoute roles={['superadmin']}>
                <AppLayout sidebar><AdminDashboard /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/services" element={
              <ProtectedRoute roles={['superadmin']}>
                <AppLayout sidebar><AdminServices /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/technicians" element={
              <ProtectedRoute roles={['superadmin']}>
                <AppLayout sidebar><AdminTechnicians /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/bookings" element={
              <ProtectedRoute roles={['superadmin']}>
                <AppLayout sidebar><AdminBookings /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute roles={['superadmin']}>
                <AppLayout sidebar><AdminUsers /></AppLayout>
              </ProtectedRoute>
            } />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
