import { getData } from '@/lib/db'
import { generateWriteOffAlerts } from '@/lib/ai'
import DashboardClient from '@/components/DashboardClient'

export default async function Page() {
  const data = await getData()
  const writeOffAlerts = await generateWriteOffAlerts(data)
  return <DashboardClient data={data} writeOffAlerts={writeOffAlerts} />
}
