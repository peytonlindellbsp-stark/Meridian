import { NextRequest, NextResponse } from 'next/server'
import { getData, saveData } from '@/lib/db'
import { generateWriteOffAlerts } from '@/lib/ai'

export async function GET() {
  const data = await getData()
  const alerts = await generateWriteOffAlerts(data)
  return NextResponse.json({ categories: data.writeOffCategories, alerts })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const data = await getData()
  if (body.action === 'update_spent') {
    data.writeOffCategories = data.writeOffCategories.map(w =>
      w.id === body.id ? { ...w, spent: body.spent } : w
    )
  } else if (body.action === 'update_budget') {
    data.writeOffCategories = data.writeOffCategories.map(w =>
      w.id === body.id ? { ...w, annualBudget: body.budget } : w
    )
  } else if (body.action === 'log_expense') {
    data.writeOffCategories = data.writeOffCategories.map(w =>
      w.id === body.id ? { ...w, spent: w.spent + body.amount } : w
    )
    data.taxRecord.businessIncome += body.amount
  }
  await saveData(data)
  const alerts = await generateWriteOffAlerts(data)
  return NextResponse.json({ categories: data.writeOffCategories, alerts })
}
