import { useEffect, useState } from 'react'
import { LockKeyhole, Trophy } from 'lucide-react'
import api from '../services/api'

function AchievementsPage() {
  const [achievements, setAchievements] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/stats/achievements')
      .then(({ data }) => setAchievements(data.achievements))
      .catch((requestError) => setError(requestError.response?.data?.error || 'Could not load achievements.'))
  }, [])

  if (error) return <p className="text-rose-300" role="alert">{error}</p>
  if (!achievements) return <p className="animate-pulse text-slate-400">Loading achievements…</p>

  return (
    <div className="space-y-7">
      <header><p className="text-sm text-amber-300">Milestones earned through your activity</p><h1 className="mt-2 text-3xl font-bold">Achievements</h1></header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {achievements.map((achievement) => (
          <article className={`rounded-2xl border p-6 ${achievement.unlocked ? 'border-amber-300/25 bg-amber-300/5' : 'border-white/10 bg-slate-900/60 opacity-70'}`} key={achievement.key}>
            <div className={`inline-flex rounded-xl p-3 ${achievement.unlocked ? 'bg-amber-300/10 text-amber-300' : 'bg-slate-800 text-slate-500'}`}>{achievement.unlocked ? <Trophy /> : <LockKeyhole />}</div>
            <h2 className="mt-5 text-lg font-semibold">{achievement.name}</h2>
            <p className="mt-2 min-h-10 text-sm text-slate-400">{achievement.description}</p>
            <p className="mt-5 text-xs text-slate-500">{achievement.unlocked ? `Unlocked ${new Date(achievement.unlockedAt).toLocaleDateString()}` : 'Not yet unlocked'}</p>
          </article>
        ))}
      </section>
    </div>
  )
}

export default AchievementsPage
