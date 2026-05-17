'use client'
import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { AppData, CreditEntry, CreditCard } from '@/lib/types'
import AgentChat from './AgentChat'

const fmt = (n: number) => '$' + Math.round(n).toLocaleString()

const CARD_RECS = [
  { name: 'Discover it® Secured', issuer: 'Discover', why: 'Best starter card — no credit required, 2% cashback, graduates to unsecured', annualFee: 0 },
  { name: 'Capital One Platinum', issuer: 'Capital One', why: 'Easy approval for building credit, automatic limit increases at 6 months', annualFee: 0 },
  { name: 'Chase Freedom Rise', issuer: 'Chase', why: 'Gets you into Chase ecosystem, 1.5% cashback, path to premium Chase cards', annualFee: 0 },
  { name: 'Capital One Venture X', issuer: 'Capital One', why: 'Once score hits 720+ — $300 travel credit covers the annual fee automatically', annualFee: 395 },
  { name: 'Amex Business Platinum', issuer: 'American Express', why: 'For your LLC — 1.5x on large purchases, massive business benefits, deductible fee', annualFee: 695 },
]

const SCORE_RANGES = [
  { label: 'Poor', min: 300, max: 579, color: '#b91c1c' },
  { label: 'Fair', min: 580, max: 669, color: '#b45309' },
  { label: 'Good', min: 670, max: 739, color: '#0369a1' },
  { label: 'Very Good', min: 740, max: 799, color: '#047857' },
  { label: 'Exceptional', min: 800, max: 850, color: '#6d28d9' },
]

