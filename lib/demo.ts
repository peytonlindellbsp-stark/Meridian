import { AppData, DEFAULT_WRITE_OFF_CATEGORIES, MonthlyStatement } from './types'

// Fictional sample data served when DEMO_MODE=true. Nothing here is real.

const novStatement: MonthlyStatement = {
  id: 'stmt-2026-11',
  month: 'November',
  year: 2026,
  uploadedAt: '2026-12-01T12:00:00.000Z',
  totalIncome: 11800,
  totalExpenses: 4620,
  personalExpenses: 3180,
  businessExpenses: 1440,
  netSavings: 7180,
  taxBucket: 3300,
  transactions: [
    { date: '2026-11-03', description: 'Trading payout', amount: 8200, category: 'Trading income', type: 'income', ledger: 'business', deductible: false },
    { date: '2026-11-12', description: 'Freelance invoice', amount: 3600, category: 'Freelance income', type: 'income', ledger: 'business', deductible: false },
    { date: '2026-11-02', description: 'Apartment rent', amount: 1650, category: 'Housing', type: 'expense', ledger: 'personal', deductible: false },
    { date: '2026-11-05', description: 'Charting platform subscription', amount: 120, category: 'Software', type: 'expense', ledger: 'business', deductible: true, deductionCategory: 'software' },
    { date: '2026-11-09', description: 'Grocery store', amount: 410, category: 'Food', type: 'expense', ledger: 'personal', deductible: false },
    { date: '2026-11-14', description: 'Monitor and desk accessories', amount: 860, category: 'Equipment', type: 'expense', ledger: 'business', deductible: true, deductionCategory: 'tech' },
    { date: '2026-11-18', description: 'Online trading course', amount: 460, category: 'Education', type: 'expense', ledger: 'business', deductible: true, deductionCategory: 'education' },
    { date: '2026-11-21', description: 'Restaurants', amount: 380, category: 'Dining', type: 'expense', ledger: 'personal', deductible: false },
  ],
}

const spent: Record<string, number> = {
  'home-office': 1200, tech: 2100, software: 980, education: 650, internet: 900,
  meals: 420, health: 3600, 'sep-ira': 8000, vehicle: 300, legal: 800,
}

