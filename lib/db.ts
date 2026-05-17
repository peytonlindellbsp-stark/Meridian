import { kv } from '@vercel/kv'
import { AppData, DEFAULT_APP_DATA } from './types'

const KEY = 'titan:finance:v3'

export async function getData(): Promise<AppData> {
  try {
    const data = await kv.get<AppData>(KEY)
    if (!data) return structuredClone(DEFAULT_APP_DATA)
    return { ...structuredClone(DEFAULT_APP_DATA), ...data }
  } catch {
    return structuredClone(DEFAULT_APP_DATA)
  }
}

export async function saveData(data: AppData): Promise<void> {
  data.lastUpdated = new Date().toISOString()
  await kv.set(KEY, data)
}

export async function updateData(updater: (d: AppData) => AppData): Promise<AppData> {
  const current = await getData()
  const updated = updater(current)
  await saveData(updated)
  return updated
}
