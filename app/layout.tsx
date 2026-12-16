import type { Metadata } from 'next'
import './globals.css'
import Nav from '@/components/Nav'

export const metadata: Metadata = {
  title: 'Meridian',
  description: 'AI-assisted personal finance workspace for self-employed traders and freelancers',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main style={{ paddingTop: '60px', minHeight: '100vh' }}>
          {children}
        </main>
      </body>
    </html>
  )
}
