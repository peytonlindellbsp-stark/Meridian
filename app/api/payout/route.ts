import { NextRequest, NextResponse } from 'next/server'
import { getData, saveData } from '@/lib/db'
import { PayoutEntry, TAX_RATE } from '@/lib/types'

export async function GET() {
  const data = await getData()
  return NextResponse.json({ payouts: data.payouts })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const data = await getData()
  if (body.action === 'add') {
    const payout: PayoutEntry = { ...body.payout, id: `payout-${Date.now()}` }
    data.payouts.push(payout)
    data.taxRecord.totalIncome += payout.amount
    data.taxRecord.taxBucketBalance += payout.amount * TAX_RATE
    data.taxRecord.estimatedOwed = data.taxRecord.totalIncome * TAX_RATE
    const monthsElapsed = new Date().getMonth() + 1
    data.taxRecord.projectedAnnualIncome = (data.taxRecord.totalIncome / monthsElapsed) * 12
    data.taxRecord.projectedAnnualTax = data.taxRecord.projectedAnnualIncome * TAX_RATE
  } else if (body.action === 'delete') {
    const payout = data.payouts.find(p => p.id === body.id)
    if (payout) {
      data.taxRecord.totalIncome -= payout.amount
      data.taxRecord.taxBucketBalance -= payout.amount * TAX_RATE
      data.taxRecord.estimatedOwed = data.taxRecord.totalIncome * TAX_RATE
    }
    data.payouts = data.payouts.filter(p => p.id !== body.id)
  }
  await saveData(data)
  return NextResponse.json({ payouts: data.payouts })
}
