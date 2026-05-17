import { NextRequest, NextResponse } from 'next/server'
import { getData, saveData } from '@/lib/db'
import { IncomeStream } from '@/lib/types'

export async function GET() {
  const data = await getData()
  return NextResponse.json({ streams: data.incomeStreams })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const data = await getData()
  if (body.action === 'add') {
    const stream: IncomeStream = { ...body.stream, id: `stream-${Date.now()}` }
    data.incomeStreams.push(stream)
  } else if (body.action === 'toggle') {
    data.incomeStreams = data.incomeStreams.map(s => s.id === body.id ? { ...s, active: !s.active } : s)
  } else if (body.action === 'delete') {
    data.incomeStreams = data.incomeStreams.filter(s => s.id !== body.id)
  } else if (body.action === 'update') {
    data.incomeStreams = data.incomeStreams.map(s => s.id === body.stream.id ? body.stream : s)
  }
  await saveData(data)
  return NextResponse.json({ streams: data.incomeStreams })
}
