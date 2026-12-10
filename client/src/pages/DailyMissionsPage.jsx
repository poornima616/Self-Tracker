import { useEffect, useState } from 'react'
import { CheckCircle2, Circle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/authContext'
import api from '../services/api'

function DailyMissionsPage() {
  const { refreshUser } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  async function loadMissions() {
    try {
      const { data: result } = await api.get('/daily-missions')
      setData(result)
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not load today’s missions.')
    }
  }

  useEffect(() => {
    let active = true
    api.get('/daily-missions')
      .then(({ data: result }) => {
        if (active) setData(result)
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.error || 'Could not load today’s missions.')
      })
    return () => { active = false }
  }, [])

  async function claim(id) {
    try {
      const { data: result } = await api.post(`/daily-missions/${id}/claim`)
      toast.success(`Mission claimed! +${result.mission.rewardXp} XP`)
      result.unlockedAchievements.forEach(({ name }) => toast.success(`Achievement unlocked: ${name}`))
      await Promise.all([loadMissions(), refreshUser()])
    } catch (requestError) {
      toast.error(requestError.response?.data?.error || 'Unable to claim mission.')
    }
  }

  return (
    <div className="space-y-7">
      <header><p className="text-sm text-violet-300">Fresh objectives, every UTC day</p><h1 className="mt-2 text-3xl font-bold">Daily Missions</h1><p className="mt-2 text-slate-400">Progress is recorded from your completed quests.</p></header>
      {error && <p className="text-rose-300" role="alert">{error}</p>}
      {!data ? <p className="animate-pulse text-slate-400">Loading missions…</p> : (
        <>
          <p className="text-sm text-slate-500">Daily reset: UTC · {data.date}</p>
          <section className="grid gap-4 lg:grid-cols-3">
            {data.missions.map((mission) => (
              <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-6" key={mission.id}>
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-violet-400/10 p-3 text-violet-200">{mission.completed ? <CheckCircle2 /> : <Circle />}</div>
                  <span className="text-sm font-semibold text-amber-300">+{mission.rewardXp} XP</span>
                </div>
                <h2 className="mt-5 text-lg font-semibold">{mission.name}</h2>
                <p className="mt-2 min-h-10 text-sm text-slate-400">
                  {mission.id === 'daily_warm_up' && 'Complete one quest today.'}
                  {mission.id === 'attribute_explorer' && 'Train two different attributes today.'}
                  {mission.id === 'daily_trio' && 'Complete three quests today.'}
                </p>
                <div className="mt-5 h-2 rounded-full bg-slate-800"><div className="h-2 rounded-full bg-violet-400 transition-all" style={{ width: `${mission.progress / mission.goal * 100}%` }} /></div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500"><span>{mission.progress} / {mission.goal} complete</span><span>{mission.claimed ? 'Claimed' : ''}</span></div>
                <button className="mt-5 w-full rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold hover:bg-violet-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500" disabled={!mission.completed || mission.claimed} onClick={() => claim(mission.id)} type="button">
                  {mission.claimed ? 'Reward claimed' : mission.completed ? 'Claim reward' : 'In progress'}
                </button>
              </article>
            ))}
          </section>
        </>
      )}
    </div>
  )
}

export default DailyMissionsPage
