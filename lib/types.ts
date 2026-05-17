export type AgentId = 'IRIS' | 'BRUCE' | 'CLEO'

// ── Income ──────────────────────────────────────────────
export type IncomeType = 'trading' | 'business' | 'w2' | 'freelance' | 'real_estate' | 'other'

export interface IncomeStream {
  id: string
  name: string
  type: IncomeType
  active: boolean
  monthlyEstimate: number
  taxWithheld: boolean
  notes: string
}

export interface PayoutEntry {
  id: string
  date: string
  streamId: string
  streamName: string
  amount: number
  notes: string
  category: 'personal' | 'business'
}

// ── Transactions ─────────────────────────────────────────
export interface Transaction {
  date: string
  description: string
  amount: number
  category: string
  type: 'income' | 'expense'
  ledger: 'personal' | 'business'
  deductible: boolean
  deductionCategory?: string
}

// ── Statements ───────────────────────────────────────────
export interface MonthlyStatement {
  id: string
  month: string
  year: number
  uploadedAt: string
  totalIncome: number
  totalExpenses: number
  personalExpenses: number
  businessExpenses: number
  netSavings: number
  taxBucket: number
  transactions: Transaction[]
}

// ── Write-offs ───────────────────────────────────────────
export interface WriteOffCategory {
  id: string
  name: string
  annualBudget: number
  spent: number
  deductionRate: number
  description: string
  irsCode: string
}

export interface WriteOffAlert {
  id: string
  message: string
  savingsAmount: number
  deadline?: string
  actionRequired: string
  type: 'spend_now' | 'action' | 'opportunity'
}

// ── Goals ────────────────────────────────────────────────
export type GoalType = 'savings' | 'net_worth' | 'credit_score' | 'debt_payoff' | 'investment' | 'emergency_fund' | 'real_estate'

export interface FinancialGoal {
  id: string
  name: string
  type: GoalType
  targetAmount: number
  currentAmount: number
  targetDate: string
  notes: string
  completed: boolean
}

// ── Credit ───────────────────────────────────────────────
export interface CreditEntry {
  id: string
  date: string
  score: number
  bureau: 'Experian' | 'Equifax' | 'TransUnion'
  notes: string
}

export interface CreditCard {
  id: string
  name: string
  issuer: string
  limit: number
  balance: number
  apr: number
  rewards: string
  openedDate: string
}

// ── Liabilities ──────────────────────────────────────────
export interface Liability {
  id: string
  name: string
  type: 'credit_card' | 'auto' | 'student_loan' | 'personal_loan' | 'mortgage' | 'other'
  balance: number
  interestRate: number
  minimumPayment: number
  notes: string
}

// ── Portfolio ────────────────────────────────────────────
export type PositionType = 'trading' | 'stocks' | 'crypto' | 'real_estate' | 'cash' | 'retirement' | 'other'

export interface PortfolioPosition {
  id: string
  name: string
  type: PositionType
  value: number
  costBasis?: number
  notes?: string
}

// ── Net Worth ────────────────────────────────────────────
export interface NetWorthEntry {
  month: string
  year: number
  totalAssets: number
  totalLiabilities: number
  netWorth: number
  breakdown: { cash: number; trading: number; realEstate: number; retirement: number; other: number }
}

// ── Tax ──────────────────────────────────────────────────
export interface TaxRecord {
  year: number
  q1Paid: number
  q2Paid: number
  q3Paid: number
  q4Paid: number
  totalIncome: number
  businessIncome: number
  w2Income: number
  estimatedOwed: number
  taxBucketBalance: number
  effectiveRate: number
  projectedAnnualIncome: number
  projectedAnnualTax: number
  sepIraContributions: number
  qbiDeduction: number
}

// ── Recurring ────────────────────────────────────────────
export interface RecurringExpense {
  id: string
  name: string
  amount: number
  frequency: 'monthly' | 'annual' | 'quarterly'
  category: string
  ledger: 'personal' | 'business'
  deductible: boolean
  nextDue?: string
}

// ── Documents Vault Log ──────────────────────────────────
export interface DocumentEntry {
  id: string
  name: string
  type: string
  location: string
  notes: string
  date: string
}

// ── Monthly Report ───────────────────────────────────────
export interface MonthlyReport {
  id: string
  month: string
  year: number
  generatedAt: string
  statement: MonthlyStatement
  irisAdvice: string
  bruceAdvice: string
  cleoAdvice: string
  taxAlerts: string[]
  writeOffAlerts: WriteOffAlert[]
  highlights: string[]
  alerts: string[]
  scorecard: Scorecard
}

