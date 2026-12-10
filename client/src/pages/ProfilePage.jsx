import { useEffect, useState } from 'react'
import api from '../services/api'

function ProfilePage() {
  const [player, setPlayer] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/player/profile')
      .then(({ data }) => setPlayer(data.player))
      .catch((requestError) => setError(requestError.response?.data?.error || 'Could not load character profile.'))
  }, [])

  if (error) return <p className="text-rose-300" role="alert">{error}</p>
  if (!player) return <p className="animate-pulse text-slate-400">Loading character…</p>

  return (
    <div className="space-y-7">
      <header><p className="text-sm text-violet-300">Your real-life hero</p><h1 className="mt-2 text-3xl font-bold">Character Profile</h1></header>
      <section className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-950/60 to-slate-900 p-7">
        <p className="text-sm text-slate-400">Adventurer</p><h2 className="mt-2 text-3xl font-bold">{player.username}</h2>
        <div className="mt-5 flex flex-wrap gap-6"><p><span className="text-amber-300">{player.totalXp} XP</span><span className="ml-2 text-slate-500">Total</span></p><p><span className="text-violet-200">Level {player.level}</span></p><p><span className="text-orange-300">{player.streak.current} days</span><span className="ml-2 text-slate-500">Streak</span></p><p><span className="text-slate-100">{player.streak.longest} days</span><span className="ml-2 text-slate-500">Best streak</span></p></div>
        <p className="mt-4 text-sm text-slate-400">{player.totalQuestsCompleted} quests completed</p>
        <div className="mt-5 h-2 rounded-full bg-slate-800"><div className="h-2 rounded-full bg-gradient-to-r from-violet-400 to-amber-300" style={{ width: `${player.xpProgress.progressPercent}%` }} /></div>
        <p className="mt-2 text-xs text-slate-500">{player.xpProgress.xpRemaining} XP until the next level</p>
      </section>
      <section><h2 className="mb-4 text-lg font-semibold">Attributes</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{Object.entries(player.attributes).map(([name, points]) => <article className="rounded-xl border border-white/10 bg-slate-900 p-5" key={name}><p className="capitalize text-sm text-slate-400">{name}</p><p className="mt-3 text-3xl font-bold text-violet-200">{points}</p></article>)}</div></section>
    </div>
  )
}

export default ProfilePage
