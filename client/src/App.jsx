import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import AppLayout from './components/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/authProvider'
import AchievementsPage from './pages/AchievementsPage'
import DailyMissionsPage from './pages/DailyMissionsPage'
import LoginPage from './pages/LoginPage'
import ProfilePage from './pages/ProfilePage'
import QuestsPage from './pages/QuestsPage'
import RegisterPage from './pages/RegisterPage'
import SettingsPage from './pages/SettingsPage'

const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const StatisticsPage = lazy(() => import('./pages/StatisticsPage'))

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ style: { background: '#0f172a', color: '#f8fafc' } }} />
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Suspense fallback={<p className="text-slate-400">Loading dashboard…</p>}><DashboardPage /></Suspense>} />
              <Route path="/quests" element={<QuestsPage />} />
              <Route path="/missions" element={<DailyMissionsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/statistics" element={<Suspense fallback={<p className="text-slate-400">Loading statistics…</p>}><StatisticsPage /></Suspense>} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
