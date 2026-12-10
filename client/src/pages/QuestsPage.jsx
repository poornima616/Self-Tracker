import { useCallback, useEffect, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/authContext'
import api from '../services/api'

const emptyForm = { title: '', description: '', difficulty: 'easy', attribute: 'discipline', dueDate: '' }
const difficulties = ['easy', 'medium', 'hard', 'epic']
const attributes = ['strength', 'intelligence', 'discipline', 'creativity', 'focus']

function QuestsPage() {
  const { refreshUser } = useAuth()
  const [quests, setQuests] = useState([])
  const [filters, setFilters] = useState({ status: '', difficulty: '', attribute: '', search: '', sortBy: 'createdAt', order: 'desc' })
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadQuests = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value))
      const { data } = await api.get('/quests', { params })
      setQuests(data.quests)
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not load quests.')
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    let active = true
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value))

    api.get('/quests', { params })
      .then(({ data }) => {
        if (active) {
          setQuests(data.quests)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.error || 'Could not load quests.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [filters])

  function updateForm(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function saveQuest(event) {
    event.preventDefault()
    const body = { ...form, dueDate: form.dueDate || null }
    try {
      if (editingId) {
        await api.patch(`/quests/${editingId}`, body)
        toast.success('Quest updated.')
      } else {
        await api.post('/quests', body)
        toast.success('Quest created.')
      }
      setForm(emptyForm)
      setEditingId('')
      setShowForm(false)
      await loadQuests()
    } catch (requestError) {
      toast.error(requestError.response?.data?.error || 'Unable to save this quest.')
    }
  }

  function beginEdit(quest) {
    setEditingId(quest._id)
    setForm({
      title: quest.title,
      description: quest.description || '',
      difficulty: quest.difficulty,
      attribute: quest.attribute,
      dueDate: quest.dueDate ? new Date(quest.dueDate).toISOString().slice(0, 10) : '',
    })
    setShowForm(true)
  }

  async function completeQuest(id) {
    try {
      const { data } = await api.post(`/quests/${id}/complete`)
      toast.success(`Quest complete! +${data.quest.xpReward} XP`)
      data.unlockedAchievements.forEach(({ name }) => toast.success(`Achievement unlocked: ${name}`))
      await Promise.all([loadQuests(), refreshUser()])
    } catch (requestError) {
      toast.error(requestError.response?.data?.error || 'Unable to complete quest.')
    }
  }

  async function deleteQuest(id) {
    try {
      await api.delete(`/quests/${id}`)
      toast.success('Quest deleted.')
      await loadQuests()
    } catch (requestError) {
      toast.error(requestError.response?.data?.error || 'Unable to delete quest.')
    }
  }

  function startCreate() {
    setEditingId('')
    setForm(emptyForm)
    setShowForm(true)
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm text-violet-300">Your adventure list</p><h1 className="mt-2 text-3xl font-bold">My Quests</h1></div>
        <button className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold hover:bg-violet-400" onClick={startCreate} type="button"><Plus size={17} /> New quest</button>
      </header>

      <section className="grid gap-3 rounded-2xl border border-white/10 bg-slate-900/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative sm:col-span-2 lg:col-span-1">
          <Search className="absolute left-3 top-3 text-slate-500" size={16} />
          <input aria-label="Search quests" className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm" onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Search title…" value={filters.search} />
        </label>
        {[
          ['status', ['pending', 'completed']],
          ['difficulty', difficulties],
          ['attribute', attributes],
        ].map(([name, values]) => (
          <select aria-label={`Filter by ${name}`} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm capitalize" key={name} onChange={(event) => setFilters({ ...filters, [name]: event.target.value })} value={filters[name]}>
            <option value="">All {name}s</option>
            {values.map((value) => <option className="capitalize" key={value} value={value}>{value}</option>)}
          </select>
        ))}
        <select
          aria-label="Sort quests"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm"
          onChange={(event) => {
            const [sortBy, order] = event.target.value.split(':')
            setFilters({ ...filters, sortBy, order })
          }}
          value={`${filters.sortBy}:${filters.order}`}
        >
          <option value="createdAt:desc">Newest first</option>
          <option value="createdAt:asc">Oldest first</option>
          <option value="dueDate:asc">Due date soonest</option>
          <option value="dueDate:desc">Due date latest</option>
        </select>
      </section>

      {showForm && (
        <form className="rounded-2xl border border-violet-400/20 bg-slate-900 p-5 sm:p-6" onSubmit={saveQuest}>
          <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-semibold">{editingId ? 'Edit quest' : 'Create a quest'}</h2><button aria-label="Close form" className="text-slate-400 hover:text-white" onClick={() => setShowForm(false)} type="button"><X size={19} /></button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm text-slate-300">Title<input className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5" maxLength="100" onChange={updateForm} required name="title" value={form.title} /></label>
            <label className="text-sm text-slate-300">Due date<input className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5" onChange={updateForm} name="dueDate" type="date" value={form.dueDate} /></label>
            <label className="text-sm text-slate-300">Difficulty<select className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 capitalize" name="difficulty" onChange={updateForm} value={form.difficulty}>{difficulties.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
            <label className="text-sm text-slate-300">Attribute<select className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 capitalize" name="attribute" onChange={updateForm} value={form.attribute}>{attributes.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
            <label className="text-sm text-slate-300 sm:col-span-2">Description<textarea className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5" maxLength="1000" name="description" onChange={updateForm} rows="3" value={form.description} /></label>
          </div>
          <button className="mt-5 rounded-xl bg-violet-500 px-5 py-2.5 text-sm font-semibold hover:bg-violet-400" type="submit">{editingId ? 'Save changes' : 'Create quest'}</button>
        </form>
      )}

      {error && <p className="text-rose-300" role="alert">{error}</p>}
      {loading ? <p className="animate-pulse text-slate-400">Loading quests…</p> : quests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 p-12 text-center"><p className="text-lg font-medium">No quests match your search</p><p className="mt-2 text-sm text-slate-400">Create a quest to get your next win.</p></div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {quests.map((quest) => (
            <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-5" key={quest._id}>
              <div className="flex items-start justify-between gap-3">
                <div><h2 className="font-semibold text-white">{quest.title}</h2><p className="mt-2 text-sm text-slate-400">{quest.description || 'No description'}</p></div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs capitalize ${quest.status === 'completed' ? 'bg-emerald-400/10 text-emerald-300' : 'bg-violet-400/10 text-violet-200'}`}>{quest.status}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-slate-800 px-3 py-1 capitalize text-slate-300">{quest.difficulty}</span>
                <span className="rounded-full bg-slate-800 px-3 py-1 capitalize text-slate-300">{quest.attribute}</span>
                <span className="rounded-full bg-amber-300/10 px-3 py-1 text-amber-300">{quest.xpReward} XP · +{quest.attributePoints}</span>
              </div>
              {quest.status === 'pending' && <div className="mt-5 flex gap-2"><button className="rounded-lg bg-emerald-500/15 px-3 py-2 text-sm text-emerald-300 hover:bg-emerald-500/25" onClick={() => completeQuest(quest._id)} type="button">Complete</button><button className="rounded-lg bg-white/5 px-3 py-2 text-sm text-slate-300 hover:bg-white/10" onClick={() => beginEdit(quest)} type="button">Edit</button><button className="rounded-lg px-3 py-2 text-sm text-rose-300 hover:bg-rose-400/10" onClick={() => deleteQuest(quest._id)} type="button">Delete</button></div>}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default QuestsPage
