'use client'
import { useState } from 'react'
import { AppData, WriteOffAlert, TAX_RATE } from '@/lib/types'
import AgentChat from './AgentChat'

const fmt = (n: number) => '$' + Math.round(n).toLocaleString()
const QUARTERS = [
  { label:'Q1', deadline:'April 15', months:'Jan–Mar', key:'q1Paid' as const },
  { label:'Q2', deadline:'June 16', months:'Apr–May', key:'q2Paid' as const },
  { label:'Q3', deadline:'September 15', months:'Jun–Aug', key:'q3Paid' as const },
  { label:'Q4', deadline:'January 15', months:'Sep–Dec', key:'q4Paid' as const },
]

export default function TaxClient({ data, initialAlerts }: { data: AppData; initialAlerts: WriteOffAlert[] }) {
  const tax = data.taxRecord
  const [alerts, setAlerts] = useState<WriteOffAlert[]>(initialAlerts)
  const [categories, setCategories] = useState(data.writeOffCategories)
  const [logId, setLogId] = useState('')
  const [logAmount, setLogAmount] = useState('')
  const [saving, setSaving] = useState(false)

  const totalPaid = tax.q1Paid + tax.q2Paid + tax.q3Paid + tax.q4Paid
  const remaining = Math.max(0, tax.estimatedOwed - totalPaid)
  const totalDeductions = categories.reduce((s, c) => s + c.spent, 0)
  const totalDeductionValue = categories.reduce((s, c) => s + c.spent * c.deductionRate * TAX_RATE, 0)
  const totalBudgetLeft = categories.reduce((s, c) => s + Math.max(0, c.annualBudget - c.spent), 0)
  const totalSavingsLeft = alerts.reduce((s, a) => s + a.savingsAmount, 0)
  const currentQ = Math.floor(new Date().getMonth() / 3)

  const logExpense = async (id: string, amount: number) => {
    setSaving(true)
    const res = await fetch('/api/writeoffs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'log_expense', id, amount }) })
    const d = await res.json()
    setCategories(d.categories)
    setAlerts(d.alerts)
    setLogId(''); setLogAmount('')
    setSaving(false)
  }

  return (
    <div className="page">
      <div style={{ marginBottom:'1.5rem' }}>
        <h1 className="page-title">Tax & Write-offs</h1>
        <p className="page-sub">IRIS is your full-time tax strategist — tracking exposure and finding every legal deduction</p>
      </div>

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12,marginBottom:'1.25rem' }}>
        {[
          { label:'YTD Income', value:fmt(tax.totalIncome), sub:'All streams combined' },
          { label:'Projected Annual', value:fmt(tax.projectedAnnualIncome), sub:'At current pace' },
          { label:'Estimated Owed', value:fmt(tax.estimatedOwed), sub:'~28% effective rate', color:'var(--warn)' },
          { label:'Tax Bucket', value:fmt(tax.taxBucketBalance), sub:'Set aside so far', color:'var(--success)' },
          { label:'Remaining to Pay', value:fmt(remaining), sub:'After payments made', color:remaining>0?'var(--danger)':'var(--success)' },
          { label:'Deductions Taken', value:fmt(totalDeductions), sub:`Saved ~${fmt(totalDeductionValue)} in tax`, color:'var(--iris)' },
        ].map((m,i) => (
          <div key={i} className="card" style={{ padding:'1rem 1.15rem' }}>
            <div className="label" style={{ marginBottom:6 }}>{m.label}</div>
            <div style={{ fontSize:20,fontWeight:600,color:m.color||'var(--t1)',letterSpacing:'-.01em' }}>{m.value}</div>
            <div style={{ fontSize:11,color:'var(--t3)',marginTop:3 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      {tax.estimatedOwed > 0 && (
        <div className="card" style={{ padding:'1.25rem',marginBottom:'1.25rem' }}>
          <div style={{ display:'flex',justifyContent:'space-between',fontSize:13,fontWeight:600,marginBottom:8 }}>
            <span>Tax bucket coverage</span>
            <span style={{ color:tax.taxBucketBalance>=tax.estimatedOwed?'var(--success)':'var(--warn)' }}>
              {Math.min(100,Math.round(tax.taxBucketBalance/tax.estimatedOwed*100))}% covered
            </span>
          </div>
          <div style={{ height:10,background:'var(--surface)',borderRadius:20,overflow:'hidden' }}>
            <div style={{ height:'100%',width:`${Math.min(100,tax.taxBucketBalance/tax.estimatedOwed*100)}%`,background:'linear-gradient(90deg,var(--cleo),#34d399)',borderRadius:20,transition:'width .5s' }}/>
          </div>
          {tax.projectedAnnualTax > 0 && (
            <div style={{ fontSize:12,color:'var(--t3)',marginTop:8 }}>
              Projected annual tax: <strong style={{ color:'var(--t1)' }}>{fmt(tax.projectedAnnualTax)}</strong> · SEP-IRA could save: <strong style={{ color:'var(--iris)' }}>{fmt(Math.min(66000, tax.totalIncome*0.25)*TAX_RATE)}</strong>
            </div>
          )}
        </div>
      )}

      <div style={{ display:'grid',gridTemplateColumns:'1fr 370px',gap:16,alignItems:'start' }}>
        <div style={{ display:'flex',flexDirection:'column',gap:16 }}>

          {alerts.length > 0 && (
            <div className="card" style={{ padding:'1.25rem',borderLeft:'3px solid var(--iris)' }}>
              <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12 }}>
                <span className="badge badge-iris">IRIS · Tax Savings Available</span>
                <span style={{ fontSize:13,fontWeight:600,color:'var(--iris)' }}>{fmt(totalSavingsLeft)} potential savings</span>
              </div>
              <div style={{ display:'flex',flexDirection:'column',gap:8 }}>
                {alerts.map(a => (
                  <div key={a.id} style={{ display:'flex',alignItems:'flex-start',gap:12,padding:'10px 12px',borderRadius:'var(--r)',background:a.type==='spend_now'?'var(--warn-l)':a.type==='action'?'var(--danger-l)':'var(--iris-l)' }}>
                    <span style={{ fontSize:16,flexShrink:0 }}>{a.type==='spend_now'?'⚡':a.type==='action'?'🚨':'💡'}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13,fontWeight:600,color:a.type==='spend_now'?'var(--warn)':a.type==='action'?'var(--danger)':'var(--iris)' }}>{a.message}</div>
                      <div style={{ fontSize:12,color:'var(--t2)',marginTop:2 }}>{a.actionRequired}</div>
                      {a.deadline && <div style={{ fontSize:11,color:'var(--t3)',marginTop:2 }}>Deadline: {a.deadline}</div>}
                    </div>
                    <div style={{ textAlign:'right',flexShrink:0 }}>
                      <div style={{ fontSize:13,fontWeight:700,color:'var(--success)' }}>Saves {fmt(a.savingsAmount)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card" style={{ padding:'1.25rem' }}>
            <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12 }}>
              <div className="section-title">Write-off Tracker</div>
              <span style={{ fontSize:12,color:'var(--t3)' }}>{fmt(totalBudgetLeft)} budget remaining</span>
            </div>
            <div style={{ display:'flex',flexDirection:'column',gap:10 }}>
              {categories.map(cat => {
                const pctUsed = cat.annualBudget > 0 ? Math.min(100, cat.spent/cat.annualBudget*100) : 0
                const saved = Math.round(cat.spent * cat.deductionRate * TAX_RATE)
                const potentialLeft = Math.round(Math.max(0, cat.annualBudget - cat.spent) * cat.deductionRate * TAX_RATE)
                return (
                  <div key={cat.id} style={{ background:'var(--off)',borderRadius:'var(--r)',padding:'10px 12px' }}>
                    <div style={{ display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:6 }}>
                      <div>
                        <div style={{ fontSize:13,fontWeight:600 }}>{cat.name}</div>
                        <div style={{ fontSize:11,color:'var(--t3)' }}>{cat.description} · {cat.irsCode} · {cat.deductionRate*100}% deductible</div>
                      </div>
                      <div style={{ textAlign:'right',flexShrink:0,marginLeft:12 }}>
                        <div style={{ fontSize:12,fontWeight:600,color:'var(--success)' }}>Saved {fmt(saved)}</div>
                        {potentialLeft > 0 && <div style={{ fontSize:11,color:'var(--iris)' }}>{fmt(potentialLeft)} more possible</div>}
                      </div>
                    </div>
                    <div style={{ display:'flex',alignItems:'center',gap:8,marginBottom:6 }}>
                      <div style={{ flex:1,height:6,background:'var(--border)',borderRadius:20,overflow:'hidden' }}>
                        <div style={{ height:'100%',width:`${pctUsed}%`,background:pctUsed>=100?'var(--success)':pctUsed>=75?'var(--warn)':'var(--accent)',borderRadius:20 }}/>
                      </div>
                      <span style={{ fontSize:11,color:'var(--t3)',flexShrink:0 }}>{fmt(cat.spent)} / {fmt(cat.annualBudget)}</span>
                    </div>
                    {logId === cat.id ? (
                      <div style={{ display:'flex',gap:6,marginTop:4 }}>
                        <input className="input" type="number" value={logAmount} onChange={e => setLogAmount(e.target.value)} placeholder="Amount spent ($)" style={{ height:32,fontSize:12 }}/>
                        <button className="btn-primary" style={{ padding:'0 12px',fontSize:12,height:32 }} onClick={() => logExpense(cat.id, parseFloat(logAmount)||0)} disabled={saving}>Log</button>
                        <button className="btn-ghost" style={{ padding:'0 10px',fontSize:12,height:32 }} onClick={() => setLogId('')}>Cancel</button>
                      </div>
                    ) : (
                      <button onClick={() => setLogId(cat.id)} style={{ fontSize:11,color:'var(--accent)',background:'none',border:'none',cursor:'pointer',padding:0 }}>+ Log expense</button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="card" style={{ padding:'1.25rem' }}>
            <div className="section-title" style={{ marginBottom:12 }}>Quarterly Estimated Payments — {tax.year}</div>
            <div style={{ display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10 }}>
              {QUARTERS.map((q, i) => {
                const target = tax.estimatedOwed / 4
                const paid = tax[q.key]
                return (
                  <div key={q.label} style={{ background:i===currentQ?'var(--accent-l)':'var(--off)',border:`1px solid ${i===currentQ?'#c7d7fc':'var(--border)'}`,borderRadius:'var(--r)',padding:'1rem' }}>
                    <div style={{ display:'flex',justifyContent:'space-between',marginBottom:6 }}>
                      <div>
                        <div style={{ fontSize:15,fontWeight:700 }}>{q.label}</div>
                        <div style={{ fontSize:11,color:'var(--t3)' }}>{q.months}</div>
                      </div>
                      <div style={{ textAlign:'right' }}>
                        <div style={{ fontSize:11,fontWeight:500,color:'var(--t2)' }}>Due {q.deadline}</div>
                        <div style={{ fontSize:11,color:'var(--t3)' }}>Target {fmt(target)}</div>
                      </div>
                    </div>
                    <div style={{ fontSize:13,fontWeight:600,marginTop:4,color:paid>=target?'var(--success)':paid>0?'var(--warn)':'var(--t3)' }}>
                      {paid > 0 ? fmt(paid) + ' paid' : 'Not paid'}
                      {paid > 0 && paid < target && ` · ${fmt(target-paid)} short`}
                      {paid >= target && ' ✓'}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="card" style={{ padding:'1.25rem',borderLeft:'3px solid var(--iris)' }}>
            <div style={{ display:'flex',alignItems:'center',gap:8,marginBottom:12 }}>
              <span className="badge badge-iris">IRIS · Tax Reduction Playbook</span>
            </div>
            <div style={{ display:'flex',flexDirection:'column',gap:8 }}>
              {[
                { move:'SEP-IRA', detail:`Max $66K/year contribution — saves ~${fmt(Math.min(66000,tax.totalIncome*0.25)*TAX_RATE)} in taxes at your income` },
                { move:'S-Corp Election', detail:'Once income exceeds $80K, S-Corp saves $8–12K/year in self-employment tax. File Form 2553.' },
                { move:'Section 179', detail:'100% equipment write-off in the year purchased. Buy it before Dec 31, deduct the full amount.' },
                { move:'QBI Deduction', detail:'20% deduction on qualified business income for pass-through entities. Requires LLC.' },
                { move:'Augusta Rule', detail:'Rent your home to your LLC for up to 14 days/year — income is tax-free to you.' },
                { move:'Home Office', detail:'Every sq ft of dedicated workspace reduces taxable income. Document it with photos.' },
                { move:'Loss Harvesting', detail:'Sell losing positions before year end to offset trading gains. Track wash-sale rules.' },
              ].map((tip, i) => (
                <div key={i} style={{ display:'flex',gap:10,padding:'8px 0',borderBottom:i<6?'1px solid var(--border)':'none' }}>
                  <span style={{ fontSize:13,fontWeight:700,color:'var(--iris)',minWidth:140,flexShrink:0 }}>{tip.move}</span>
                  <span style={{ fontSize:13,color:'var(--t2)',lineHeight:1.55 }}>{tip.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card" style={{ position:'sticky',top:76,overflow:'hidden' }}>
          <div style={{ padding:'.75rem',borderBottom:'1px solid var(--border)' }}>
            <span className="badge badge-iris">IRIS · Tax Strategist</span>
          </div>
          <AgentChat agent="IRIS" height={560} />
        </div>
      </div>
    </div>
  )
}