export default function CreditClient({ data }: { data: AppData }) {
  const [history, setHistory] = useState<CreditEntry[]>(data.creditHistory)
  const [cards, setCards] = useState<CreditCard[]>(data.creditCards)
  const [showAddScore, setShowAddScore] = useState(false)
  const [showAddCard, setShowAddCard] = useState(false)
  const [scoreForm, setScoreForm] = useState({ score: '', bureau: 'Experian' as CreditEntry['bureau'], date: new Date().toISOString().split('T')[0], notes: '' })
  const [cardForm, setCardForm] = useState({ name: '', issuer: '', limit: '', balance: '', apr: '', rewards: '', openedDate: '' })
  const [saving, setSaving] = useState(false)

  const latest = history[history.length - 1]
  const prev = history[history.length - 2]
  const scoreChange = latest && prev ? latest.score - prev.score : null
  const scoreRange = latest ? SCORE_RANGES.find(r => latest.score >= r.min && latest.score <= r.max) : null
  const totalLimit = cards.reduce((s, c) => s + c.limit, 0)
  const totalBalance = cards.reduce((s, c) => s + c.balance, 0)
  const utilization = totalLimit > 0 ? (totalBalance / totalLimit * 100).toFixed(1) : '0'

  const call = async (body: object) => {
    const res = await fetch('/api/credit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const d = await res.json()
    setHistory(d.history)
    setCards(d.cards)
  }

  const addScore = async () => {
    if (!scoreForm.score) return
    setSaving(true)
    await call({ action: 'add_score', entry: { ...scoreForm, score: parseInt(scoreForm.score) } })
    setScoreForm(f => ({ ...f, score: '', notes: '' }))
    setShowAddScore(false); setSaving(false)
  }

  const addCard = async () => {
    if (!cardForm.name || !cardForm.limit) return
    setSaving(true)
    await call({ action: 'add_card', card: { ...cardForm, limit: parseFloat(cardForm.limit), balance: parseFloat(cardForm.balance)||0, apr: parseFloat(cardForm.apr)||0 } })
    setCardForm({ name:'', issuer:'', limit:'', balance:'', apr:'', rewards:'', openedDate:'' })
    setShowAddCard(false); setSaving(false)
  }

  const chartData = history.map(e => ({ name: e.date.slice(0,7), score: e.score }))

  return (
    <div className="page">
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'1.5rem' }}>
        <div>
          <h1 className="page-title">Credit</h1>
          <p className="page-sub">CLEO is building your credit strategy and tracking your trajectory</p>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn-ghost" onClick={() => setShowAddCard(v => !v)}>+ Add Card</button>
          <button className="btn-primary" onClick={() => setShowAddScore(v => !v)}>Log Credit Score</button>
        </div>
      </div>

      <div className="card" style={{ padding:'1.5rem', marginBottom:'1.25rem', display:'flex', alignItems:'center', gap:'2rem' }}>
        <div style={{ textAlign:'center' }}>
          <div style={{ fontSize:48, fontWeight:700, color:scoreRange?.color||'var(--t3)', lineHeight:1 }}>{latest?.score || '—'}</div>
          <div style={{ fontSize:13, fontWeight:600, color:scoreRange?.color||'var(--t3)', marginTop:4 }}>{scoreRange?.label||'No score yet'}</div>
          {scoreChange !== null && (
            <div style={{ fontSize:12, color:scoreChange>=0?'var(--success)':'var(--danger)', marginTop:4, fontWeight:600 }}>
              {scoreChange>=0?'↑':'↓'} {Math.abs(scoreChange)} pts
            </div>
          )}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ display:'flex', gap:2, marginBottom:8 }}>
            {SCORE_RANGES.map(r => (
              <div key={r.label} style={{ flex:1, height:8, background:r.color, borderRadius:4, opacity:scoreRange?.label===r.label?1:.25 }} title={`${r.label}: ${r.min}–${r.max}`} />
            ))}
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, color:'var(--t3)' }}>
            <span>300</span><span>580</span><span>670</span><span>740</span><span>800</span><span>850</span>
          </div>
        </div>
        <div style={{ display:'flex', gap:'1.5rem' }}>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:18, fontWeight:600, color:parseFloat(utilization)<=10?'var(--success)':parseFloat(utilization)<=30?'var(--warn)':'var(--danger)' }}>{utilization}%</div>
            <div style={{ fontSize:11, color:'var(--t3)', marginTop:2 }}>Utilization</div>
          </div>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:18, fontWeight:600 }}>{cards.length}</div>
            <div style={{ fontSize:11, color:'var(--t3)', marginTop:2 }}>Cards</div>
          </div>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:18, fontWeight:600 }}>{fmt(totalLimit)}</div>
            <div style={{ fontSize:11, color:'var(--t3)', marginTop:2 }}>Total Limit</div>
          </div>
        </div>
      </div>

      {showAddScore && (
        <div className="card" style={{ padding:'1.25rem', marginBottom:'1.25rem' }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:12 }}>Log Credit Score</div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:10, marginBottom:10 }}>
            <div><div className="label" style={{ marginBottom:4 }}>Score</div><input className="input" type="number" min="300" max="850" value={scoreForm.score} onChange={e => setScoreForm(f => ({ ...f, score:e.target.value }))} placeholder="e.g. 680" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Bureau</div>
              <select className="input" value={scoreForm.bureau} onChange={e => setScoreForm(f => ({ ...f, bureau:e.target.value as CreditEntry['bureau'] }))}>
                <option>Experian</option><option>Equifax</option><option>TransUnion</option>
              </select>
            </div>
            <div><div className="label" style={{ marginBottom:4 }}>Date</div><input className="input" type="date" value={scoreForm.date} onChange={e => setScoreForm(f => ({ ...f, date:e.target.value }))} /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Notes</div><input className="input" value={scoreForm.notes} onChange={e => setScoreForm(f => ({ ...f, notes:e.target.value }))} placeholder="Optional" /></div>
          </div>
          <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
            <button className="btn-ghost" onClick={() => setShowAddScore(false)}>Cancel</button>
            <button className="btn-primary" onClick={addScore} disabled={saving}>{saving?'Saving...':'Log Score'}</button>
          </div>
        </div>
      )}

      {showAddCard && (
        <div className="card" style={{ padding:'1.25rem', marginBottom:'1.25rem' }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:12 }}>Add Credit Card</div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:10, marginBottom:10 }}>
            <div><div className="label" style={{ marginBottom:4 }}>Card Name</div><input className="input" value={cardForm.name} onChange={e => setCardForm(f => ({ ...f, name:e.target.value }))} placeholder="e.g. Chase Sapphire" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Issuer</div><input className="input" value={cardForm.issuer} onChange={e => setCardForm(f => ({ ...f, issuer:e.target.value }))} placeholder="e.g. Chase" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Credit Limit ($)</div><input className="input" type="number" value={cardForm.limit} onChange={e => setCardForm(f => ({ ...f, limit:e.target.value }))} placeholder="0" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Current Balance ($)</div><input className="input" type="number" value={cardForm.balance} onChange={e => setCardForm(f => ({ ...f, balance:e.target.value }))} placeholder="0" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>APR (%)</div><input className="input" type="number" value={cardForm.apr} onChange={e => setCardForm(f => ({ ...f, apr:e.target.value }))} placeholder="0" /></div>
            <div><div className="label" style={{ marginBottom:4 }}>Rewards</div><input className="input" value={cardForm.rewards} onChange={e => setCardForm(f => ({ ...f, rewards:e.target.value }))} placeholder="e.g. 2% cashback" /></div>
          </div>
          <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
            <button className="btn-ghost" onClick={() => setShowAddCard(false)}>Cancel</button>
            <button className="btn-primary" onClick={addCard} disabled={saving}>{saving?'Saving...':'Add Card'}</button>
          </div>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'1fr 370px', gap:16, alignItems:'start' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {chartData.length > 1 && (
            <div className="card" style={{ padding:'1.25rem' }}>
              <div className="section-title" style={{ marginBottom:12 }}>Score History</div>
              <div style={{ height:180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top:4, right:4, bottom:0, left:0 }}>
                    <XAxis dataKey="name" tick={{ fontSize:11, fill:'#7a8fa8' }} axisLine={false} tickLine={false} />
                    <YAxis domain={['dataMin - 20', 'dataMax + 20']} tick={{ fontSize:11, fill:'#7a8fa8' }} axisLine={false} tickLine={false} width={40} />
                    <Tooltip contentStyle={{ fontSize:12, border:'1px solid var(--border)', borderRadius:8 }} />
                    <Line type="monotone" dataKey="score" stroke="#6d28d9" strokeWidth={2} dot={{ fill:'#6d28d9', r:4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {cards.length > 0 && (
            <div className="card" style={{ padding:'1.25rem' }}>
              <div className="section-title" style={{ marginBottom:12 }}>Your Cards</div>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {cards.map(card => {
                  const util = card.limit > 0 ? card.balance/card.limit*100 : 0
                  return (
                    <div key={card.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 12px', borderRadius:'var(--r)', background:'var(--off)', border:'1px solid var(--border)' }}>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:13, fontWeight:600 }}>{card.name}</div>
                        <div style={{ fontSize:11, color:'var(--t3)' }}>{card.issuer} · {card.rewards}</div>
                      </div>
                      <div style={{ textAlign:'right' }}>
                        <div style={{ fontSize:12, fontFamily:'var(--mono)', fontWeight:600, color:util<=10?'var(--success)':util<=30?'var(--warn)':'var(--danger)' }}>{util.toFixed(1)}% used</div>
                        <div style={{ fontSize:11, color:'var(--t3)' }}>{fmt(card.balance)} / {fmt(card.limit)}</div>
                      </div>
                      <button onClick={() => call({ action:'delete_card', id:card.id })} style={{ fontSize:12, color:'var(--t3)', background:'none', border:'none', cursor:'pointer' }}>✕</button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <div className="card" style={{ padding:'1.25rem', borderLeft:'3px solid var(--cleo)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
              <span className="badge badge-cleo">CLEO · Card Strategy</span>
              <span style={{ fontSize:12, color:'var(--t3)' }}>Apply in this order as your score grows</span>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {CARD_RECS.map((card, i) => (
                <div key={i} style={{ display:'flex', gap:12, padding:'10px 12px', borderRadius:'var(--r)', background:'var(--off)', border:'1px solid var(--border)' }}>
                  <div style={{ width:24, height:24, borderRadius:'50%', background:'var(--cleo-l)', color:'var(--cleo)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, flexShrink:0 }}>{i+1}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:600 }}>{card.name}</div>
                    <div style={{ fontSize:12, color:'var(--t2)', marginTop:2, lineHeight:1.5 }}>{card.why}</div>
                  </div>
                  <div style={{ textAlign:'right', flexShrink:0 }}>
                    <div style={{ fontSize:12, fontWeight:600, color:card.annualFee===0?'var(--success)':'var(--t2)' }}>{card.annualFee===0?'No fee':`$${card.annualFee}/yr`}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding:'1.25rem' }}>
            <div className="section-title" style={{ marginBottom:10 }}>CLEO · Credit Building Rules</div>
            {[
              { rule:'Keep utilization under 10% per card', why:'Single biggest scoring factor — pay before statement closes' },
              { rule:'Never miss a payment', why:'Payment history is 35% of your score — set autopay for minimums' },
              { rule:'Request limit increases every 6 months', why:'Higher limits = lower utilization without changing spending' },
              { rule:"Don't apply for more than 2 cards per year", why:'Hard inquiries temporarily drop your score' },
              { rule:'Keep your oldest card open forever', why:'Credit age matters — never close your first card' },
              { rule:"Report as authorized user on someone's old card", why:'Instant score boost by inheriting their credit history' },
            ].map((tip, i) => (
              <div key={i} style={{ display:'flex', gap:12, padding:'9px 0', borderBottom:i<5?'1px solid var(--border)':'none' }}>
                <span style={{ fontSize:13, fontWeight:600, color:'var(--cleo)', minWidth:280, flexShrink:0 }}>{tip.rule}</span>
                <span style={{ fontSize:13, color:'var(--t2)', lineHeight:1.55 }}>{tip.why}</span>
              </div>
            ))}
          </div>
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
