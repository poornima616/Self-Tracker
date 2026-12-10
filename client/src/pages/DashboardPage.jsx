import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../services/api'

function DashboardPage() {
  const [dashboard, setDashboard] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/stats/dashboard')
      .then(({ data }) => setDashboard(data))
      .catch((requestError) => setError(requestError.response?.data?.error || 'Could not load your dashboard.'))
  }, [])

  if (error) return <p className="rounded-2xl border border-rose-400/20 bg-rose-400/5 p-5 text-rose-200" role="alert">{error}</p>
  if (!dashboard) return <p className="animate-pulse text-slate-400">Loading your adventure…</p>

  const { player, quests, today, dailyMissions, recentQuests, attributes, achievements, weeklyXp, levelProgress } = dashboard

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-violet-300">Your journey continues</p>
          <h1 className="mt-2 text-3xl font-bold text-white">Welcome back, {player.username}</h1>
          <p className="mt-2 text-slate-400">Small steps today. Stronger hero tomorrow.</p>
        </div>
        <Link className="rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-400" to="/quests">
          View quests
        </Link>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Level', player.level, 'text-violet-300'],
          ['Total XP', player.totalXp, 'text-amber-300'],
          ['Current streak', `${player.streak.current} days`, 'text-orange-300'],
          ['Quests completed', player.totalQuestsCompleted, 'text-emerald-300'],
        ].map(([label, value, color]) => (
          <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-5" key={label}>
            <p className="text-sm text-slate-400">{label}</p>
            <p className={`mt-3 text-3xl font-bold ${color}`}>{value}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Level {player.level} progress</h2>
              <p className="mt-1 text-sm text-slate-400">{levelProgress.xpIntoLevel} / {levelProgress.xpForNextLevel} XP this level</p>
            </div>
            <span className="text-sm font-semibold text-amber-300">{levelProgress.xpRemaining} XP to go</span>
          </div>
          <div aria-label={`${levelProgress.progressPercent}% to next level`} className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-amber-300 transition-all" style={{ width: `${levelProgress.progressPercent}%` }} />
          </div>
          <div className="mt-8 h-56">
            <p className="mb-3 text-sm font-medium text-slate-300">XP earned in the last seven days</p>
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={weeklyXp}>
                <CartesianGrid stroke="#263044" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(value) => value.slice(5)} />
                <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 12 }} />
                <Bar dataKey="xp" fill="#a78bfa" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Today’s missions</h2>
            <Link className="text-sm text-violet-300 hover:text-white" to="/missions">See all</Link>
          </div>
          <div className="mt-5 space-y-4">
            {dailyMissions.map((mission) => (
              <div className="rounded-xl bg-slate-950/70 p-4" key={mission.id}>
                <div className="flex justify-between gap-3">
                  <p className="text-sm font-medium">{mission.name}</p>
                  <span className="text-xs text-amber-300">+{mission.rewardXp} XP</span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-slate-800">
                  <div className="h-2 rounded-full bg-violet-400" style={{ width: `${mission.progress / mission.goal * 100}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-500">{mission.claimed ? 'Claimed' : `${mission.progress} / ${mission.goal} complete`}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
          <h2 className="text-lg font-semibold">Character attributes</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {attributes.map(({ name, points }) => (
              <div className="rounded-xl bg-slate-950/70 p-4" key={name}>
                <p className="capitalize text-sm text-slate-400">{name}</p>
                <p className="mt-2 text-2xl font-semibold text-violet-200">{points}</p>
              </div>
            ))}
          </div>
        </article>
        <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
          <div className="flex justify-between">
            <h2 className="text-lg font-semibold">Recent quests</h2>
            <span className="text-sm text-slate-400">{quests.pending} pending</span>
          </div>
          {recentQuests.length ? (
            <ul className="mt-4 divide-y divide-white/5">
              {recentQuests.map((quest) => (
                <li className="flex items-center justify-between gap-3 py-3" key={quest._id}>
                  <div>
                    <p className="font-medium">{quest.title}</p>
                    <p className="mt-1 text-xs capitalize text-slate-500">{quest.difficulty} · {quest.attribute}</p>
                  </div>
                  <span className="text-sm text-amber-300">{quest.xpReward} XP</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-5 text-sm text-slate-400">No quests yet. Create your first quest to begin.</p>}
          {achievements.length > 0 && (
            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="text-xs uppercase tracking-wider text-amber-300">Recent achievement</p>
              <p className="mt-2 font-medium">{achievements[0].name}</p>
            </div>
          )}
          <p className="mt-4 text-xs text-slate-500">{today.questsCompleted} quests completed today</p>
        </article>
      </section>
    </div>
  )
}

export default DashboardPage
