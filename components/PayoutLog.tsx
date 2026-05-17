'use client'
import { useState } from 'react'
import { IncomeStream, PayoutEntry } from '@/lib/types'

export default function PayoutLog({ payouts, streams, onClose }: { payouts: PayoutEntry[]; streams: IncomeStream[]; onClose: () => void }) {
  const [list, setList] = useState<PayoutEntry[]>(payouts)
  const [form, setForm] = useState({ streamId: streams[0]?.id || '', date: new Date().toISOString().split('T')[0], amount: '', notes: '', category: 'business' as 'personal' | 'business' })
  const [saving, setSaving] = useState(false)

  const call = async (body: object) => {
    const res = await fetch('/api/payout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const d = await res.json()
    setList(d.payouts)
  }

  const add = async () => {
    if (!form.amount || !form.streamId) return
    setSaving(true)
    const stream = streams.find(s => s.id === form.streamId)
    await call({ action: 'add', payout: { ...form, amount: parseFloat(form.amount), streamName: stream?.name || 'Unknown' } })
    setForm(f => ({ ...f, amount: '', notes: '' }))
    setSaving(false)
  }

  const totalPayouts = list.reduce((s, p) => s + p.amount, 0)

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(7,17,31,.45)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="card" style={{ width: 520, maxWidth: '95vw', maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Payout Log</h2>
            <div style={{ fontSize: 12, color: 'var(--t3)', marginTop: 2 }}>Total: ${totalPayouts.toLocaleString()} across {list.length} payouts</div>
          </div>
          <button onClick={onClose} style={{ background: 'var(--surface)', border: 'none', borderRadius: 6, width: 28, height: 28, cursor: 'pointer', color: 'var(--t2)' }}>✕</button>
        </div>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <div className="label" style={{ marginBottom: 4 }}>Income Stream</div>
              <select className="input" value={form.streamId} onChange={e => setForm(f => ({ ...f, streamId: e.target.value }))}>
                {streams.length === 0 && <option value="">Add a stream first</option>}
                {streams.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <div className="label" style={{ marginBottom: 4 }}>Date</div>
              <input className="input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            </div>
            <div>
              <div className="label" style={{ marginBottom: 4 }}>Amount ($)</div>
              <input className="input" type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} placeholder="0" />
            </div>
            <div>
              <div className="label" style={{ marginBottom: 4 }}>Ledger</div>
              <select className="input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as 'personal' | 'business' }))}>
                <option value="business">Business</option>
                <option value="personal">Personal</option>
              </select>
            </div>
          </div>
          <input className="input" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Notes (optional)" />
          <button className="btn-primary" style={{ alignSelf: 'flex-end' }} onClick={add} disabled={saving || !form.amount}>
            {saving ? 'Logging...' : 'Log Payout'}
          </button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 1.5rem' }}>
          {list.length === 0 && <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--t3)', fontSize: 13 }}>No payouts logged yet.</div>}
          {[...list].reverse().map(p => (
            <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{p.streamName}</div>
                <div style={{ fontSize: 11, color: 'var(--t3)' }}>{p.date} · {p.category}{p.notes ? ` · ${p.notes}` : ''}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontFamily: 'var(--mono)', fontWeight: 600, fontSize: 13, color: 'var(--success)' }}>+${p.amount.toLocaleString()}</span>
                <button onClick={() => call({ action: 'delete', id: p.id })} style={{ fontSize: 11, color: 'var(--t3)', background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
