import { NextRequest, NextResponse } from 'next/server'

// In demo mode, reject every write to the API except the chat endpoint
export function middleware(req: NextRequest) {
  if (process.env.DEMO_MODE !== 'true') return NextResponse.next()

  const isWrite = req.method !== 'GET' && req.method !== 'HEAD'
  if (isWrite && req.nextUrl.pathname !== '/api/chat') {
    return NextResponse.json({ error: 'This is a read-only demo.' }, { status: 403 })
  }
  return NextResponse.next()
}

export const config = { matcher: '/api/:path*' }
