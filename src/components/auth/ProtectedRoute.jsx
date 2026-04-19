import { Navigate, useLocation } from 'react-router-dom'
import { MSG_PROTECTED_UNAVAILABLE } from '../../constants/clientCopy.js'
import { useAuth } from '../../hooks/useAuth.js'

export default function ProtectedRoute({ children }) {
  const { user, loading, isFirebaseConfigured } = useAuth()
  const location = useLocation()

  if (!isFirebaseConfigured) {
    return (
      <div className="rounded-2xl border border-amber-200/80 bg-amber-50/90 p-8 text-center text-stone-800 shadow-sm">
        <p>{MSG_PROTECTED_UNAVAILABLE}</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-stone-500">
        Завантаження…
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location }} />
  }

  return children
}
