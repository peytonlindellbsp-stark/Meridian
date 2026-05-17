import { getData } from '@/lib/db'
import CreditClient from '@/components/CreditClient'

export default async function CreditPage() {
  const data = await getData()
  return <CreditClient data={data} />
}
