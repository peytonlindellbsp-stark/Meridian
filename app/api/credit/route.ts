import { NextRequest, NextResponse } from 'next/server'
import { getData, saveData } from '@/lib/db'
import { CreditEntry, CreditCard, Liability } from '@/lib/types'

export async function GET() {
  const data = await getData()
  return NextResponse.json({ history: data.creditHistory, cards: data.creditCards, liabilities: data.liabilities })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const data = await getData()

  if (body.action === 'add_score') {
    const entry: CreditEntry = { ...body.entry, id: `credit-${Date.now()}` }
    data.creditHistory = [...data.creditHistory, entry].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  } else if (body.action === 'add_card') {
    const card: CreditCard = { ...body.card, id: `card-${Date.now()}` }
    data.creditCards.push(card)
  } else if (body.action === 'delete_card') {
    data.creditCards = data.creditCards.filter(c => c.id !== body.id)
  } else if (body.action === 'add_liability') {
    const liability: Liability = { ...body.liability, id: `liab-${Date.now()}` }
    data.liabilities.push(liability)
  } else if (body.action === 'delete_liability') {
    data.liabilities = data.liabilities.filter(l => l.id !== body.id)
  } else if (body.action === 'update_liability') {
    data.liabilities = data.liabilities.map(l => l.id === body.liability.id ? body.liability : l)
  }

  await saveData(data)
  return NextResponse.json({ history: data.creditHistory, cards: data.creditCards, liabilities: data.liabilities })
}
