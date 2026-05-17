'use client'
import { useState } from 'react'
import { AppData, FinancialGoal, GoalType } from '@/lib/types'
import AgentChat from './AgentChat'

const fmt = (n: number) => '$' + Math.round(n).toLocaleString()

const GOAL_TYPES: Record<GoalType, { label: string; icon: string; color: string }> = {
  savings: { label: 'Savings', icon: '💰', color: '#047857' },
  net_worth: { label: 'Net Worth', icon: '📈', color: '#1648c8' },
  credit_score: { label: 'Credit Score', icon: '⭐', color: '#6d28d9' },
  debt_payoff: { label: 'Debt Payoff', icon: '🎯', color: '#b91c1c' },
  investment: { label: 'Investment', icon: '📊', color: '#0369a1' },
  emergency_fund: { label: 'Emergency Fund', icon: '🛡️', color: '#b45309' },
  real_estate: { label: 'Real Estate', icon: '🏠', color: '#047857' },
}

const SUGGESTED: Array<{ name: string; type: GoalType; target: number; notes: string }> = [
  { name: 'Emergency Fund (6 months)', type: 'emergency_fund', target: 30000, notes: '6 months of living expenses as backup' },
  { name: 'Form LLC + Business Account', type: 'savings', target: 500, notes: 'Formation fees + first month business banking' },
  { name: 'First Credit Card (no annual fee)', type: 'credit_score', target: 700, notes: 'Build score to 700+ for premium cards' },
  { name: 'SEP-IRA Max Contribution', type: 'investment', target: 66000, notes: 'Max tax shelter for self-employed' },
  { name: 'First Real Estate Down Payment', type: 'real_estate', target: 50000, notes: '20% down on first investment property' },
  { name: 'Net Worth $100K', type: 'net_worth', target: 100000, notes: 'First major wealth milestone' },
]

