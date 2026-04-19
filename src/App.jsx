import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminRoute from './components/auth/AdminRoute.jsx'
import GuestRoute from './components/auth/GuestRoute.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import SeedFirestoreOnLaunch from './components/SeedFirestoreOnLaunch.jsx'
import Layout from './components/layout/Layout'
import { AuthProvider } from './context/AuthContext.jsx'
import AdminPage from './pages/AdminPage'
import AuthPage from './pages/AuthPage'
import ContactPage from './pages/ContactPage'
import HomePage from './pages/HomePage'
import PortfolioPage from './pages/PortfolioPage'
import ProfilePage from './pages/ProfilePage'
import ServicesPage from './pages/ServicesPage'

export default function App() {
  return (
    <AuthProvider>
      <SeedFirestoreOnLaunch />
      <HashRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="services" element={<ServicesPage />} />
            <Route path="portfolio" element={<PortfolioPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route
              path="auth"
              element={
                <GuestRoute>
                  <AuthPage />
                </GuestRoute>
              }
            />
            <Route path="login" element={<Navigate to="/auth" replace />} />
            <Route
              path="register"
              element={<Navigate to="/auth?tab=register" replace />}
            />
            <Route
              path="profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin"
              element={
                <AdminRoute>
                  <AdminPage />
                </AdminRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </AuthProvider>
  )
}
