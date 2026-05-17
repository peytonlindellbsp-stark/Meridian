import { NextRequest, NextResponse } from 'next/server'
import { anthropic, getSystemPrompt } from '@/lib/ai'
import { getData } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { messages, agent } = await req.json()
    const data = await getData()
    const system = getSystemPrompt(agent, data)
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system,
      messages,
    })
    const reply = response.content.filter(b => b.type === 'text').map(b => (b as { type: 'text'; text: string }).text).join('')
    return NextResponse.json({ reply })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