export default function GoalsClient({ data }: { data: AppData }) {
  const [goals, setGoals] = useState<FinancialGoal[]>(data.goals)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name: '', type: 'savings' as GoalType, targetAmount: '', currentAmount: '', targetDate: '', notes: '' })
  const [saving, setSaving] = useState(false)

  const active = goals.filter(g => !g.completed)
  const completed = goals.filter(g => g.completed)
  const latest = data.statements[data.statements.length - 1]
  const monthlySavings = latest?.netSavings || 0

  const call = async (body: object) => {
    const res = await fetch('/api/goals', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const d = await res.json()
    setGoals(d.goals)
  }

  const add = async (g?: typeof SUGGESTED[0]) => {
    const f = g ? { name: g.name, type: g.type, targetAmount: String(g.target), currentAmount: '0', targetDate: '', notes: g.notes } : form
    if (!f.name || !f.targetAmount) return
    setSaving(true)
    await call({ action: 'add', goal: { ...f, targetAmount: parseFloat(f.targetAmount), currentAmount: parseFloat(f.currentAmount) || 0 } })
    setForm({ name: '', type: 'savings', targetAmount: '', currentAmount: '', targetDate: '', notes: '' })
    setShowAdd(false); setSaving(false)
  }

  const update = async (id: string, currentAmount: number) => {
    const goal = goals.find(g => g.id === id)
    if (!goal) return
    await call({ action: 'update', goal: { ...goal, currentAmount } })
  }

  const monthsToGoal = (goal: FinancialGoal) => {
    const remaining = goal.targetAmount - goal.currentAmount
    if (monthlySavings <= 0 || remaining <= 0) return null
    return Math.ceil(remaining / monthlySavings)
  }

  return (
    <div className="page">
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'1.5rem' }}>
        <div>
          <h1 className="page-title">Financial Goals</h1>
          <p className="page-sub">{active.length} active · {completed.length} completed · CLEO is tracking your progress</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAdd(v => !v)}>{showAdd ? 'Cancel' : '+ Add Goal'}</button>
      </div>

      {showAdd && (
        <div className="card" style={{ padding:'1.25rem', marginBottom:'1.25rem' }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:12 }}>New Goal</div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:10, marginBottom:10 }}>
            <div><div className="label" style={{ marginBottom:4 }}>Goal Name</div><input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name:e.target.value }))} placeholder="e.g. Emergency Fund" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Type</div>
              <select className="input" value={form.type} onChange={e => setForm(f => ({ ...f, type:e.target.value as GoalType }))}>
                {Object.entries(GOAL_TYPES).map(([k,v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
              </select>
            </div>
            <div><div className="label" style={{ marginBottom:4 }}>Target Amount ($)</div><input className="input" type="number" value={form.targetAmount} onChange={e => setForm(f => ({ ...f, targetAmount:e.target.value }))} placeholder="0" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Current Amount ($)</div><input className="input" type="number" value={form.currentAmount} onChange={e => setForm(f => ({ ...f, currentAmount:e.target.value }))} placeholder="0" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Target Date (optional)</div><input className="input" type="date" value={form.targetDate} onChange={e => setForm(f => ({ ...f, targetDate:e.target.value }))} /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Notes</div><input className="input" value={form.notes} onChange={e => setForm(f => ({ ...f, notes:e.target.value }))} placeholder="Optional" /></div>
          </div>
          <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
            <button className="btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
            <button className="btn-primary" onClick={() => add()} disabled={saving}>{saving?'Saving...':'Add Goal'}</button>
          </div>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'1fr 370px', gap:16, alignItems:'start' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {goals.length === 0 && (
            <div className="card" style={{ padding:'1.25rem' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
                <span className="badge badge-cleo">CLEO · Suggested Goals</span>
                <span style={{ fontSize:12, color:'var(--t3)' }}>Based on your situation — add what applies</span>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {SUGGESTED.map((s, i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 12px', borderRadius:'var(--r)', border:'1px solid var(--border)', background:'var(--off)' }}>
                    <span style={{ fontSize:20 }}>{GOAL_TYPES[s.type].icon}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:500 }}>{s.name}</div>
                      <div style={{ fontSize:11, color:'var(--t3)' }}>{s.notes}</div>
                    </div>
                    <span style={{ fontSize:13, fontWeight:600, fontFamily:'var(--mono)', color:'var(--t1)', marginRight:8 }}>{s.type==='credit_score'?s.target:fmt(s.target)}</span>
                    <button className="btn-ghost" style={{ fontSize:12, padding:'4px 12px' }} onClick={() => add(s)}>Add</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {active.length > 0 && (
            <div className="card" style={{ padding:'1.25rem' }}>
              <div className="section-title" style={{ marginBottom:12 }}>Active Goals</div>
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {active.map(goal => {
                  const pct = Math.min(100, goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount * 100) : 0)
                  const months = monthsToGoal(goal)
                  const meta = GOAL_TYPES[goal.type]
                  const isCreditScore = goal.type === 'credit_score'
                  return (
                    <div key={goal.id} style={{ background:'var(--off)', borderRadius:'var(--r)', padding:'1rem 1.15rem', border:'1px solid var(--border)' }}>
                      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:8 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <span style={{ fontSize:18 }}>{meta.icon}</span>
                          <div>
                            <div style={{ fontSize:13, fontWeight:600 }}>{goal.name}</div>
                            {goal.notes && <div style={{ fontSize:11, color:'var(--t3)' }}>{goal.notes}</div>}
                          </div>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          {months && <span style={{ fontSize:12, color:'var(--t3)' }}>~{months} months away</span>}
                          <button onClick={() => call({ action:'complete', id:goal.id })} style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20, border:'1px solid var(--cleo)', color:'var(--cleo)', background:'white', cursor:'pointer' }}>Mark Done</button>
                          <button onClick={() => call({ action:'delete', id:goal.id })} style={{ fontSize:11, color:'var(--t3)', background:'none', border:'none', cursor:'pointer' }}>✕</button>
                        </div>
                      </div>
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                        <div style={{ flex:1, height:8, background:'var(--border)', borderRadius:20, overflow:'hidden' }}>
                          <div style={{ height:'100%', width:`${pct}%`, background:meta.color, borderRadius:20, transition:'width .5s' }}/>
                        </div>
                        <span style={{ fontSize:12, fontFamily:'var(--mono)', color:'var(--t2)', flexShrink:0, fontWeight:600 }}>{Math.round(pct)}%</span>
                      </div>
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                        <span style={{ fontSize:12, color:'var(--t3)' }}>
                          {isCreditScore ? goal.currentAmount : fmt(goal.currentAmount)} / {isCreditScore ? goal.targetAmount : fmt(goal.targetAmount)}
                        </span>
                        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                          <span style={{ fontSize:12, color:'var(--t3)' }}>Update:</span>
                          <input type="number" defaultValue={goal.currentAmount} onBlur={e => update(goal.id, parseFloat(e.target.value)||0)} style={{ width:90, border:'1px solid var(--border)', borderRadius:'var(--r)', padding:'3px 8px', fontSize:12, background:'white' }} />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {completed.length > 0 && (
            <div className="card" style={{ padding:'1.25rem' }}>
              <div className="section-title" style={{ marginBottom:10 }}>✅ Completed Goals</div>
              {completed.map(goal => (
                <div key={goal.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 0', borderBottom:'1px solid var(--border)', opacity:.7 }}>
                  <span>{GOAL_TYPES[goal.type].icon}</span>
                  <span style={{ fontSize:13, color:'var(--t2)', flex:1, textDecoration:'line-through' }}>{goal.name}</span>
                  <span style={{ fontSize:12, fontFamily:'var(--mono)', color:'var(--success)', fontWeight:600 }}>{fmt(goal.targetAmount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ position:'sticky', top:76, overflow:'hidden' }}>
          <div style={{ padding:'.75rem', borderBottom:'1px solid var(--border)' }}>
            <span className="badge badge-cleo">CLEO · Wealth Builder</span>
          </div>
          <AgentChat agent="CLEO" height={520} />
        </div>
      </div>
    </div>
  )
}
