'use client'
import { useState } from 'react'
import { IncomeStream } from '@/lib/types'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

export default function UploadModal({ streams, onClose }: { streams: IncomeStream[]; onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [month, setMonth] = useState(MONTHS[new Date().getMonth() - 1] || 'January')
  const [year, setYear] = useState(new Date().getFullYear().toString())
  const [income, setIncome] = useState('')
  const [streamId, setStreamId] = useState(streams[0]?.id || '')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!file || !month) return setStatus('Select a PDF and month.')
    setLoading(true)
    setStatus('Reading PDF...')
    try {
      const fd = new FormData()
      fd.append('pdf', file)
      fd.append('month', month)
      fd.append('year', year)
      fd.append('manualIncome', income)
      fd.append('streamId', streamId)
      setStatus('BRUCE is analyzing transactions (personal vs business)...')
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const d = await res.json()
      if (d.error) { setStatus('Error: ' + d.error); setLoading(false); return }
      setStatus('IRIS calculating tax exposure and write-offs...')
      await new Promise(r => setTimeout(r, 600))
      setStatus('CLEO updating wealth and goals...')
      await new Promise(r => setTimeout(r, 600))
      setStatus('CFO report generated ✓ Reloading...')
      setTimeout(onClose, 1000)
    } catch { setStatus('Upload failed. Try again.'); setLoading(false) }
  }

  return (
    <div style={{ position:'fixed',inset:0,background:'rgba(7,17,31,.45)',zIndex:300,display:'flex',alignItems:'center',justifyContent:'center' }} onClick={e => e.target===e.currentTarget&&onClose()}>
      <div className="card" style={{ width:460,maxWidth:'95vw',overflow:'hidden' }}>
        <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'1.25rem 1.5rem',borderBottom:'1px solid var(--border)' }}>
          <h2 style={{ fontSize:16,fontWeight:600 }}>Upload Bank Statement</h2>
          <button onClick={onClose} style={{ background:'var(--surface)',border:'none',borderRadius:6,width:28,height:28,cursor:'pointer',color:'var(--t2)' }}>✕</button>
        </div>
        <div style={{ padding:'1.5rem',display:'flex',flexDirection:'column',gap:14 }}>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:12 }}>
            <div>
              <div className="label" style={{ marginBottom:4 }}>Month</div>
              <select className="input" value={month} onChange={e => setMonth(e.target.value)}>
                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <div className="label" style={{ marginBottom:4 }}>Year</div>
              <input className="input" type="number" value={year} onChange={e => setYear(e.target.value)} />
            </div>
          </div>
          {streams.length > 0 && (
            <div>
              <div className="label" style={{ marginBottom:4 }}>Income Stream (for payout)</div>
              <select className="input" value={streamId} onChange={e => setStreamId(e.target.value)}>
                <option value="">None</option>
                {streams.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          )}
          <div>
            <div className="label" style={{ marginBottom:4 }}>Trading / Prop Firm Income not on statement ($)</div>
            <input className="input" type="number" value={income} onChange={e => setIncome(e.target.value)} placeholder="0" />
          </div>
          <div>
            <div className="label" style={{ marginBottom:4 }}>Bank Statement PDF</div>
            <div onClick={() => document.getElementById('pdf-in')?.click()} style={{ border:'1.5px dashed var(--border-strong)',borderRadius:'var(--r)',padding:'1.25rem',textAlign:'center',cursor:'pointer' }}>
              {file ? <span style={{ fontSize:13,fontWeight:500,color:'var(--accent)' }}>{file.name}</span> : <span style={{ fontSize:13,color:'var(--t3)' }}>Click to select PDF</span>}
              <input id="pdf-in" type="file" accept=".pdf" style={{ display:'none' }} onChange={e => setFile(e.target.files?.[0]||null)} />
            </div>
          </div>
          {status && <div style={{ fontSize:13,color:'var(--accent)',background:'var(--accent-l)',borderRadius:'var(--r)',padding:'10px 14px' }}>{status}</div>}
          <button className="btn-primary" onClick={submit} disabled={loading}>{loading?'Processing...':'Analyze Statement →'}</button>
        </div>
      </div>
    </div>
  )
}
