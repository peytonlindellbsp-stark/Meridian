import { kv } from '@vercel/kv'
import { AppData, DEFAULT_APP_DATA } from './types'
import { DEMO_DATA } from './demo'

const KEY = 'titan:finance:v3'

// When DEMO_MODE=true the app serves fictional sample data and never touches the real store
const isDemo = () => process.env.DEMO_MODE === 'true'

export async function getData(): Promise<AppData> {
  if (isDemo()) return structuredClone(DEMO_DATA)
  try {
    const data = await kv.get<AppData>(KEY)
    if (!data) return structuredClone(DEFAULT_APP_DATA)
    return { ...structuredClone(DEFAULT_APP_DATA), ...data }
  } catch (err) {
    console.error('getData failed, returning empty data:', err)
    return structuredClone(DEFAULT_APP_DATA)
  }
}

export async function saveData(data: AppData): Promise<void> {
  if (isDemo()) return
  data.lastUpdated = new Date().toISOString()
  await kv.set(KEY, data)
}

export async function updateData(updater: (d: AppData) => AppData): Promise<AppData> {
  const current = await getData()
  const updated = updater(current)
  await saveData(updated)
  return updated
}
