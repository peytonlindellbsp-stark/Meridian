import { getData } from '@/lib/db'
import ReportsClient from '@/components/ReportsClient'

export default async function ReportPage() {
  const data = await getData()
  return <ReportsClient data={data} />
}
