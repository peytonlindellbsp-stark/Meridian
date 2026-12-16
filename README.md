# Meridian

**An AI-assisted personal finance workspace for self-employed traders and freelancers.** Meridian tracks income, taxes and write-offs, portfolio, goals and credit in one place, and includes AI advisors that answer questions using your own numbers.

**Live demo:** https://titan-finance-brown.vercel.app (runs on fictional sample data)

![Meridian dashboard](docs/screenshot-dashboard.png)

---

## Features

| Page | What it does |
|---|---|
| **Dashboard** | Net worth, cash flow and tax position at a glance. |
| **Reports** | Upload a monthly bank statement (PDF). The AI categorizes each transaction as personal or business, flags deductible items, and generates a monthly report with a scorecard. |
| **Tax & Write-offs** | Tracks quarterly estimates and a tax bucket, and shows how much of each deduction budget is left, with the estimated tax saved by using it. |
| **Portfolio** | Positions across trading, stocks, crypto, retirement and cash, plus liabilities and a net worth history. |
| **Goals** | Savings, net worth, credit score and debt payoff goals with progress tracking. |
| **Credit** | Score history, card tracking, utilization, and a card-application strategy. |

### AI advisors

Three advisors share one chat endpoint and see a summary of your current numbers. Each has a different focus:

- **Tax advisor:** deduction budgets, retirement contributions, quarterly estimates
- **Cash flow advisor:** personal vs. business spending, recurring costs, free cash flow
- **Wealth advisor:** credit strategy, net worth, goals, debt priorities

## Architecture

```
Next.js 14 (App Router, TypeScript)
│
├── app/*/page.tsx        Pages: dashboard, report, tax, portfolio, goals, credit
├── app/api/*/route.ts    Route handlers: chat, credit, goals, income,
│                         payout, portfolio, upload, writeoffs
├── lib/ai.ts             Anthropic client, prompts, statement analysis, reports
├── lib/db.ts             Data access (Vercel KV)
├── lib/demo.ts           Fictional sample data for demo mode
├── lib/types.ts          Shared data model
└── middleware.ts         Blocks writes when DEMO_MODE is on
```

- **Storage:** the whole app state is one typed JSON document in Vercel KV (Redis). Simple to reason about and fast to build on.
- **AI layer:** the advisors receive a generated context block (income, tax position, net worth, credit, goals) so answers use real figures instead of generic advice. Statement analysis and monthly reports return structured JSON that is parsed and validated.
- **Demo mode:** with `DEMO_MODE=true`, the app serves fictional sample data, never touches the real data store, and rejects all write requests. The chat endpoint stays live, with per-IP rate limiting.
- **Safety on the chat route:** the agent name is checked against an allow-list, history length and message size are capped, and internal errors are logged server-side instead of returned to the client.

## Tech stack

Next.js 14 · TypeScript · React 18 · Vercel KV · Anthropic API · Recharts · pdf-parse · Vercel

## Run it locally

```bash
git clone <this-repo>
cd Meridian
npm install
cp .env.local.example .env.local   # then fill in your values
npm run dev
```

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Powers the advisors and statement analysis |
| `ANTHROPIC_MODEL` | Optional. Defaults to `claude-sonnet-5-5` |
| `KV_URL`, `KV_REST_API_URL`, `KV_REST_API_TOKEN`, `KV_REST_API_READ_ONLY_TOKEN` | Vercel KV connection |
| `DEMO_MODE` | `true` serves sample data and blocks writes |

## Known limitations

- **Single user, no authentication.** It is built as a personal tool. A multi-user version needs auth and per-user data.
- **Tax figures use a flat assumed rate (28%)**, not a real tax calculation, and deduction budgets are illustrative.
- **AI categorization is not verified.** Statement parsing uses the first 8,000 characters of extracted PDF text and trusts the model's labels, so results should be reviewed.
- **One document store.** Fine for one person's data, but it would move to a relational database with proper schemas at scale.
- **Educational use only. Not tax, legal or investment advice.**

## Roadmap

- Authentication and per-user data
- Move from a single KV document to Postgres
- Bank connections (e.g. Plaid) instead of manual PDF upload
- Real tax calculations by filing status and state
- Automated tests for the statement parser and report generator

## Why I built it

I wanted one place to see my trading and freelance income, set aside taxes, and use the write-offs I was entitled to. It also gave me a real project for structured LLM output, giving a model live context about a user's data, and building the guardrails that make a public demo safe.

---

*Built by Peyton.*
