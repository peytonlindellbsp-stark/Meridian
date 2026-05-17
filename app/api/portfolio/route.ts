import { NextRequest, NextResponse } from 'next/server'
import { getData, saveData } from '@/lib/db'
import { PortfolioPosition } from '@/lib/types'

export async function GET() {
  const data = await getData()
  return NextResponse.json({ portfolio: data.portfolio })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const data = await getData()
  if (body.action === 'add') {
    const pos: PortfolioPosition = { ...body.position, id: `pos-${Date.now()}` }
    data.portfolio.push(pos)
  } else if (body.action === 'delete') {
    data.portfolio = data.portfolio.filter(p => p.id !== body.id)
  } else if (body.action === 'update') {
    data.portfolio = data.portfolio.map(p => p.id === body.position.id ? body.position : p)
  }
  const total = data.portfolio.reduce((s, p) => s + p.value, 0)
  const totalLiab = data.liabilities.reduce((s, l) => s + l.balance, 0)
  const now = new Date()
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December']
  const month = months[now.getMonth()]
  const year = now.getFullYear()
  data.netWorthHistory = [
    ...data.netWorthHistory.filter(e => !(e.month === month && e.year === year)),
    {
      month, year,
      totalAssets: total + data.taxRecord.taxBucketBalance,
      totalLiabilities: totalLiab,
      netWorth: total + data.taxRecord.taxBucketBalance - totalLiab,
      breakdown: {
        cash: data.portfolio.filter(p => p.type === 'cash').reduce((s, p) => s + p.value, 0),
        trading: data.portfolio.filter(p => ['trading','stocks'].includes(p.type)).reduce((s, p) => s + p.value, 0),
        realEstate: data.portfolio.filter(p => p.type === 'real_estate').reduce((s, p) => s + p.value, 0),
        retirement: data.portfolio.filter(p => p.type === 'retirement').reduce((s, p) => s + p.value, 0),
        other: data.portfolio.filter(p => !['cash','trading','stocks','real_estate','retirement'].includes(p.type)).reduce((s, p) => s + p.value, 0),
      }
    }
  ]
  await saveData(data)
  return NextResponse.json({ portfolio: data.portfolio })
}
