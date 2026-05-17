'use client'
import { useState } from 'react'
import { AppData, AgentId, AGENT_META, WriteOffAlert } from '@/lib/types'
import AgentChat from './AgentChat'
import UploadModal from './UploadModal'
import IncomeStreams from './IncomeStreams'
import PayoutLog from './PayoutLog'
import NetWorthChart from './NetWorthChart'

const fmt = (n: number) => '$' + Math.round(n).toLocaleString()

export default function DashboardClient({ data, writeOffAlerts }: { data: AppData; writeOffAlerts: WriteOffAlert[] }) {
  const [agent, setAgent] = useState<AgentId | 'OFFICE'>('OFFICE')
  const [showUpload, setShowUpload] = useState(false)
  const [showPayouts, setShowPayouts] = useState(false)

  const latest = data.statements[data.statements.length - 1]
  const latestReport = data.reports[data.reports.length - 1]
  const totalAssets = data.portfolio.reduce((s, p) => s + p.value, 0)
  const totalLiab = data.liabilities.reduce((s, l) => s + l.balance, 0)
  const netWorth = totalAssets - totalLiab
  const latestCredit = data.creditHistory[data.creditHistory.length - 1]
  const totalWriteOffSavings = writeOffAlerts.reduce((s, a) => s + a.savingsAmount, 0)
  const openGoals = data.goals.filter(g => !g.completed)
  const monthlyBurn = data.recurringExpenses.filter(r => r.frequency === 'monthly').reduce((s, r) => s + r.amount, 0)
  const sc = latestReport?.scorecard

  return (
    <div className="page">
      <div style={{ display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:'1.5rem' }}>
        <div>
          <h1 className="page-title">Financial Command Center</h1>
          <p className="page-sub">Wayne Enterprises · TITAN Finance Office v3</p>
        </div>
        <div style={{ display:'flex',gap:8 }}>
          <button className="btn-ghost" onClick={() => setShowPayouts(true)}>Log Payout</button>
          <button className="btn-primary" onClick={() => setShowUpload(true)}>Upload Statement</button>
        </div>
      </div>

      {showUpload && <UploadModal streams={data.incomeStreams} onClose={() => { setShowUpload(false); window.location.reload() }} />}
      {showPayouts && <PayoutLog payouts={data.payouts} streams={data.incomeStreams} onClose={() => { setShowPayouts(false); window.location.reload() }} />}

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12,marginBottom:'1.25rem' }}>
        {[
          { label: 'Net Worth', value: fmt(netWorth), sub: `${fmt(totalAssets)} assets`, color: netWorth >= 0 ? 'var(--success)' : 'var(--danger)' },
          { label: 'This Month Income', value: latest ? fmt(latest.totalIncome) : '—', sub: latest ? `${latest.month} ${latest.year}` : 'No statement' },
          { label: 'Monthly Savings', value: latest ? fmt(latest.netSavings) : '—', sub: latest ? `${latest.totalIncome > 0 ? Math.round(latest.netSavings/latest.totalIncome*100) : 0}% rate` : '', color: latest && latest.netSavings >= 0 ? 'var(--success)' : 'var(--danger)' },
          { label: 'Tax Bucket', value: fmt(data.taxRecord.taxBucketBalance), sub: `${fmt(data.taxRecord.estimatedOwed)} owed`, color: 'var(--warn)' },
          { label: 'Write-off Savings', value: fmt(totalWriteOffSavings), sub: `${writeOffAlerts.length} opportunities`, color: 'var(--iris)' },
          { label: 'Credit Score', value: latestCredit ? String(latestCredit.score) : '—', sub: latestCredit ? latestCredit.bureau : 'Not tracked' },
          { label: 'Monthly Burn', value: fmt(monthlyBurn), sub: 'Fixed recurring' },
          { label: 'Open Goals', value: String(openGoals.length), sub: `${data.goals.filter(g=>g.completed).length} completed` },
        ].map((m, i) => (
          <div key={i} className="card" style={{ padding:'1rem 1.15rem' }}>
            <div className="label" style={{ marginBottom:6 }}>{m.label}</div>
            <div style={{ fontSize:20,fontWeight:600,color:m.color||'var(--t1)',letterSpacing:'-.01em' }}>{m.value}</div>
            <div style={{ fontSize:11,color:'var(--t3)',marginTop:3 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      {writeOffAlerts.length > 0 && (
        <div className="card" style={{ padding:'1rem 1.25rem',marginBottom:'1.25rem',borderLeft:'3px solid var(--iris)' }}>
          <div style={{ display:'flex',alignItems:'center',gap:8,marginBottom:10 }}>
            <span className="badge badge-iris">IRIS · Tax Savings</span>
            <span style={{ fontSize:12,color:'var(--t2)' }}>You have <strong>{fmt(totalWriteOffSavings)}</strong> in potential tax savings available</span>
          </div>
          <div style={{ display:'flex',flexWrap:'wrap',gap:8 }}>
            {writeOffAlerts.slice(0,4).map(a => (
              <div key={a.id} style={{ background:a.type==='spend_now'?'var(--warn-l)':'var(--iris-l)',borderRadius:'var(--r)',padding:'6px 12px',fontSize:12 }}>
                <span style={{ fontWeight:600,color:a.type==='spend_now'?'var(--warn)':'var(--iris)' }}>{a.type==='spend_now'?'⚡':'💡'} {a.message}</span>
                <span style={{ color:'var(--t3)',marginLeft:6 }}>saves {fmt(a.savingsAmount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display:'grid',gridTemplateColumns:'1fr 370px',gap:16,alignItems:'start' }}>
        <div style={{ display:'flex',flexDirection:'column',gap:16 }}>
          <IncomeStreams streams={data.incomeStreams} />

          {sc && (
            <div className="card" style={{ padding:'1.25rem' }}>
              <div className="section-title" style={{ marginBottom:12 }}>Monthly Scorecard — {latestReport.month} {latestReport.year}</div>
              <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10 }}>
                {[
                  { label:'Overall', val:sc.overall },
                  { label:'Savings Rate', val:sc.savingsRate },
                  { label:'Tax Prep', val:sc.taxPreparedness },
                  { label:'Debt Ratio', val:sc.debtRatio },
                  { label:'Goal Progress', val:sc.goalProgress },
                  { label:'Investment Growth', val:sc.investmentGrowth },
                ].map(s => (
                  <div key={s.label} style={{ textAlign:'center',background:'var(--off)',borderRadius:'var(--r)',padding:'.75rem' }}>
                    <div style={{ fontSize:22,fontWeight:700,color:s.val>=70?'var(--success)':s.val>=50?'var(--warn)':'var(--danger)' }}>{s.val}</div>
                    <div style={{ fontSize:11,color:'var(--t3)',marginTop:2 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {latestReport && (
            <div className="card" style={{ padding:'1.25rem' }}>
              <div className="section-title" style={{ marginBottom:12 }}>CFO Report — {latestReport.month} {latestReport.year}</div>
              <div style={{ display:'flex',flexDirection:'column',gap:12 }}>
                {[
                  { id:'IRIS', advice:latestReport.irisAdvice },
                  { id:'BRUCE', advice:latestReport.bruceAdvice },
                  { id:'CLEO', advice:latestReport.cleoAdvice },
                ].map(a => (
                  <div key={a.id} style={{ display:'flex',flexDirection:'column',gap:5 }}>
                    <span className={`badge badge-${a.id.toLowerCase()}`}>{a.id} · {AGENT_META[a.id as AgentId].label}</span>
                    <p style={{ fontSize:13,color:'var(--t2)',lineHeight:1.65 }}>{a.advice}</p>
                  </div>
                ))}
              </div>
              {latestReport.alerts.length > 0 && (
                <div style={{ marginTop:12,display:'flex',flexDirection:'column',gap:6 }}>
                  {latestReport.alerts.map((a,i) => (
                    <div key={i} style={{ fontSize:12,fontWeight:500,color:'var(--warn)',background:'var(--warn-l)',borderRadius:'var(--r)',padding:'7px 12px' }}>⚠ {a}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          {data.netWorthHistory.length > 0 && <NetWorthChart data={data.netWorthHistory} />}

          {latest && latest.transactions.length > 0 && (
            <div className="card" style={{ padding:'1.25rem' }}>
              <div className="section-title" style={{ marginBottom:12 }}>Recent Transactions — {latest.month} {latest.year}</div>
              {latest.transactions.slice(0,12).map((tx, i) => (
                <div key={i} style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'9px 0',borderBottom:i<11?'1px solid var(--border)':'none' }}>
                  <div>
                    <div style={{ fontSize:13,fontWeight:500 }}>{tx.description}</div>
                    <div style={{ fontSize:11,color:'var(--t3)',marginTop:1 }}>
                      {tx.date} · <span style={{ color:tx.ledger==='business'?'var(--iris)':'var(--t3)' }}>{tx.ledger}</span>
                      {tx.deductible && <span style={{ color:'var(--success)',marginLeft:4 }}>· deductible</span>}
                    </div>
                  </div>
                  <span style={{ fontFamily:'var(--mono)',fontWeight:600,fontSize:13,color:tx.type==='income'?'var(--success)':'var(--danger)' }}>
                    {tx.type==='income'?'+':'-'}{fmt(Math.abs(tx.amount))}
                  </span>
                </div>
              ))}
            </div>
          )}

          {data.statements.length === 0 && (
            <div className="card" style={{ padding:'3rem 2rem',textAlign:'center',display:'flex',flexDirection:'column',alignItems:'center',gap:12 }}>
              <div style={{ fontSize:40 }}>📊</div>
              <h2 style={{ fontSize:17,fontWeight:600 }}>Upload your first bank statement</h2>
              <p style={{ fontSize:13,color:'var(--t2)',maxWidth:360,lineHeight:1.6 }}>BRUCE parses every transaction (personal vs business), IRIS calculates your tax exposure and write-offs, CLEO maps your wealth trajectory.</p>
              <button className="btn-primary" onClick={() => setShowUpload(true)}>Upload PDF Statement</button>
            </div>
          )}
        </div>

        <div className="card" style={{ position:'sticky',top:76,overflow:'hidden' }}>
          <div style={{ display:'flex',gap:4,padding:'.65rem',borderBottom:'1px solid var(--border)' }}>
            {(['OFFICE','IRIS','BRUCE','CLEO'] as const).map(id => {
              const meta = id==='OFFICE' ? { color:'#1648c8',light:'var(--accent-l)' } : AGENT_META[id]
              return (
                <button key={id} onClick={() => setAgent(id)} style={{
                  flex:1,fontSize:11,fontWeight:700,padding:'6px 4px',borderRadius:6,letterSpacing:'.04em',
                  border:`1px solid ${agent===id ? meta.color+'40' : 'transparent'}`,
                  background:agent===id ? meta.light : 'transparent',
                  color:agent===id ? meta.color : 'var(--t3)',cursor:'pointer'
                }}>{id==='OFFICE'?'ALL':id}</button>
              )
            })}
          </div>
          <AgentChat agent={agent} height={520} />
        </div>
      </div>
    </div>
  )
}
