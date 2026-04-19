import { useAuth } from '../../hooks/useAuth.js'
import { USER_ROLES } from '../../firebase/schema.js'
import ProtectedRoute from './ProtectedRoute.jsx'

export default function AdminRoute({ children }) {
  return (
    <ProtectedRoute>
      <AdminGate>{children}</AdminGate>
    </ProtectedRoute>
  )
}

function AdminGate({ children }) {
  const { profile } = useAuth()

  if (profile?.role !== USER_ROLES.admin) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-semibold text-stone-900">Немає доступу</h1>
        <p className="mt-2 text-stone-600">
          Панель адміністратора доступна лише для облікових записів з роллю{' '}
          <span className="font-mono text-sm">admin</span> у колекції{' '}
          <span className="font-mono text-sm">users</span> у Firestore.
        </p>
      </div>
    )
  }

  return children
}
