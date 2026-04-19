import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'

/** Для /auth: якщо вже увійшли — на профіль */
export default function GuestRoute({ children }) {
  const { user, loading, isFirebaseConfigured } = useAuth()

  if (!isFirebaseConfigured) {
    return children
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-stone-500">
        Завантаження…
      </div>
    )
  }

  if (user) {
    return <Navigate to="/profile" replace />
  }

  return children
}
