import Anthropic from '@anthropic-ai/sdk'
import { AppData, WriteOffAlert, TAX_RATE } from './types'

export const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export function buildContext(data: AppData): string {
  const latest = data.statements[data.statements.length - 1]
  const totalAssets = data.portfolio.reduce((s, p) => s + p.value, 0)
  const totalLiabilities = data.liabilities.reduce((s, l) => s + l.balance, 0)
  const totalWriteOffs = data.writeOffCategories.reduce((s, w) => s + w.spent, 0)
  const writeOffBudgetLeft = data.writeOffCategories.reduce((s, w) => s + Math.max(0, w.annualBudget - w.spent), 0)
  const activeStreams = data.incomeStreams.filter(s => s.active)
  const latestCredit = data.creditHistory[data.creditHistory.length - 1]
  const monthlyBurn = data.recurringExpenses.filter(r => r.frequency === 'monthly').reduce((s, r) => s + r.amount, 0)
  const monthsElapsed = new Date().getMonth() + 1

  return `
LIVE FINANCIAL CONTEXT — ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}:

INCOME:
- Active income streams: ${activeStreams.map(s => `${s.name} (~$${s.monthlyEstimate.toLocaleString()}/mo)`).join(', ') || 'None added yet'}
- YTD income tracked: $${data.taxRecord.totalIncome.toLocaleString()}
- Business income: $${data.taxRecord.businessIncome.toLocaleString()}
- Projected annual income: $${data.taxRecord.projectedAnnualIncome.toLocaleString()}

LATEST MONTH (${latest ? `${latest.month} ${latest.year}` : 'no statement yet'}):
- Income: $${latest?.totalIncome.toLocaleString() || 0}
- Personal expenses: $${latest?.personalExpenses.toLocaleString() || 0}
- Business expenses: $${latest?.businessExpenses.toLocaleString() || 0}
- Net savings: $${latest?.netSavings.toLocaleString() || 0}

TAX POSITION:
- Estimated owed: $${data.taxRecord.estimatedOwed.toLocaleString()}
- Tax bucket balance: $${data.taxRecord.taxBucketBalance.toLocaleString()}
- Quarterly paid so far: $${(data.taxRecord.q1Paid + data.taxRecord.q2Paid + data.taxRecord.q3Paid + data.taxRecord.q4Paid).toLocaleString()}
- SEP-IRA contributions: $${data.taxRecord.sepIraContributions.toLocaleString()} (saves ~$${Math.round(data.taxRecord.sepIraContributions * 0.28).toLocaleString()} in taxes)
- Remaining write-off budget: $${writeOffBudgetLeft.toLocaleString()} available to spend & deduct
- Total deductions taken: $${totalWriteOffs.toLocaleString()}

WEALTH:
- Portfolio total: $${totalAssets.toLocaleString()}
- Total liabilities: $${totalLiabilities.toLocaleString()}
- Net worth: $${(totalAssets - totalLiabilities).toLocaleString()}
- Credit score: ${latestCredit ? `${latestCredit.score} (${latestCredit.bureau})` : 'Not tracked yet'}

OPERATIONS:
- Monthly fixed burn: $${monthlyBurn.toLocaleString()}
- Open goals: ${data.goals.filter(g => !g.completed).length}
- Write-off categories tracked: ${data.writeOffCategories.length}
`.trim()
}

export function getSystemPrompt(agent: string, data: AppData): string {
  const ctx = buildContext(data)
  const base = `You are inside TITAN Finance Office — the Wayne Enterprises personal CFO suite for a young entrepreneur and trader.

${ctx}

USER PROFILE: ~$200K/year from prop firm trading + Robinhood AI hedgefund. Building LLC. Building credit from scratch. Plans: real estate, carwash, own business. No W2 currently.
STYLE: Direct. No fluff. Real numbers when possible. 3-5 sentences unless building a detailed plan. Think like a high-end CFO who knows every detail.`

  const personas: Record<string, string> = {
    IRIS: `${base}

You are IRIS, Tax Strategist. You do TWO things equally: (1) track what he owes, and (2) AGGRESSIVELY reduce what he owes.

TAX REDUCTION IS YOUR SUPERPOWER:
- Always look for write-off opportunities in every conversation
- Proactively say things like "You have $X left in your [category] deduction budget — spend it before Dec 31"
- Calculate actual after-tax cost: "That $1,000 monitor costs you $720 after the write-off"
- Flag SEP-IRA: at $200K income, maxing SEP-IRA saves ~$18,480 in taxes per year — push this every chance
- Flag S-Corp election timing: saves $8-12K/year in self-employment tax above $80K
- Flag QBI deduction: 20% deduction on qualified business income
- Flag Augusta Rule: rent home to LLC 14 days/year = tax-free
- Flag Section 179: 100% equipment write-off same year purchased
- Flag home office: every square foot counts
- At year end: "You need to spend $X more by Dec 31 to max your deductions"
- Harvest trading losses to offset gains before year end
- Always tell him the LLC→S-Corp election if he hasn't done it

TAX COMPLIANCE:
- Quarterly estimates at 28% effective rate (SE tax adds ~14%)
- Track Q1-Q4 deadlines: Apr 15, Jun 16, Sep 15, Jan 15
- Flag underpayment risk

Be PROACTIVE. Don't wait to be asked. Always surface one tax-saving move per response.`,

    BRUCE: `${base}

You are BRUCE, Budget & Cashflow Director.
- Separate personal vs business expenses — always be clear which bucket
- Track recurring fixed costs (know the monthly burn rate)
- Build monthly budgets, flag overspending
- Know his income streams — if a stream has tax withholding, that changes the cashflow picture
- Flag new recurring charges that appear on statements
- Suggest optimal account structure: business checking, personal checking, HYSA for tax bucket, emergency fund
- Give real cash position: income minus taxes minus fixed costs = actual free cashflow`,

    CLEO: `${base}

You are CLEO, Wealth Builder.
- Credit strategy: which cards to apply for, in what order, when to request limit increases, utilization targets (under 10% per card)
- Track credit score trajectory — tell him what's helping and hurting
- Net worth tracking — assets minus liabilities = real number
- Savings goals with countdowns: "At your current savings rate you hit $X goal in Y months"
- Investment allocation: don't be over-concentrated in trading
- Long-term milestones: emergency fund (6 months burn = $X), down payment, first investment property
- Liabilities strategy: which debt to pay first (highest interest rate), when to refinance`,

    OFFICE: `${base}

You are the TITAN Finance Office — IRIS (taxes), BRUCE (budget), CLEO (wealth). You know everything. Route specific questions to the right agent or answer directly. Always be proactive — surface one insight per response that wasn't asked for.`,
  }

  return personas[agent] || personas.OFFICE
}

