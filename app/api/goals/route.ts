import { NextRequest, NextResponse } from 'next/server'
import { getData, saveData } from '@/lib/db'
import { FinancialGoal } from '@/lib/types'

export async function GET() {
  const data = await getData()
  return NextResponse.json({ goals: data.goals })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const data = await getData()
  if (body.action === 'add') {
    const goal: FinancialGoal = { ...body.goal, id: `goal-${Date.now()}`, completed: false }
    data.goals.push(goal)
  } else if (body.action === 'update') {
    data.goals = data.goals.map(g => g.id === body.goal.id ? body.goal : g)
  } else if (body.action === 'delete') {
    data.goals = data.goals.filter(g => g.id !== body.id)
  } else if (body.action === 'complete') {
    data.goals = data.goals.map(g => g.id === body.id ? { ...g, completed: true } : g)
  }
  await saveData(data)
  return NextResponse.json({ goals: data.goals })
}
