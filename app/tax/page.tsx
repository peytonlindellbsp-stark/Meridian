import { getData } from '@/lib/db'
import { generateWriteOffAlerts } from '@/lib/ai'
import TaxClient from '@/components/TaxClient'

export default async function TaxPage() {
  const data = await getData()
  const alerts = await generateWriteOffAlerts(data)
  return <TaxClient data={data} initialAlerts={alerts} />
}
