import { getData } from '@/lib/db'
import GoalsClient from '@/components/GoalsClient'

export default async function GoalsPage() {
  const data = await getData()
  return <GoalsClient data={data} />
}
