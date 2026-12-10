import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/authContext'

function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await register(form)
      navigate('/dashboard')
    } catch (requestError) {
      setError(
        requestError.response?.data?.details?.[0]?.message ||
          requestError.response?.data?.error ||
          'Unable to create your account.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-violet-400/20 bg-slate-900 p-8 shadow-2xl shadow-violet-950/30">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-violet-300">
          Self Tracker
        </p>
        <h1 className="text-3xl font-bold text-white">Create your hero</h1>
        <p className="mt-2 text-sm text-slate-400">Start building better habits, one quest at a time.</p>
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          {[
            ['username', 'Username', 'text'],
            ['email', 'Email', 'email'],
            ['password', 'Password', 'password'],
            ['confirmPassword', 'Confirm password', 'password'],
          ].map(([name, label, type]) => (
            <label className="block text-sm text-slate-300" key={name}>
              {label}
              <input
                autoComplete={name === 'username' ? 'username' : name === 'email' ? 'email' : 'new-password'}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-violet-400"
                maxLength={name === 'username' ? 24 : undefined}
                minLength={name === 'username' ? 3 : name.includes('password') ? 8 : undefined}
                name={name}
                onChange={updateField}
                required
                type={type}
                value={form[name]}
              />
            </label>
          ))}
          {error && <p className="text-sm text-rose-300" role="alert">{error}</p>}
          <button
            className="w-full rounded-xl bg-violet-500 px-4 py-3 font-semibold text-white transition hover:bg-violet-400 disabled:opacity-60"
            disabled={submitting}
            type="submit"
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">
          Already registered? <Link className="text-violet-300 hover:text-white" to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  )
}

export default RegisterPage
