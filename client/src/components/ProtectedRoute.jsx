import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/authContext'

function ProtectedRoute() {
  const { user, loading, authError } = useAuth()

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center text-slate-300">
        Checking your session…
      </main>
    )
  }

  if (authError) {
    return (
      <main className="grid min-h-screen place-items-center px-6 text-center text-rose-300">
        <p>{authError} Start the backend and refresh this page.</p>
      </main>
    )
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />
}

export default ProtectedRoute
