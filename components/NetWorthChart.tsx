'use client'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { NetWorthEntry } from '@/lib/types'

export default function NetWorthChart({ data }: { data: NetWorthEntry[] }) {
  const chartData = data.map(d => ({ name: `${d.month.slice(0,3)} ${d.year}`, netWorth: d.netWorth, assets: d.totalAssets }))
  const fmt = (v: number) => '$' + (Math.abs(v) >= 1000 ? (v/1000).toFixed(0)+'k' : v)
  return (
    <div className="card" style={{ padding:'1.25rem' }}>
      <div className="section-title" style={{ marginBottom:12 }}>Net Worth History</div>
      <div style={{ height:200 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top:4,right:4,bottom:0,left:0 }}>
            <defs>
              <linearGradient id="nw" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1648c8" stopOpacity={0.12}/>
                <stop offset="95%" stopColor="#1648c8" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="name" tick={{ fontSize:11,fill:'#7a8fa8' }} axisLine={false} tickLine={false}/>
            <YAxis tickFormatter={fmt} tick={{ fontSize:11,fill:'#7a8fa8' }} axisLine={false} tickLine={false} width={48}/>
            <Tooltip formatter={(v:number) => ['$'+v.toLocaleString(),'Net Worth']} contentStyle={{ fontSize:12,border:'1px solid var(--border)',borderRadius:8 }}/>
            <Area type="monotone" dataKey="netWorth" stroke="#1648c8" strokeWidth={2} fill="url(#nw)"/>
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
