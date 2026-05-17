'use client'
import { useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { AppData, PortfolioPosition, PositionType, Liability } from '@/lib/types'

const fmt = (n: number) => '$' + Math.round(n).toLocaleString()

const TYPE_COLORS: Record<PositionType, string> = {
  trading: '#1648c8', stocks: '#2f66f0', crypto: '#6d28d9',
  real_estate: '#047857', cash: '#0369a1', retirement: '#b45309', other: '#6b7280',
}
const TYPE_LABELS: Record<PositionType, string> = {
  trading: 'Trading / Prop Firm', stocks: 'Stocks', crypto: 'Crypto',
  real_estate: 'Real Estate', cash: 'Cash / HYSA', retirement: 'Retirement / SEP-IRA', other: 'Other',
}
const LIAB_LABELS: Record<string, string> = {
  credit_card: 'Credit Card', auto: 'Auto Loan', student_loan: 'Student Loan',
  personal_loan: 'Personal Loan', mortgage: 'Mortgage', other: 'Other',
}

export default function PortfolioClient({ data }: { data: AppData }) {
  const [positions, setPositions] = useState<PortfolioPosition[]>(data.portfolio)
  const [liabilities, setLiabilities] = useState<Liability[]>(data.liabilities)
  const [showAddPos, setShowAddPos] = useState(false)
  const [showAddLiab, setShowAddLiab] = useState(false)
  const [posForm, setPosForm] = useState({ name: '', type: 'trading' as PositionType, value: '', costBasis: '', notes: '' })
  const [liabForm, setLiabForm] = useState({ name: '', type: 'credit_card', balance: '', interestRate: '', minimumPayment: '', notes: '' })
  const [saving, setSaving] = useState(false)

  const totalAssets = positions.reduce((s, p) => s + p.value, 0)
  const totalLiab = liabilities.reduce((s, l) => s + l.balance, 0)
  const netWorth = totalAssets - totalLiab

  const byType = Object.entries(
    positions.reduce((acc, p) => { acc[p.type] = (acc[p.type] || 0) + p.value; return acc }, {} as Record<string, number>)
  ).map(([type, value]) => ({ name: TYPE_LABELS[type as PositionType] || type, value, type }))

  const callPortfolio = async (body: object) => {
    const res = await fetch('/api/portfolio', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const d = await res.json()
    setPositions(d.portfolio)
  }

  const callCredit = async (body: object) => {
    const res = await fetch('/api/credit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const d = await res.json()
    setLiabilities(d.liabilities)
  }

  const addPosition = async () => {
    if (!posForm.name || !posForm.value) return
    setSaving(true)
    await callPortfolio({ action: 'add', position: { ...posForm, value: parseFloat(posForm.value), costBasis: parseFloat(posForm.costBasis) || undefined } })
    setPosForm({ name: '', type: 'trading', value: '', costBasis: '', notes: '' })
    setShowAddPos(false); setSaving(false)
  }

  const addLiability = async () => {
    if (!liabForm.name || !liabForm.balance) return
    setSaving(true)
    await callCredit({ action: 'add_liability', liability: { ...liabForm, balance: parseFloat(liabForm.balance), interestRate: parseFloat(liabForm.interestRate) || 0, minimumPayment: parseFloat(liabForm.minimumPayment) || 0 } })
    setLiabForm({ name: '', type: 'credit_card', balance: '', interestRate: '', minimumPayment: '', notes: '' })
    setShowAddLiab(false); setSaving(false)
  }

  return (
    <div className="page">
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'1.5rem' }}>
        <div>
          <h1 className="page-title">Portfolio & Net Worth</h1>
          <p className="page-sub">Assets: <strong>{fmt(totalAssets)}</strong> · Liabilities: <strong style={{ color:'var(--danger)' }}>{fmt(totalLiab)}</strong> · Net Worth: <strong style={{ color:netWorth>=0?'var(--success)':'var(--danger)' }}>{fmt(netWorth)}</strong></p>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn-ghost" onClick={() => setShowAddLiab(v => !v)}>+ Add Liability</button>
          <button className="btn-primary" onClick={() => setShowAddPos(v => !v)}>+ Add Position</button>
        </div>
      </div>

      {showAddPos && (
        <div className="card" style={{ padding:'1.25rem', marginBottom:'1.25rem' }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:12 }}>Add Position</div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:10, marginBottom:10 }}>
            <div><div className="label" style={{ marginBottom:4 }}>Name</div><input className="input" value={posForm.name} onChange={e => setPosForm(f => ({ ...f, name:e.target.value }))} placeholder="e.g. APEX Account" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Type</div>
              <select className="input" value={posForm.type} onChange={e => setPosForm(f => ({ ...f, type:e.target.value as PositionType }))}>
                {Object.entries(TYPE_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div><div className="label" style={{ marginBottom:4 }}>Current Value ($)</div><input className="input" type="number" value={posForm.value} onChange={e => setPosForm(f => ({ ...f, value:e.target.value }))} placeholder="0" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Cost Basis ($) — optional</div><input className="input" type="number" value={posForm.costBasis} onChange={e => setPosForm(f => ({ ...f, costBasis:e.target.value }))} placeholder="0" /></div>
          </div>
          <input className="input" value={posForm.notes} onChange={e => setPosForm(f => ({ ...f, notes:e.target.value }))} placeholder="Notes (optional)" style={{ marginBottom:10 }} />
          <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
            <button className="btn-ghost" onClick={() => setShowAddPos(false)}>Cancel</button>
            <button className="btn-primary" onClick={addPosition} disabled={saving}>{saving?'Adding...':'Add Position'}</button>
          </div>
        </div>
      )}

      {showAddLiab && (
        <div className="card" style={{ padding:'1.25rem', marginBottom:'1.25rem', borderLeft:'3px solid var(--danger)' }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:12 }}>Add Liability</div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:10, marginBottom:10 }}>
            <div><div className="label" style={{ marginBottom:4 }}>Name</div><input className="input" value={liabForm.name} onChange={e => setLiabForm(f => ({ ...f, name:e.target.value }))} placeholder="e.g. Chase Credit Card" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Type</div>
              <select className="input" value={liabForm.type} onChange={e => setLiabForm(f => ({ ...f, type:e.target.value }))}>
                {Object.entries(LIAB_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div><div className="label" style={{ marginBottom:4 }}>Balance ($)</div><input className="input" type="number" value={liabForm.balance} onChange={e => setLiabForm(f => ({ ...f, balance:e.target.value }))} placeholder="0" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Interest Rate (%)</div><input className="input" type="number" value={liabForm.interestRate} onChange={e => setLiabForm(f => ({ ...f, interestRate:e.target.value }))} placeholder="0" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Min Payment ($)</div><input className="input" type="number" value={liabForm.minimumPayment} onChange={e => setLiabForm(f => ({ ...f, minimumPayment:e.target.value }))} placeholder="0" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Notes</div><input className="input" value={liabForm.notes} onChange={e => setLiabForm(f => ({ ...f, notes:e.target.value }))} placeholder="Optional" /></div>
          </div>
          <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
            <button className="btn-ghost" onClick={() => setShowAddLiab(false)}>Cancel</button>
            <button className="btn-primary" onClick={addLiability} disabled={saving}>{saving?'Adding...':'Add Liability'}</button>
          </div>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:16, alignItems:'start' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div className="card" style={{ overflow:'hidden' }}>
            <div style={{ padding:'1rem 1.25rem', borderBottom:'1px solid var(--border)' }}><div className="section-title">Positions</div></div>
            {positions.length === 0 ? (
              <div style={{ padding:'2rem', textAlign:'center', color:'var(--t3)', fontSize:13 }}>No positions yet. Add your trading accounts, cash, and investments.</div>
            ) : (
              <table style={{ width:'100%', borderCollapse:'collapse' }}>
                <thead><tr>
                  {['Name','Type','Value','Gain/Loss',''].map(h => <th key={h} style={{ fontSize:11, fontWeight:600, letterSpacing:'.06em', color:'var(--t3)', textTransform:'uppercase', padding:'9px 14px', textAlign:'left', borderBottom:'1px solid var(--border)' }}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {positions.map(p => {
                    const gl = p.costBasis ? p.value - p.costBasis : null
                    const glPct = p.costBasis ? ((p.value - p.costBasis)/p.costBasis*100).toFixed(1) : null
                    return (
                      <tr key={p.id}>
                        <td style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)' }}>
                          <div style={{ fontSize:13, fontWeight:500 }}>{p.name}</div>
                          {p.notes && <div style={{ fontSize:11, color:'var(--t3)' }}>{p.notes}</div>}
                        </td>
                        <td style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)' }}>
                          <span style={{ fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:20, background:TYPE_COLORS[p.type]+'18', color:TYPE_COLORS[p.type] }}>{TYPE_LABELS[p.type]}</span>
                        </td>
                        <td style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', fontFamily:'var(--mono)', fontWeight:600, fontSize:13 }}>{fmt(p.value)}</td>
                        <td style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', fontFamily:'var(--mono)', fontSize:13, fontWeight:600, color:gl!==null?(gl>=0?'var(--success)':'var(--danger)'):'var(--t3)' }}>
                          {gl !== null ? `${gl>=0?'+':''}${fmt(gl)} (${glPct}%)` : '—'}
                        </td>
                        <td style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)' }}>
                          <button onClick={() => callPortfolio({ action:'delete', id:p.id })} style={{ fontSize:12, color:'var(--t3)', background:'none', border:'none', cursor:'pointer' }}>✕</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>

          <div className="card" style={{ overflow:'hidden' }}>
            <div style={{ padding:'1rem 1.25rem', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div className="section-title">Liabilities</div>
              <span style={{ fontSize:13, fontWeight:600, color:'var(--danger)' }}>Total: {fmt(totalLiab)}</span>
            </div>
            {liabilities.length === 0 ? (
              <div style={{ padding:'2rem', textAlign:'center', color:'var(--t3)', fontSize:13 }}>No liabilities tracked. Add credit cards, loans, etc. for an accurate net worth.</div>
            ) : (
              <table style={{ width:'100%', borderCollapse:'collapse' }}>
                <thead><tr>
                  {['Name','Type','Balance','Rate','Min Payment',''].map(h => <th key={h} style={{ fontSize:11, fontWeight:600, letterSpacing:'.06em', color:'var(--t3)', textTransform:'uppercase', padding:'9px 14px', textAlign:'left', borderBottom:'1px solid var(--border)' }}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {liabilities.map(l => (
                    <tr key={l.id}>
                      <td style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', fontSize:13, fontWeight:500 }}>{l.name}</td>
                      <td style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)' }}>
                        <span style={{ fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:20, background:'var(--danger-l)', color:'var(--danger)' }}>{LIAB_LABELS[l.type]||l.type}</span>
                      </td>
                      <td style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', fontFamily:'var(--mono)', fontWeight:600, fontSize:13, color:'var(--danger)' }}>{fmt(l.balance)}</td>
                      <td style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', fontSize:13, color:'var(--t2)' }}>{l.interestRate}%</td>
                      <td style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)', fontSize:13, color:'var(--t2)' }}>{fmt(l.minimumPayment)}/mo</td>
                      <td style={{ padding:'11px 14px', borderBottom:'1px solid var(--border)' }}>
                        <button onClick={() => callCredit({ action:'delete_liability', id:l.id })} style={{ fontSize:12, color:'var(--t3)', background:'none', border:'none', cursor:'pointer' }}>✕</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {byType.length > 0 && (
            <div className="card" style={{ padding:'1.25rem', overflow:'hidden' }}>
              <div className="section-title" style={{ marginBottom:12 }}>Allocation</div>
              <div style={{ height:220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} strokeWidth={2} stroke="white">
                      {byType.map((e, i) => <Cell key={i} fill={TYPE_COLORS[e.type as PositionType]||'#888'} />)}
                    </Pie>
                    <Tooltip formatter={(v:number) => fmt(v)} contentStyle={{ fontSize:12, borderRadius:8, border:'1px solid var(--border)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:7, marginTop:4 }}>
                {byType.map(b => (
                  <div key={b.type} style={{ display:'flex', alignItems:'center', gap:8, fontSize:13 }}>
                    <div style={{ width:8, height:8, borderRadius:'50%', background:TYPE_COLORS[b.type as PositionType], flexShrink:0 }} />
                    <span style={{ flex:1, color:'var(--t2)' }}>{b.name}</span>
                    <span style={{ color:'var(--t3)', fontFamily:'var(--mono)', fontSize:12 }}>{totalAssets>0?(b.value/totalAssets*100).toFixed(1):0}%</span>
                    <span style={{ fontFamily:'var(--mono)', fontWeight:600, fontSize:12 }}>{fmt(b.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card" style={{ padding:'1.25rem' }}>
            <div className="section-title" style={{ marginBottom:10 }}>Net Worth Summary</div>
            {[
              { label:'Total Assets', value:fmt(totalAssets), color:'var(--success)' },
              { label:'Total Liabilities', value:fmt(totalLiab), color:'var(--danger)' },
              { label:'Net Worth', value:fmt(netWorth), color:netWorth>=0?'var(--success)':'var(--danger)', bold:true },
            ].map(r => (
              <div key={r.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
                <span style={{ fontSize:13, color:'var(--t2)', fontWeight:r.bold?600:400 }}>{r.label}</span>
                <span style={{ fontSize:13, fontWeight:600, fontFamily:'var(--mono)', color:r.color }}>{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
