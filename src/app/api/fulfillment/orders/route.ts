import { NextRequest, NextResponse } from 'next/server'
import { canAccessFulfillment } from '@/lib/fulfillment-auth'
import { writeClient } from '@/lib/sanity'

export async function GET(request: NextRequest) {
  if (!(await canAccessFulfillment(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Orders still awaiting payment are abandoned or in-progress checkouts
  const orders = await writeClient.fetch(
    `*[_type == "storeOrder" && status in ["pending", "fulfilled", "cancelled"]] | order(paidAt desc) [0...500]`
  )
  return NextResponse.json({ orders })
}
