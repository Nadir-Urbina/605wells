import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/auth'
import { writeClient } from '@/lib/sanity'

export async function GET(request: NextRequest) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const pastEvents = await writeClient.fetch(
    `*[_type == "pastEvent"] | order(eventDate desc) {
      _id,
      title,
      "slug": slug.current,
      eventDate,
      price,
      isActive,
      "sessionCount": count(sessions),
      "originalEventTitle": originalEvent->title,
      "accessCount": count(*[_type == "livestreamAccess" && contentType == "pastEvent" && pastEvent._ref == ^._id]),
      "purchasedCount": count(*[_type == "livestreamAccess" && contentType == "pastEvent" && pastEvent._ref == ^._id && accessType == "purchased"])
    }`
  )

  return NextResponse.json({ pastEvents })
}
