import { getData } from '@/lib/db'
import PortfolioClient from '@/components/PortfolioClient'

export default async function PortfolioPage() {
  const data = await getData()
  return <PortfolioClient data={data} />
}
