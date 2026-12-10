import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Radar, RadarChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../services/api'

function StatisticsPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/stats')
      .then(({ data: result }) => setData(result))
      .catch((requestError) => setError(requestError.response?.data?.error || 'Could not load statistics.'))
  }, [])

  if (error) return <p className="text-rose-300" role="alert">{error}</p>
  if (!data) return <p className="animate-pulse text-slate-400">Loading statistics…</p>

  return (
    <div className="space-y-7">
      <header><p className="text-sm text-violet-300">Your progress, backed by your activity</p><h1 className="mt-2 text-3xl font-bold">Statistics</h1></header>
      <section className="grid gap-4 sm:grid-cols-3">
        {[['All quests', data.quests.total], ['Completed', data.quests.completed], ['Pending', data.quests.pending]].map(([label, value]) => <article className="rounded-2xl border border-white/10 bg-slate-900 p-5" key={label}><p className="text-sm text-slate-400">{label}</p><p className="mt-3 text-3xl font-bold text-violet-200">{value}</p></article>)}
      </section>
      <section className="grid gap-5 lg:grid-cols-2">
        <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-5"><h2 className="font-semibold">XP by day</h2>{data.activity.some(({ xpEarned }) => xpEarned > 0) ? <div className="mt-5 h-72"><ResponsiveContainer height="100%" width="100%"><BarChart data={data.activity}><CartesianGrid stroke="#263044" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(value) => value.slice(5)} /><YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} /><Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 12 }} /><Bar dataKey="xpEarned" fill="#a78bfa" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div> : <p className="py-16 text-center text-sm text-slate-400">Complete a quest to see your XP history.</p>}</article>
        <article className="rounded-2xl border border-white/10 bg-slate-900/70 p-5"><h2 className="font-semibold">Attribute balance</h2>{data.attributes.some(({ points }) => points > 0) ? <div className="mt-4 h-72"><ResponsiveContainer height="100%" width="100%"><RadarChart data={data.attributes}><PolarGrid stroke="#334155" /><PolarAngleAxis dataKey="name" tick={{ fill: '#cbd5e1', fontSize: 11, textAnchor: 'middle' }} /><PolarRadiusAxis tick={{ fill: '#64748b', fontSize: 10 }} /><Radar dataKey="points" fill="#8b5cf6" fillOpacity={0.45} stroke="#c4b5fd" /></RadarChart></ResponsiveContainer></div> : <p className="py-16 text-center text-sm text-slate-400">Train an attribute by completing a quest.</p>}</article>
      </section>
      <p className="text-sm text-slate-500">{data.achievements.filter(({ unlocked }) => unlocked).length} of {data.achievements.length} achievements unlocked.</p>
    </div>
  )
}

export default StatisticsPage