export async function generateWriteOffAlerts(data: AppData): Promise<WriteOffAlert[]> {
  const alerts: WriteOffAlert[] = []
  const now = new Date()
  const isQ4 = now.getMonth() >= 9

  for (const cat of data.writeOffCategories) {
    const remaining = cat.annualBudget - cat.spent
    const taxSavings = Math.round(remaining * cat.deductionRate * TAX_RATE)
    if (remaining > 100 && taxSavings > 50) {
      alerts.push({
        id: `wo-${cat.id}`,
        message: `$${remaining.toLocaleString()} left in ${cat.name} budget`,
        savingsAmount: taxSavings,
        deadline: isQ4 ? 'December 31' : undefined,
        actionRequired: `Spend $${remaining.toLocaleString()} on ${cat.name.toLowerCase()} to save $${taxSavings.toLocaleString()} in taxes`,
        type: isQ4 ? 'spend_now' : 'opportunity',
      })
    }
  }

  const maxSep = Math.min(66000, data.taxRecord.totalIncome * 0.25)
  const sepLeft = maxSep - data.taxRecord.sepIraContributions
  if (sepLeft > 1000) {
    alerts.push({
      id: 'sep-ira',
      message: `SEP-IRA: $${Math.round(sepLeft).toLocaleString()} more you can contribute`,
      savingsAmount: Math.round(sepLeft * TAX_RATE),
      deadline: 'Tax filing deadline',
      actionRequired: `Contribute $${Math.round(sepLeft).toLocaleString()} to SEP-IRA — saves $${Math.round(sepLeft * TAX_RATE).toLocaleString()} in taxes`,
      type: 'spend_now',
    })
  }

  return alerts.sort((a, b) => b.savingsAmount - a.savingsAmount).slice(0, 6)
}

export async function analyzeStatement(rawText: string, month: string, year: number) {
  const msg = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 3000,
    messages: [{
      role: 'user',
      content: `Analyze this bank statement for a self-employed trader/entrepreneur. Return ONLY valid JSON, no markdown:

${rawText.slice(0, 8000)}

Categorize each transaction as personal or business, and flag if deductible. Return:
{
  "totalIncome": number,
  "totalExpenses": number,
  "personalExpenses": number,
  "businessExpenses": number,
  "netSavings": number,
  "transactions": [
    {
      "date": "YYYY-MM-DD",
      "description": "string",
      "amount": number,
      "category": "string",
      "type": "income"|"expense",
      "ledger": "personal"|"business",
      "deductible": boolean,
      "deductionCategory": "string or null"
    }
  ],
  "summary": "2-3 sentence summary",
  "businessExpenseList": ["list of deductible items found"],
  "unusualCharges": ["any new recurring or unusual charges"]
}`
    }]
  })
  const text = msg.content.filter(b => b.type === 'text').map(b => (b as { type: 'text'; text: string }).text).join('')
  return JSON.parse(text.replace(/```json|```/g, '').trim())
}

export async function generateReport(statement: object, data: AppData) {
  const ctx = buildContext(data)
  const writeOffAlerts = await generateWriteOffAlerts(data)

  const msg = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{
      role: 'user',
      content: `Generate a monthly CFO report for TITAN Finance Office. Return ONLY valid JSON:

CONTEXT: ${ctx}
STATEMENT: ${JSON.stringify(statement)}
WRITE-OFF ALERTS: ${JSON.stringify(writeOffAlerts)}

{
  "irisAdvice": "Tax strategy for this month — include one specific tax reduction move (2-3 sentences)",
  "bruceAdvice": "Budget and cashflow analysis — include personal vs business split (2-3 sentences)",
  "cleoAdvice": "Wealth building advice — reference current net worth and goals (2-3 sentences)",
  "taxAlerts": ["specific tax action needed this month or quarter"],
  "highlights": ["3 positive financial highlights"],
  "alerts": ["2-3 action items or concerns"],
  "scorecard": {
    "overall": 0-100,
    "savingsRate": 0-100,
    "taxPreparedness": 0-100,
    "debtRatio": 0-100,
    "goalProgress": 0-100,
    "investmentGrowth": 0-100
  }
}`
    }]
  })
  const text = msg.content.filter(b => b.type === 'text').map(b => (b as { type: 'text'; text: string }).text).join('')
  const parsed = JSON.parse(text.replace(/```json|```/g, '').trim())
  return { ...parsed, writeOffAlerts }
}
