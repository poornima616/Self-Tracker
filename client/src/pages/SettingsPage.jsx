import { useAuth } from '../context/authContext'

function SettingsPage() {
  const { user } = useAuth()
  return (
    <div className="space-y-7">
      <header><p className="text-sm text-violet-300">Account information</p><h1 className="mt-2 text-3xl font-bold">Settings</h1></header>
      <section className="max-w-2xl rounded-2xl border border-white/10 bg-slate-900/70 p-6">
        <h2 className="font-semibold">Your account</h2>
        <dl className="mt-5 space-y-4 text-sm"><div><dt className="text-slate-500">Username</dt><dd className="mt-1">{user.username}</dd></div><div><dt className="text-slate-500">Email</dt><dd className="mt-1">{user.email}</dd></div><div><dt className="text-slate-500">Account created</dt><dd className="mt-1">{new Date(user.createdAt).toLocaleDateString()}</dd></div></dl>
        <p className="mt-6 border-t border-white/10 pt-5 text-xs text-slate-500">Account editing and password changes are not enabled in this MVP.</p>
      </section>
    </div>
  )
}

export default SettingsPage
