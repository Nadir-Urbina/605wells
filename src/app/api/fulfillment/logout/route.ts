import { NextResponse } from 'next/server'
import { FULFILLMENT_COOKIE_OPTIONS } from '@/lib/fulfillment-auth'

export async function POST() {
  const response = NextResponse.json({ success: true })
  response.cookies.set({ ...FULFILLMENT_COOKIE_OPTIONS, value: '', maxAge: 0 })
  return response
}
