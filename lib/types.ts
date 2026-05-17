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
export interface NetWor
