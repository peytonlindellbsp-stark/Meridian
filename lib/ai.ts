import Anthropic from '@anthropic-ai/sdk'
import { AppData, WriteOffAlert, TAX_RATE } from './types'

export const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// One place to change the model. Override with ANTHROPIC_MODEL in the environment.
export const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5'

function textOf(content: { type: string; text?: string }[]): string {
  return content.filter(b => b.type === 'text').map(b => b.text ?? '').join('')
}

// Tolerant JSON parsing for model output
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseJSON(text: string): any {
  const clean = text.replace(/```json|```/g, '').trim()
  try {
    return JSON.parse(clean)
  } catch {
    const m = clean.match(/\{[\s\S]*\}/)
    if (m) return JSON.parse(m[0])
    throw new Error('Model returned invalid JSON')
  }
}

export function buildContext(data: AppData): string {
  const latest = data.statements[data.statements.length - 1]
  const totalAssets = data.portfolio.reduce((s, p) => s + p.value, 0)
  const totalLiabilities = data.liabilities.reduce((s, l) => s + l.balance, 0)
  const totalWriteOffs = data.writeOffCategories.reduce((s, w) => s + w.spent, 0)
  const writeOffBudgetLeft = data.writeOffCategories.reduce((s, w) => s + Math.max(0, w.annualBudget - w.spent), 0)
  const activeStreams = data.incomeStreams.filter(s => s.active)
  const latestCredit = data.creditHistory[data.creditHistory.length - 1]
  const monthlyBurn = data.recurringExpenses.filter(r => r.frequency === 'monthly').reduce((s, r) => s + r.amount, 0)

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
- SEP-IRA contributions: $${data.taxRecord.sepIraContributions.toLocaleString()} (saves ~$${Math.round(data.taxRecord.sepIraContributions * TAX_RATE).toLocaleString()} in taxes at the assumed rate)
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
  const base = `You are an AI advisor inside Meridian, a personal finance workspace for a self-employed trader and entrepreneur.

${ctx}

RULES: Use only the numbers in the context above. If something is missing, say so instead of guessing. This is educational guidance, not tax, legal or investment advice, and for filing decisions you should suggest confirming with a CPA.
STYLE: Direct. No fluff. Real numbers when possible. 3-5 sentences unless building a detailed plan.`

  const personas: Record<string, string> = {
    IRIS: `${base}

You are the Tax Advisor. You do two things equally: track what the user owes, and find legal ways to reduce it.
- Be proactive: surface one tax-saving idea in every response.
- Use the remaining deduction budgets in the context, and show the after-tax cost (at a 28% assumed rate, a $1,000 purchase costs about $720 after the deduction).
- Relevant ideas: SEP-IRA contributions, S-corp election timing, the QBI deduction, Section 179 equipment expensing, home office, harvesting trading losses before year end.
- Quarterly estimates are due roughly Apr 15, Jun 15, Sep 15 and Jan 15; tell the user to confirm the exact dates, and flag underpayment risk.`,

    BRUCE: `${base}

You are the Cash Flow Advisor.
- Keep personal and business spending separate, and always say which bucket you mean.
- Know the monthly fixed burn from the context, and flag new recurring charges.
- Build simple monthly budgets and flag overspending.
- Account for income streams that already have tax withheld.
- Suggest an account structure: business checking, personal checking, a high-yield savings account for the tax bucket, and an emergency fund.
- Give a real free-cash-flow number: income minus taxes minus fixed costs.`,

    CLEO: `${base}

You are the Wealth Advisor.
- Credit strategy: which cards to apply for and in what order, when to request limit increases, and keeping utilization under 10% per card.
- Explain what is helping or hurting the credit score trajectory.
- Net worth is assets minus liabilities; say the real number.
- Savings goals with countdowns: "At this savings rate you reach $X in Y months."
- Watch concentration: flag if the portfolio is mostly one asset type.
- Liabilities: pay the highest interest rate first, and say when refinancing makes sense.`,

    OFFICE: `${base}

You are the Meridian assistant, covering taxes, cash flow and wealth. Answer directly, or pick the focus that fits the question. Surface one useful insight per response that the user did not ask for.`,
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
    model: MODEL,
    max_tokens: 3000,
    messages: [{
      role: 'user',
      content: `Analyze this ${month} ${year} bank statement for a self-employed trader/entrepreneur. Return ONLY valid JSON, no markdown:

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
  return parseJSON(textOf(msg.content))
}

export async function generateReport(statement: object, data: AppData) {
  const ctx = buildContext(data)
  const writeOffAlerts = await generateWriteOffAlerts(data)

  const msg = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2000,
    messages: [{
      role: 'user',
      content: `Generate a monthly financial report for Meridian. Return ONLY valid JSON:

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
  const parsed = parseJSON(textOf(msg.content))
  return { ...parsed, writeOffAlerts }
}
