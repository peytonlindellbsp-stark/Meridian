'use client'
import { useState } from 'react'
import { AppData, MonthlyReport, AGENT_META, AgentId } from '@/lib/types'

const fmt = (n: number) => '$' + Math.round(n).toLocaleString()

export default function ReportsClient({ data }: { data: AppData }) {
  const sorted = [...data.reports].reverse()
  const [active, setActive] = useState<MonthlyReport | null>(sorted[0] || null)

  return (
    <div style={{ display:'flex', height:'calc(100vh - 60px)' }}>
      <div style={{ width:210, minWidth:210, background:'white', borderRight:'1px solid var(--border)', padding:'1.25rem 1rem', overflowY:'auto' }}>
        <div className="label" style={{ marginBottom:10, padding:'0 .5rem' }}>CFO REPORTS</div>
        {sorted.length === 0 && <div style={{ fontSize:12, color:'var(--t3)', padding:'.5rem', lineHeight:1.5 }}>No reports yet. Upload a bank statement to generate your first report.</div>}
        {sorted.map(r => (
          <button key={r.id} onClick={() => setActive(r)} style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'.6rem .75rem', borderRadius:'var(--r)', border:`1px solid ${active?.id===r.id?'#c7d7fc':'transparent'}`, background:active?.id===r.id?'var(--accent-l)':'transparent', cursor:'pointer', marginBottom:2 }}>
            <div style={{ fontSize:13, fontWeight:600, color:'var(--t1)' }}>{r.month} {r.year}</div>
            <div style={{ fontSize:12, fontWeight:700, fontFamily:'var(--mono)', color:r.scorecard.overall>=70?'var(--cleo)':r.scorecard.overall>=50?'var(--warn)':'var(--danger)' }}>{r.scorecard.overall}</div>
          </button>
        ))}
      </div>

      <div style={{ flex:1, overflowY:'auto', padding:'2rem', display:'flex', flexDirection:'column', gap:'1.25rem' }}>
        {!active ? (
          <div style={{ color:'var(--t3)', fontSize:14, marginTop:'2rem' }}>Upload your first bank statement to generate a CFO report.</div>
        ) : (<>
          <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between' }}>
            <div>
              <h1 className="page-title">CFO Report — {active.month} {active.year}</h1>
              <div style={{ fontSize:12, color:'var(--t3)', marginTop:4 }}>Generated {new Date(active.generatedAt).toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' })}</div>
            </div>
            <div style={{ width:72, height:72, borderRadius:'50%', border:`3px solid ${active.scorecard.overall>=70?'var(--cleo)':active.scorecard.overall>=50?'var(--warn)':'var(--danger)'}`, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
              <div style={{ fontSize:22, fontWeight:700, color:active.scorecard.overall>=70?'var(--cleo)':active.scorecard.overall>=50?'var(--warn)':'var(--danger)', lineHeight:1 }}>{active.scorecard.overall}</div>
              <div style={{ fontSize:10, color:'var(--t3)' }}>/ 100</div>
            </div>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10 }}>
            {[
              { label:'Income', value:fmt(active.statement.totalIncome) },
              { label:'Personal Expenses', value:fmt(active.statement.personalExpenses), color:'var(--danger)' },
              { label:'Business Expenses', value:fmt(active.statement.businessExpenses), color:'var(--iris)' },
              { label:'Net Saved', value:fmt(active.statement.netSavings), color:active.statement.netSavings>=0?'var(--success)':'var(--danger)' },
              { label:'Tax Set Aside', value:fmt(active.statement.taxBucket), color:'var(--warn)' },
              { label:'Savings Rate', value:`${active.statement.totalIncome>0?Math.round(active.statement.netSavings/active.statement.totalIncome*100):0}%` },
              { label:'Tax Preparedness', value:`${active.scorecard.taxPreparedness}/100` },
              { label:'Goal Progress', value:`${active.scorecard.goalProgress}/100` },
            ].map((m,i) => (
              <div key={i} className="card" style={{ padding:'1rem 1.15rem' }}>
                <div className="label" style={{ marginBottom:5 }}>{m.label}</div>
                <div style={{ fontSize:18, fontWeight:600, color:m.color||'var(--t1)' }}>{m.value}</div>
              </div>
            ))}
          </div>

          <div className="card" style={{ padding:'1.25rem' }}>
            <div className="section-title" style={{ marginBottom:12 }}>Monthly Scorecard</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:10 }}>
              {[
                { label:'Savings Rate', val:active.scorecard.savingsRate },
                { label:'Tax Prep', val:active.scorecard.taxPreparedness },
                { label:'Debt Ratio', val:active.scorecard.debtRatio },
                { label:'Goal Progress', val:active.scorecard.goalProgress },
                { label:'Investment Growth', val:active.scorecard.investmentGrowth },
              ].map(s => (
                <div key={s.label} style={{ textAlign:'center', background:'var(--off)', borderRadius:'var(--r)', padding:'.75rem' }}>
                  <div style={{ fontSize:22, fontWeight:700, color:s.val>=70?'var(--success)':s.val>=50?'var(--warn)':'var(--danger)' }}>{s.val}</div>
                  <div style={{ fontSize:11, color:'var(--t3)', marginTop:2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {active.writeOffAlerts?.length > 0 && (
            <div className="card" style={{ padding:'1.25rem', borderLeft:'3px solid var(--iris)' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
                <span className="badge badge-iris">IRIS · Write-off Alerts This Month</span>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                {active.writeOffAlerts.map(a => (
                  <div key={a.id} style={{ fontSize:13, color:'var(--t2)', padding:'8px 12px', borderRadius:'var(--r)', background:'var(--iris-l)' }}>
                    <span style={{ fontWeight:600, color:'var(--iris)' }}>⚡ {a.message}</span> — {a.actionRequired} <span style={{ color:'var(--success)', fontWeight:600 }}>saves {fmt(a.savingsAmount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            {active.highlights.length > 0 && (
              <div className="card" style={{ padding:'1.25rem' }}>
                <div className="section-title" style={{ marginBottom:10 }}>✅ Highlights</div>
                <ul style={{ paddingLeft:'1.25rem', display:'flex', flexDirection:'column', gap:6 }}>
                  {active.highlights.map((h,i) => <li key={i} style={{ fontSize:13, color:'var(--t2)', lineHeight:1.6 }}>{h}</li>)}
                </ul>
              </div>
            )}
            {active.alerts.length > 0 && (
              <div className="card" style={{ padding:'1.25rem', borderLeft:'3px solid var(--warn)' }}>
                <div className="section-title" style={{ marginBottom:10 }}>⚠ Action Items</div>
                <ul style={{ paddingLeft:'1.25rem', display:'flex', flexDirection:'column', gap:6 }}>
                  {active.alerts.map((a,i) => <li key={i} style={{ fontSize:13, color:'var(--t2)', lineHeight:1.6 }}>{a}</li>)}
                </ul>
              </div>
            )}
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
            {(['IRIS','BRUCE','CLEO'] as AgentId[]).map(id => (
              <div key={id} className="card" style={{ padding:'1.25rem' }}>
                <span className={`badge badge-${id.toLowerCase()}`} style={{ marginBottom:10, display:'inline-flex' }}>{id} · {AGENT_META[id].label}</span>
                <p style={{ fontSize:13, color:'var(--t2)', lineHeight:1.65 }}>{id==='IRIS'?active.irisAdvice:id==='BRUCE'?active.bruceAdvice:active.cleoAdvice}</p>
              </div>
            ))}
          </div>

          {active.taxAlerts?.length > 0 && (
            <div className="card" style={{ padding:'1.25rem', borderLeft:'3px solid var(--iris)' }}>
              <div className="section-title" style={{ marginBottom:8 }}>IRIS · Tax Actions This Month</div>
              {active.taxAlerts.map((a,i) => (
                <div key={i} style={{ fontSize:13, color:'var(--iris)', padding:'6px 0', borderBottom:i<active.taxAlerts.length-1?'1px solid var(--border)':'none' }}>→ {a}</div>
              ))}
            </div>
          )}

          {active.statement.transactions.length > 0 && (
            <div className="card" style={{ padding:'1.25rem' }}>
              <div className="section-title" style={{ marginBottom:12 }}>All Transactions</div>
              <table style={{ width:'100%', borderCollapse:'collapse' }}>
                <thead>
                  <tr>
                    {['Date','Description','Ledger','Category','Deductible','Amount'].map(h => (
                      <th key={h} style={{ fontSize:11, fontWeight:600, letterSpacing:'.06em', color:'var(--t3)', textTransform:'uppercase', padding:'8px 10px', textAlign:'left', borderBottom:'1px solid var(--border)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {active.statement.transactions.map((tx,i) => (
                    <tr key={i}>
                      <td style={{ fontSize:12, padding:'9px 10px', borderBottom:'1px solid var(--border)', fontFamily:'var(--mono)', color:'var(--t3)' }}>{tx.date}</td>
                      <td style={{ fontSize:13, padding:'9px 10px', borderBottom:'1px solid var(--border)', fontWeight:500 }}>{tx.description}</td>
                      <td style={{ padding:'9px 10px', borderBottom:'1px solid var(--border)' }}>
                        <span style={{ fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:20, background:tx.ledger==='business'?'var(--iris-l)':'var(--surface)', color:tx.ledger==='business'?'var(--iris)':'var(--t3)' }}>{tx.ledger}</span>
                      </td>
                      <td style={{ fontSize:12, padding:'9px 10px', borderBottom:'1px solid var(--border)', color:'var(--t2)' }}>{tx.category}</td>
                      <td style={{ padding:'9px 10px', borderBottom:'1px solid var(--border)' }}>
                        {tx.deductible && <span style={{ fontSize:11, fontWeight:600, color:'var(--success)' }}>✓ {tx.deductionCategory}</span>}
                      </td>
                      <td style={{ fontSize:13, padding:'9px 10px', borderBottom:'1px solid var(--border)', fontFamily:'var(--mono)', fontWeight:600, color:tx.type==='income'?'var(--success)':'var(--danger)', textAlign:'right' }}>
                        {tx.type==='income'?'+':'-'}${Math.abs(tx.amount).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>)}
      </div>
    </div>
  )
}
