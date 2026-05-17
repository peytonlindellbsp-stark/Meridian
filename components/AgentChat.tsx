'use client'
import { useState, useRef, useEffect } from 'react'
import { AgentId, AGENT_META } from '@/lib/types'

interface Msg { role: 'user' | 'assistant'; content: string }

const QUICK: Record<string, string[]> = {
  OFFICE: ['Where do I start?', 'What are my biggest risks right now?', 'Give me my financial snapshot'],
  IRIS: ['What can I write off right now?', 'How much do I owe quarterly?', 'How do I pay less tax this year?', 'Should I form an S-Corp?'],
  BRUCE: ['Build my monthly budget', 'What are my personal vs business expenses?', 'What is my real free cashflow?'],
  CLEO: ['Best credit cards to apply for?', 'How close am I to my goals?', 'Give me a 12-month wealth plan'],
}

export default function AgentChat({ agent, height = 480 }: { agent: AgentId | 'OFFICE'; height?: number }) {
  const meta = agent === 'OFFICE' ? { color: '#1648c8', light: '#e8effe', label: 'Finance Office' } : AGENT_META[agent as AgentId]
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const prevAgent = useRef(agent)

  useEffect(() => {
    if (prevAgent.current !== agent) { prevAgent.current = agent; setMsgs([]) }
  }, [agent])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, loading])

  const send = async (text: string) => {
    if (!text.trim() || loading) return
    const updated = [...msgs, { role: 'user' as const, content: text }]
    setMsgs(updated); setInput(''); setLoading(true)
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: updated, agent }) })
      const d = await res.json()
      setMsgs(m => [...m, { role: 'assistant', content: d.reply || 'Error. Try again.' }])
    } catch { setMsgs(m => [...m, { role: 'assistant', content: 'Connection error.' }]) }
    setLoading(false)
  }

  const name = agent === 'OFFICE' ? 'Finance Office' : agent
  const init = agent === 'OFFICE' ? 'FO' : agent[0]

  return (
    <div style={{ display:'flex',flexDirection:'column',height }}>
      <div style={{ display:'flex',flexWrap:'wrap',gap:5,padding:'.65rem',borderBottom:'1px solid var(--border)' }}>
        {(QUICK[agent]||QUICK.OFFICE).map((q,i) => (
          <button key={i} onClick={() => send(q)} style={{ fontSize:11,fontWeight:500,padding:'4px 10px',borderRadius:20,border:`1px solid ${meta.color}35`,color:meta.color,background:'white',cursor:'pointer' }}>{q}</button>
        ))}
      </div>
      <div style={{ flex:1,overflowY:'auto',padding:'1rem',display:'flex',flexDirection:'column',gap:10 }}>
        {msgs.length === 0 && (
          <div style={{ display:'flex',flexDirection:'column',alignItems:'center',gap:8,padding:'1.5rem',textAlign:'center' }}>
            <div style={{ width:36,height:36,borderRadius:8,background:meta.light,color:meta.color,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700 }}>{init}</div>
            <p style={{ fontSize:12,color:meta.color,maxWidth:240,lineHeight:1.5 }}>{name} ready. I have your live financial data.</p>
          </div>
        )}
        {msgs.map((m,i) => (
          <div key={i} style={{ display:'flex',gap:8,alignItems:'flex-start',flexDirection:m.role==='user'?'row-reverse':'row' }}>
            {m.role==='assistant' && <div style={{ width:26,height:26,borderRadius:6,background:meta.light,color:meta.color,display:'flex',alignItems:'center',justifyContent:'center',fontSize:9,fontWeight:700,flexShrink:0 }}>{init}</div>}
            <div style={{ maxWidth:'82%',fontSize:13,lineHeight:1.65,padding:'.6rem .85rem',borderRadius:m.role==='user'?'12px 3px 12px 12px':'3px 12px 12px 12px',background:m.role==='user'?'var(--t1)':'var(--surface)',color:m.role==='user'?'white':'var(--t1)',whiteSpace:'pre-wrap' }}>{m.content}</div>
          </div>
        ))}
        {loading && (
          <div style={{ display:'flex',gap:8,alignItems:'flex-start' }}>
            <div style={{ width:26,height:26,borderRadius:6,background:meta.light,color:meta.color,display:'flex',alignItems:'center',justifyContent:'center',fontSize:9,fontWeight:700 }}>{init}</div>
            <div style={{ background:'var(--surface)',borderRadius:'3px 12px 12px 12px',padding:'.6rem .85rem',display:'flex',gap:4,alignItems:'center' }}>
              {[0,1,2].map(i => <span key={i} style={{ width:6,height:6,borderRadius:'50%',background:'var(--t3)',display:'inline-block',animation:`pulse 1.2s ${i*.2}s ease-in-out infinite` }}/>)}
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>
      <style>{`@keyframes pulse{0%,80%,100%{opacity:.3;transform:scale(.85)}40%{opacity:1;transform:scale(1.1)}}`}</style>
      <div style={{ display:'flex',gap:6,padding:'.65rem',borderTop:'1px solid var(--border)' }}>
        <input className="input" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key==='Enter'&&send(input)} placeholder={`Ask ${name}...`} disabled={loading} style={{ background:'var(--surface)' }}/>
        <button onClick={() => send(input)} disabled={loading||!input.trim()} style={{ width:36,height:36,borderRadius:'var(--r)',background:meta.color,color:'white',border:'none',fontSize:16,flexShrink:0,opacity:loading||!input.trim()?0.5:1 }}>→</button>
      </div>
    </div>
  )
}
