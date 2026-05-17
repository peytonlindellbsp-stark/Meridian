import { NextRequest, NextResponse } from 'next/server'
import { getData, saveData } from '@/lib/db'
import { analyzeStatement, generateReport, generateWriteOffAlerts } from '@/lib/ai'
import { MonthlyStatement, MonthlyReport, TAX_RATE } from '@/lib/types'

export const maxDuration = 60

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const pdf = formData.get('pdf') as File
    const month = formData.get('month') as string
    const year = parseInt(formData.get('year') as string)
    const manualIncome = parseFloat(formData.get('manualIncome') as string) || 0
    const streamId = formData.get('streamId') as string || ''

    const buffer = Buffer.from(await pdf.arrayBuffer())
    let rawText = ''
    try {
      const pdfParse = (await import('pdf-parse')).default
      const parsed = await pdfParse(buffer)
      rawText = parsed.text
    } catch {
      rawText = `Bank statement for ${month} ${year}. Manual income: $${manualIncome}`
    }

    const analysis = await analyzeStatement(rawText, month, year)

    if (manualIncome > 0) {
      analysis.totalIncome = (analysis.totalIncome || 0) + manualIncome
      analysis.transactions = [
        { date: `${year}-${month}`, description: 'Trading / Prop Firm Payout', amount: manualIncome, category: 'Trading Income', type: 'income', ledger: 'business', deductible: false },
        ...(analysis.transactions || [])
      ]
    }

    const netSavings = (analysis.totalIncome || 0) - (analysis.totalExpenses || 0)
    const taxBucket = analysis.totalIncome * TAX_RATE

    const statement: MonthlyStatement = {
      id: `${month}-${year}-${Date.now()}`,
      month, year,
      uploadedAt: new Date().toISOString(),
      totalIncome: analysis.totalIncome || 0,
      totalExpenses: analysis.totalExpenses || 0,
      personalExpenses: analysis.personalExpenses || 0,
      businessExpenses: analysis.businessExpenses || 0,
      netSavings,
      taxBucket,
      transactions: analysis.transactions || [],
    }

    const data = await getData()
    data.statements = [...data.statements.filter(s => !(s.month === month && s.year === year)), statement]

    const monthsElapsed = new Date().getMonth() + 1
    data.taxRecord.totalIncome += statement.totalIncome
    data.taxRecord.businessIncome += statement.businessExpenses
    data.taxRecord.taxBucketBalance += taxBucket
    data.taxRecord.estimatedOwed = data.taxRecord.totalIncome * TAX_RATE
    data.taxRecord.projectedAnnualIncome = (data.taxRecord.totalIncome / monthsElapsed) * 12
    data.taxRecord.projectedAnnualTax = data.taxRecord.projectedAnnualIncome * TAX_RATE

    const businessTx = statement.transactions.filter(t => t.deductible && t.deductionCategory)
    for (const tx of businessTx) {
      const cat = data.writeOffCategories.find(w => w.name.toLowerCase().includes((tx.deductionCategory || '').toLowerCase()))
      if (cat) cat.spent += tx.amount
    }

    const reportData = await generateReport(statement, data)
    const writeOffAlerts = await generateWriteOffAlerts(data)

    const report: MonthlyReport = {
      id: `report-${month}-${year}`,
      month, year,
      generatedAt: new Date().toISOString(),
      statement,
      irisAdvice: reportData.irisAdvice,
      bruceAdvice: reportData.bruceAdvice,
      cleoAdvice: reportData.cleoAdvice,
      taxAlerts: reportData.taxAlerts || [],
      writeOffAlerts,
      highlights: reportData.highlights || [],
      alerts: reportData.alerts || [],
      scorecard: reportData.scorecard || { overall: 70, savingsRate: 70, taxPreparedness: 70, debtRatio: 70, goalProgress: 50, investmentGrowth: 50 },
    }
    data.reports = [...data.reports.filter(r => !(r.month === month && r.year === year)), report]

    await saveData(data)
    return NextResponse.json({ success: true, statement, report })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
