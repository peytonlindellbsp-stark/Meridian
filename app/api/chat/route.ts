import { NextRequest, NextResponse } from 'next/server'
import { kv } from '@vercel/kv'
import { anthropic, getSystemPrompt, MODEL } from '@/lib/ai'
import { getData } from '@/lib/db'

export const maxDuration = 30

const AGENTS = ['IRIS', 'BRUCE', 'CLEO', 'OFFICE']
const MAX_MESSAGES = 12
const MAX_CHARS = 4000
const HOURLY_LIMIT = 30

type Msg = { role: 'user' | 'assistant'; content: string }

function isMsg(m: unknown): m is Msg {
  const x = m as Msg
  return !!x && (x.role === 'user' || x.role === 'assistant') && typeof x.content === 'string'
}

// Simple per-IP limit so a public demo can't run up the API bill
async function overLimit(req: NextRequest): Promise<boolean> {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    const key = `meridian:rl:${ip}:${new Date().toISOString().slice(0, 13)}`
    const count = await kv.incr(key)
    if (count === 1) await kv.expire(key, 3600)
    return count > HOURLY_LIMIT
  } catch {
    return false // if the limiter is unavailable, don't take the app down
  }
}

export async function POST(req: NextRequest) {
  try {
    if (await overLimit(req)) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })
    }

    const body = await req.json()
    const agent = AGENTS.includes(body?.agent) ? body.agent : 'OFFICE'

    const raw: unknown[] = Array.isArray(body?.messages) ? body.messages : []
    const messages: Msg[] = raw
      .filter(isMsg)
      .slice(-MAX_MESSAGES)
      .map(m => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
    while (messages.length && messages[0].role !== 'user') messages.shift()
    if (messages.length === 0) {
      return NextResponse.json({ error: 'No message provided.' }, { status: 400 })
    }

    const data = await getData()
    const system = getSystemPrompt(agent, data)
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system,
      messages,
    })
    const reply = response.content
      .filter(b => b.type === 'text')
      .map(b => (b as { type: 'text'; text: string }).text)
      .join('')
    return NextResponse.json({ reply })
  } catch (err) {
    console.error('chat route error:', err)
    return NextResponse.json({ error: 'The assistant is unavailable right now. Please try again.' }, { status: 500 })
  }
}
