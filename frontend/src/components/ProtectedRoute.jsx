import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, role }) {
  const { user, isAuthenticated } = useAuth()
  const loc = useLocation()

  if (!isAuthenticated || !user) {
    return <Navigate to="/" state={{ from: loc }} replace />
  }
  if (role && user.role !== role) {
    return <Navigate to="/" replace />
  }
  return children
}
