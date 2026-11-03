import { NextRequest, NextResponse } from 'next/server'
import { createFulfillmentSession, verifyFulfillmentCredentials, FULFILLMENT_COOKIE_OPTIONS } from '@/lib/fulfillment-auth'

export async function POST(request: NextRequest) {
  let body: { username?: string; password?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  if (!verifyFulfillmentCredentials(body.username?.trim() ?? '', body.password ?? '')) {
    // Slow down password guessing
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return NextResponse.json({ error: 'Wrong username or password' }, { status: 401 })
  }

  const response = NextResponse.json({ success: true })
  response.cookies.set({ ...FULFILLMENT_COOKIE_OPTIONS, value: createFulfillmentSession() })
  return response
}
