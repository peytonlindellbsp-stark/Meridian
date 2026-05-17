'use client'
import { useState } from 'react'
import { IncomeStream, IncomeType } from '@/lib/types'

const TYPE_LABELS: Record<IncomeType, string> = {
  trading: 'Trading / Prop Firm',
  business: 'Business Revenue',
  w2: 'W2 Job',
  freelance: 'Freelance',
  real_estate: 'Real Estate',
  other: 'Other',
}

const TYPE_COLORS: Record<IncomeType, string> = {
  trading: '#1648c8',
  business: '#047857',
  w2: '#0369a1',
  freelance: '#6d28d9',
  real_estate: '#b45309',
  other: '#4b5563',
}

export default function IncomeStreams({ streams }: { streams: IncomeStream[] }) {
  const [list, setList] = useState<IncomeStream[]>(streams)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name: '', type: 'trading' as IncomeType, monthlyEstimate: '', taxWithheld: false, notes: '' })
  const [saving, setSaving] = useState(false)

  const totalMonthly = list.filter(s => s.active).reduce((s, i) => s + i.monthlyEstimate, 0)

  const call = async (body: object) => {
    const res = await fetch('/api/income', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const d = await res.json()
    setList(d.streams)
  }

  const add = async () => {
    if (!form.name || !form.monthlyEstimate) return
    setSaving(true)
    await call({ action: 'add', stream: { ...form, monthlyEstimate: parseFloat(form.monthlyEstimate), active: true } })
    setForm({ name: '', type: 'trading', monthlyEstimate: '', taxWithheld: false, notes: '' })
    setShowAdd(false)
    setSaving(false)
  }

  return (
    <div className="card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <div className="section-title">Income Streams</div>
          <div style={{ fontSize: 12, color: 'var(--t3)', marginTop: 2 }}>
            {list.filter(s => s.active).length} active · <strong>${totalMonthly.toLocaleString()}/mo estimated</strong>
          </div>
        </div>
        <button className="btn-ghost" style={{ fontSize: 12, padding: '5px 12px' }} onClick={() => setShowAdd(v => !v)}>
          {showAdd ? 'Cancel' : '+ Add Stream'}
        </button>
      </div>

      {showAdd && (
        <div style={{ background: 'var(--off)', borderRadius: 'var(--r)', padding: '1rem', marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <div className="label" style={{ marginBottom: 4 }}>Stream Name</div>
              <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. APEX Payout" />
            </div>
            <div>
              <div className="label" style={{ marginBottom: 4 }}>Type</div>
              <select className="input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as IncomeType }))}>
                {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <div className="label" style={{ marginBottom: 4 }}>Monthly Estimate ($)</div>
              <input className="input" type="number" value={form.monthlyEstimate} onChange={e => setForm(f => ({ ...f, monthlyEstimate: e.target.value }))} placeholder="0" />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 2 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.taxWithheld} onChange={e => setForm(f => ({ ...f, taxWithheld: e.target.checked }))} />
                Taxes withheld (W2)
              </label>
            </div>
          </div>
          <input className="input" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Notes (optional)" />
          <button className="btn-primary" style={{ alignSelf: 'flex-end' }} onClick={add} disabled={saving}>
            {saving ? 'Adding...' : 'Add Stream'}
          </button>
        </div>
      )}

      {list.length === 0 && !showAdd && (
        <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--t3)', fontSize: 13 }}>
          No income streams yet. Add your trading, business, or job income.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {list.map(stream => (
          <div key={stream.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 'var(--r)', background: stream.active ? 'var(--off)' : 'var(--surface)', border: '1px solid var(--border)', opacity: stream.active ? 1 : 0.55 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: stream.active ? TYPE_COLORS[stream.type] : 'var(--t3)', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{stream.name}</div>
              <div style={{ fontSize: 11, color: 'var(--t3)' }}>
                {TYPE_LABELS[stream.type]}{stream.taxWithheld ? ' · taxes withheld' : ' · self-pay taxes'}
                {stream.notes ? ` · ${stream.notes}` : ''}
              </div>
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--mono)', color: 'var(--t1)' }}>
              ${stream.monthlyEstimate.toLocaleString()}/mo
            </div>
            <button onClick={() => call({ action: 'toggle', id: stream.id })} style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, border: `1px solid ${stream.active ? 'var(--border)' : 'var(--cleo)'}`, background: stream.active ? 'var(--surface)' : 'var(--cleo-l)', color: stream.active ? 'var(--t3)' : 'var(--cleo)', cursor: 'pointer' }}>
              {stream.active ? 'Pause' : 'Activate'}
            </button>
            <button onClick={() => call({ action: 'delete', id: stream.id })} style={{ fontSize: 12, color: 'var(--t3)', background: 'none', border: 'none', cursor: 'pointer', padding: '0 4px' }}>✕</button>
          </div>
        ))}
      </div>
    </div>
  )
}