export const DEMO_DATA: AppData = {
  incomeStreams: [
    { id: 'inc-1', name: 'Prop firm payouts', type: 'trading', active: true, monthlyEstimate: 8000, taxWithheld: false, notes: 'Sample data' },
    { id: 'inc-2', name: 'Freelance development', type: 'freelance', active: true, monthlyEstimate: 3000, taxWithheld: false, notes: 'Sample data' },
  ],
  payouts: [
    { id: 'pay-1', date: '2026-11-03', streamId: 'inc-1', streamName: 'Prop firm payouts', amount: 8200, notes: 'November payout', category: 'business' },
    { id: 'pay-2', date: '2026-10-04', streamId: 'inc-1', streamName: 'Prop firm payouts', amount: 7400, notes: 'October payout', category: 'business' },
    { id: 'pay-3', date: '2026-11-12', streamId: 'inc-2', streamName: 'Freelance development', amount: 3600, notes: 'Client invoice', category: 'business' },
  ],
  statements: [novStatement],
  writeOffCategories: DEFAULT_WRITE_OFF_CATEGORIES.map(c => ({ ...c, spent: spent[c.id] ?? 0 })),
  goals: [
    { id: 'goal-1', name: 'Emergency fund (6 months)', type: 'emergency_fund', targetAmount: 24000, currentAmount: 22000, targetDate: '2027-03-01', notes: 'Sample goal', completed: false },
    { id: 'goal-2', name: 'Reach 720 credit score', type: 'credit_score', targetAmount: 720, currentAmount: 668, targetDate: '2027-09-01', notes: 'Sample goal', completed: false },
    { id: 'goal-3', name: 'Net worth $100K', type: 'net_worth', targetAmount: 100000, currentAmount: 55500, targetDate: '2028-01-01', notes: 'Sample goal', completed: false },
  ],
  creditHistory: [
    { id: 'cr-1', date: '2026-07-01', score: 610, bureau: 'Experian', notes: '' },
    { id: 'cr-2', date: '2026-09-01', score: 641, bureau: 'Experian', notes: '' },
    { id: 'cr-3', date: '2026-12-01', score: 668, bureau: 'Experian', notes: '' },
  ],
  creditCards: [
    { id: 'card-1', name: 'Secured Cash Back Card', issuer: 'Sample Bank', limit: 3000, balance: 400, apr: 24.9, rewards: '2% cash back', openedDate: '2026-03-15' },
    { id: 'card-2', name: 'Starter Rewards Card', issuer: 'Sample Bank', limit: 2500, balance: 0, apr: 26.9, rewards: '1.5% cash back', openedDate: '2026-08-10' },
  ],
  liabilities: [
    { id: 'lia-1', name: 'Auto loan', type: 'auto', balance: 4600, interestRate: 5.9, minimumPayment: 310, notes: '' },
    { id: 'lia-2', name: 'Credit card', type: 'credit_card', balance: 400, interestRate: 24.9, minimumPayment: 35, notes: '' },
    { id: 'lia-3', name: 'Personal loan', type: 'personal_loan', balance: 2000, interestRate: 9.5, minimumPayment: 120, notes: '' },
  ],
  portfolio: [
    { id: 'pos-1', name: 'Cash and savings', type: 'cash', value: 22000 },
    { id: 'pos-2', name: 'Trading account', type: 'trading', value: 26000, costBasis: 20000 },
    { id: 'pos-3', name: 'SEP-IRA', type: 'retirement', value: 13500, costBasis: 12000 },
    { id: 'pos-4', name: 'Crypto', type: 'crypto', value: 1000, costBasis: 800 },
  ],
  netWorthHistory: [
    { month: 'July', year: 2026, totalAssets: 30000, totalLiabilities: 9000, netWorth: 21000, breakdown: { cash: 9000, trading: 14000, realEstate: 0, retirement: 6000, other: 1000 } },
    { month: 'August', year: 2026, totalAssets: 36000, totalLiabilities: 8600, netWorth: 27400, breakdown: { cash: 11000, trading: 16500, realEstate: 0, retirement: 7500, other: 1000 } },
    { month: 'September', year: 2026, totalAssets: 41500, totalLiabilities: 8200, netWorth: 33300, breakdown: { cash: 13500, trading: 18000, realEstate: 0, retirement: 9000, other: 1000 } },
    { month: 'October', year: 2026, totalAssets: 48500, totalLiabilities: 7800, netWorth: 40700, breakdown: { cash: 16000, trading: 21000, realEstate: 0, retirement: 10500, other: 1000 } },
    { month: 'November', year: 2026, totalAssets: 55500, totalLiabilities: 7400, netWorth: 48100, breakdown: { cash: 19000, trading: 23500, realEstate: 0, retirement: 12000, other: 1000 } },
    { month: 'December', year: 2026, totalAssets: 62500, totalLiabilities: 7000, netWorth: 55500, breakdown: { cash: 22000, trading: 26000, realEstate: 0, retirement: 13500, other: 1000 } },
  ],
  taxRecord: {
    year: 2026,
    q1Paid: 2200, q2Paid: 2200, q3Paid: 2400, q4Paid: 0,
    totalIncome: 104000, businessIncome: 104000, w2Income: 0,
    estimatedOwed: 29120, taxBucketBalance: 9500, effectiveRate: 0.28,
    projectedAnnualIncome: 112000, projectedAnnualTax: 31360,
    sepIraContributions: 8000, qbiDeduction: 14000,
  },
  recurringExpenses: [
    { id: 'rec-1', name: 'Rent', amount: 1650, frequency: 'monthly', category: 'Housing', ledger: 'personal', deductible: false },
    { id: 'rec-2', name: 'Charting platform', amount: 120, frequency: 'monthly', category: 'Software', ledger: 'business', deductible: true },
    { id: 'rec-3', name: 'Internet and phone', amount: 150, frequency: 'monthly', category: 'Utilities', ledger: 'business', deductible: true },
    { id: 'rec-4', name: 'Health insurance', amount: 300, frequency: 'monthly', category: 'Insurance', ledger: 'personal', deductible: true },
  ],
  documents: [
    { id: 'doc-1', name: 'LLC formation papers', type: 'Legal', location: 'Cloud drive / Legal', notes: 'Sample entry', date: '2026-02-10' },
    { id: 'doc-2', name: 'Q3 estimated tax receipt', type: 'Tax', location: 'Cloud drive / Taxes', notes: 'Sample entry', date: '2026-09-15' },
  ],
  reports: [
    {
      id: 'rep-2026-11',
      month: 'November',
      year: 2026,
      generatedAt: '2026-12-01T12:05:00.000Z',
      statement: novStatement,
      irisAdvice: 'You have about $4,300 of remaining deduction budget across equipment and software. Spending the planned equipment purchase before December 31 would save roughly $1,200 in tax at the assumed 28% rate. Also confirm your Q4 estimate is on schedule.',
      bruceAdvice: 'November income of $11,800 against $4,620 of expenses left $7,180 of net savings. Business expenses were $1,440 and personal spending was $3,180, so the split looks healthy. Keep the tax bucket funded at about 28% of income.',
      cleoAdvice: 'Net worth is about $55,500, up from $21,000 in July. Your credit score has risen 58 points in five months; keeping utilization under 10% on both cards is the fastest way to reach 720.',
      taxAlerts: ['Q4 estimated payment due in January', 'Consider SEP-IRA contributions before the filing deadline'],
      writeOffAlerts: [
        { id: 'wo-tech', message: '$2,900 left in Tech & Equipment budget', savingsAmount: 812, deadline: 'December 31', actionRequired: 'Spend $2,900 on equipment to save $812 in taxes', type: 'spend_now' },
      ],
      highlights: ['Net savings of $7,180 for the month', 'Credit score up 27 points since September', 'Emergency fund is 92% funded'],
      alerts: ['Q4 tax payment is not yet made', 'Auto loan is the highest fixed payment after rent'],
      scorecard: { overall: 82, savingsRate: 61, taxPreparedness: 74, debtRatio: 88, goalProgress: 70, investmentGrowth: 79 },
    },
  ],
  lastUpdated: '2026-12-01T12:05:00.000Z',
}