export interface Scorecard {
  overall: number
  savingsRate: number
  taxPreparedness: number
  debtRatio: number
  goalProgress: number
  investmentGrowth: number
}

// ── App Data ─────────────────────────────────────────────
export interface AppData {
  incomeStreams: IncomeStream[]
  payouts: PayoutEntry[]
  statements: MonthlyStatement[]
  writeOffCategories: WriteOffCategory[]
  goals: FinancialGoal[]
  creditHistory: CreditEntry[]
  creditCards: CreditCard[]
  liabilities: Liability[]
  portfolio: PortfolioPosition[]
  netWorthHistory: NetWorthEntry[]
  taxRecord: TaxRecord
  recurringExpenses: RecurringExpense[]
  documents: DocumentEntry[]
  reports: MonthlyReport[]
  lastUpdated: string
}

export const TAX_RATE = 0.28
export const SE_TAX_RATE = 0.1413

export const DEFAULT_WRITE_OFF_CATEGORIES: WriteOffCategory[] = [
  { id: 'home-office', name: 'Home Office', annualBudget: 3000, spent: 0, deductionRate: 1.0, description: 'Dedicated workspace in your home', irsCode: 'Form 8829' },
  { id: 'tech', name: 'Tech & Equipment', annualBudget: 5000, spent: 0, deductionRate: 1.0, description: 'Computer, monitors, peripherals, phone', irsCode: 'Section 179' },
  { id: 'software', name: 'Software & Subscriptions', annualBudget: 2000, spent: 0, deductionRate: 1.0, description: 'Trading platforms, tools, apps', irsCode: 'Schedule C' },
  { id: 'education', name: 'Education & Training', annualBudget: 3000, spent: 0, deductionRate: 1.0, description: 'Courses, books, coaching, mentorship', irsCode: 'Schedule C' },
  { id: 'internet', name: 'Internet & Phone', annualBudget: 1800, spent: 0, deductionRate: 0.8, description: '80% business use portion', irsCode: 'Schedule C' },
  { id: 'meals', name: 'Business Meals', annualBudget: 2000, spent: 0, deductionRate: 0.5, description: '50% of business meals', irsCode: 'Schedule C' },
  { id: 'health', name: 'Health Insurance', annualBudget: 6000, spent: 0, deductionRate: 1.0, description: '100% deductible self-employed', irsCode: 'Schedule 1' },
  { id: 'sep-ira', name: 'SEP-IRA Contributions', annualBudget: 66000, spent: 0, deductionRate: 1.0, description: 'Largest tax shelter — up to $66K', irsCode: 'Form 5498' },
  { id: 'vehicle', name: 'Vehicle / Mileage', annualBudget: 2000, spent: 0, deductionRate: 1.0, description: 'Business mileage at IRS rate', irsCode: 'Schedule C' },
  { id: 'legal', name: 'Legal & Professional', annualBudget: 3000, spent: 0, deductionRate: 1.0, description: 'Accountant, lawyer, formation fees', irsCode: 'Schedule C' },
]

export const DEFAULT_APP_DATA: AppData = {
  incomeStreams: [],
  payouts: [],
  statements: [],
  writeOffCategories: DEFAULT_WRITE_OFF_CATEGORIES,
  goals: [],
  creditHistory: [],
  creditCards: [],
  liabilities: [],
  portfolio: [],
  netWorthHistory: [],
  taxRecord: {
    year: new Date().getFullYear(),
    q1Paid: 0, q2Paid: 0, q3Paid: 0, q4Paid: 0,
    totalIncome: 0, businessIncome: 0, w2Income: 0,
    estimatedOwed: 0, taxBucketBalance: 0, effectiveRate: 0.28,
    projectedAnnualIncome: 0, projectedAnnualTax: 0,
    sepIraContributions: 0, qbiDeduction: 0,
  },
  recurringExpenses: [],
  documents: [],
  reports: [],
  lastUpdated: new Date().toISOString(),
}

export const AGENT_META = {
  IRIS: { color: '#6d28d9', light: '#ede9fe', label: 'Tax Strategist' },
  BRUCE: { color: '#0369a1', light: '#e0f2fe', label: 'Budget & Cashflow' },
  CLEO: { color: '#047857', light: '#d1fae5', label: 'Wealth Builder' },
}
