import {
  BarChart3,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  Medal,
  Settings,
  Shield,
  Swords,
} from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/authContext'

const navigation = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/quests', label: 'My Quests', icon: Swords },
  { to: '/missions', label: 'Daily Missions', icon: CheckSquare },
  { to: '/profile', label: 'Character', icon: Shield },
  { to: '/achievements', label: 'Achievements', icon: Medal },
  { to: '/statistics', label: 'Statistics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
]

function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await logout()
      navigate('/login')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to log out. Try again.')
    }
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
      isActive
        ? 'bg-violet-500/15 font-semibold text-violet-200'
        : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`

  return (
    <div className="min-h-screen bg-[#080b16] text-slate-100 md:flex">
      <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-slate-950/80 p-5 md:flex md:flex-col">
        <div className="mb-10 px-2">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-violet-300">Self Tracker</p>
          <p className="mt-2 text-xs text-slate-500">Level Up Your Real Life.</p>
        </div>
        <nav className="space-y-1">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink className={linkClass} key={to} to={to}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="truncate font-medium text-white">{user?.username}</p>
          <p className="mt-1 text-xs text-amber-300">Level {user?.level} · {user?.totalXp} XP</p>
          <button className="mt-4 flex items-center gap-2 text-sm text-slate-400 hover:text-white" onClick={handleLogout} type="button">
            <LogOut size={16} /> Log out
          </button>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 border-b border-white/10 bg-[#080b16]/95 px-4 py-3 backdrop-blur md:hidden">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold uppercase tracking-wider text-violet-300">Self Tracker</p>
            <button aria-label="Log out" className="rounded-lg p-2 text-slate-400" onClick={handleLogout} type="button">
              <LogOut size={18} />
            </button>
          </div>
          <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {navigation.map(({ to, label, icon: Icon }) => (
              <NavLink className={({ isActive }) => `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs ${isActive ? 'bg-violet-500/20 text-violet-200' : 'text-slate-400'}`} key={to} to={to}>
                <Icon size={15} />{label}
              </NavLink>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
