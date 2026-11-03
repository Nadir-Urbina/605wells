import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/auth'
import { getAccessOverview, grantAndEmailAccess, sendTestAccessEmail } from '@/lib/past-event-access'

// Sending can take a while for large events (batches of 100)
export const maxDuration = 300

interface Props {
  params: Promise<{ pastEventId: string }>
}

export async function GET(request: NextRequest, { params }: Props) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { pastEventId } = await params
  const overview = await getAccessOverview(pastEventId)
  if (!overview) {
    return NextResponse.json({ error: 'Past event not found' }, { status: 404 })
  }
  return NextResponse.json(overview)
}

export async function POST(request: NextRequest, { params }: Props) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { pastEventId } = await params

  let body: { action?: 'test' | 'send'; subject?: string; extraHtml?: string; testEmail?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const subject = body.subject?.trim()
  if (!subject) {
    return NextResponse.json({ error: 'Subject is required' }, { status: 400 })
  }
  const content = { subject, extraHtml: body.extraHtml }

  try {
    if (body.action === 'test') {
      const testEmail = body.testEmail?.trim()
      if (!testEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testEmail)) {
        return NextResponse.json({ error: 'Enter a valid test email address' }, { status: 400 })
      }
      await sendTestAccessEmail(pastEventId, testEmail, content)
      return NextResponse.json({ success: true })
    }

    if (body.action === 'send') {
      const result = await grantAndEmailAccess(pastEventId, content)
      return NextResponse.json({ success: true, ...result })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (error) {
    console.error('Past event access error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Something went wrong' },
      { status: 500 }
    )
  }
}
