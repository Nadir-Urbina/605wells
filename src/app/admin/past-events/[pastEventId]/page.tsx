'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import AdminGuard from '@/components/AdminGuard'
import RichTextEmailEditor from '@/components/admin/RichTextEmailEditor'

interface Recipient {
  email: string
  name: string
  hasAccess: boolean
  emailedAt?: string
}

interface Overview {
  pastEvent: { _id: string; title: string; slug: string; sessionCount: number }
  originalEvent: { _id: string; title: string } | null
  recipients: Recipient[]
  purchasedCount: number
}

type Result = { success: boolean; message: string }

function PastEventAccessContent() {
  const { pastEventId } = useParams<{ pastEventId: string }>()
  const [overview, setOverview] = useState<Overview | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [subject, setSubject] = useState('')
  const [extraHtml, setExtraHtml] = useState('')
  const [testEmail, setTestEmail] = useState('')
  const [isWorking, setIsWorking] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [showRecipients, setShowRecipients] = useState(false)

  const loadOverview = useCallback(async () => {
    try {
      const response = await fetch(`/api/admin/past-events/${pastEventId}/access`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Failed to load')
      setOverview(data)
      setSubject((current) => current || `Your access to the ${data.pastEvent.title} recordings`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load')
    } finally {
      setIsLoading(false)
    }
  }, [pastEventId])

  useEffect(() => {
    loadOverview()
  }, [loadOverview])

  const post = async (body: Record<string, string>) => {
    const response = await fetch(`/api/admin/past-events/${pastEventId}/access`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, extraHtml, ...body }),
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Something went wrong')
    return data
  }

  const handleTest = async () => {
    setIsWorking(true)
    setResult(null)
    try {
      await post({ action: 'test', testEmail })
      setResult({ success: true, message: `Test email sent to ${testEmail}. Its link works, so you can check the videos too.` })
    } catch (err) {
      setResult({ success: false, message: err instanceof Error ? err.message : 'Failed to send test' })
    } finally {
      setIsWorking(false)
    }
  }

  const pending = overview?.recipients.filter((recipient) => !recipient.emailedAt) ?? []

  const handleSend = async () => {
    if (!window.confirm(`Give access and email ${pending.length} people? This cannot be undone.`)) return

    setIsWorking(true)
    setResult(null)
    try {
      const data = await post({ action: 'send' })
      const failedNote = data.failed.length ? ` ${data.failed.length} failed; send again to retry them.` : ''
      setResult({
        success: data.failed.length === 0,
        message: `Gave access to ${data.accessCreated} new people and sent ${data.sent} emails.${failedNote}`,
      })
      await loadOverview()
    } catch (err) {
      setResult({ success: false, message: err instanceof Error ? err.message : 'Failed to send' })
    } finally {
      setIsWorking(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    )
  }

  if (error || !overview) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-md p-4 text-red-700">{error || 'Not found'}</div>
      </div>
    )
  }

  const emailedCount = overview.recipients.length - pending.length

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link href="/admin/past-events" className="text-sm text-orange-600 hover:text-orange-700">
            ← Back to Past Events
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{overview.pastEvent.title}</h1>
          <p className="text-sm text-gray-600 mt-1">
            Give paid registrants free access to the recording and email them their personal watch link.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {!overview.originalEvent ? (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-800 text-sm">
            This past event isn&apos;t linked to the event it was recorded at. Open it in the Studio, set{' '}
            <strong>Original Event</strong>, publish, then reload this page.
          </div>
        ) : (
          <>
            {/* Summary */}
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">
                Recorded at <strong className="text-gray-900">{overview.originalEvent.title}</strong>. Only registrants
                whose card payment went through are included; free and complimentary registrations are not.
              </p>
              <div className="grid grid-cols-3 gap-4 mt-4">
                <div>
                  <div className="text-2xl font-bold text-gray-900">{overview.recipients.length}</div>
                  <div className="text-xs text-gray-500">Paid registrants</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-700">{emailedCount}</div>
                  <div className="text-xs text-gray-500">Already emailed</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-orange-600">{pending.length}</div>
                  <div className="text-xs text-gray-500">Waiting for their email</div>
                </div>
              </div>
              <button
                onClick={() => setShowRecipients(!showRecipients)}
                className="mt-4 text-sm text-orange-600 hover:text-orange-700"
              >
                {showRecipients ? 'Hide' : 'Show'} the list
              </button>
              {showRecipients && (
                <ul className="mt-3 max-h-72 overflow-y-auto divide-y divide-gray-100 border border-gray-200 rounded-md text-sm">
                  {overview.recipients.map((recipient) => (
                    <li key={recipient.email} className="flex justify-between gap-4 px-3 py-2">
                      <span className="min-w-0 truncate">
                        <span className="text-gray-900">{recipient.name}</span>{' '}
                        <span className="text-gray-500">{recipient.email}</span>
                      </span>
                      <span className={`flex-shrink-0 text-xs ${recipient.emailedAt ? 'text-green-700' : 'text-gray-400'}`}>
                        {recipient.emailedAt
                          ? `Emailed ${new Date(recipient.emailedAt).toLocaleDateString('en-US')}`
                          : recipient.hasAccess
                            ? 'Has access, not emailed'
                            : 'Not yet'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Email */}
            <div className="bg-white rounded-lg shadow p-6 space-y-4">
              <h2 className="text-lg font-medium text-gray-900">The email</h2>
              <p className="text-sm text-gray-600">
                Every email already includes a greeting, the personal &ldquo;Watch the Recordings&rdquo; button
                {overview.pastEvent.sessionCount > 1 ? ' and the list of sessions' : ''}. Use the box below for anything
                else you want to tell people, like announcements or store promotions.
              </p>
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                  Subject
                </label>
                <input
                  id="subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  disabled={isWorking}
                />
              </div>
              <div>
                <span className="block text-sm font-medium text-gray-700 mb-1">Additional message (optional)</span>
                <p className="text-xs text-gray-500 mb-2">
                  Use <code className="bg-gray-100 px-1 rounded">{'{{firstName}}'}</code> to personalize.
                </p>
                <RichTextEmailEditor value={extraHtml} onChange={setExtraHtml} disabled={isWorking} />
              </div>

              <div className="border-t border-gray-200 pt-4">
                <span className="block text-sm font-medium text-gray-700 mb-1">Send yourself a test first</span>
                <div className="flex flex-wrap gap-3">
                  <input
                    type="email"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    placeholder="you@eastgatejax.com"
                    className="flex-1 min-w-[220px] px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                    disabled={isWorking}
                  />
                  <button
                    onClick={handleTest}
                    disabled={isWorking || !testEmail.trim() || !subject.trim()}
                    className="px-5 py-2 border border-orange-600 text-orange-700 rounded-md hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    Send test
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <button
                  onClick={handleSend}
                  disabled={isWorking || pending.length === 0 || !subject.trim()}
                  className="w-full sm:w-auto px-6 py-3 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
                >
                  {isWorking
                    ? 'Working…'
                    : pending.length === 0
                      ? 'Everyone has been emailed'
                      : `Give access & email ${pending.length} ${pending.length === 1 ? 'person' : 'people'}`}
                </button>
                <p className="text-xs text-gray-500 mt-2">
                  Safe to press again later: people who were already emailed are skipped.
                </p>
              </div>

              {result && (
                <div
                  className={`p-4 rounded-md text-sm ${
                    result.success ? 'bg-green-50 border border-green-200 text-green-800' : 'bg-red-50 border border-red-200 text-red-800'
                  }`}
                >
                  {result.message}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function PastEventAccessPage() {
  return (
    <AdminGuard>
      <PastEventAccessContent />
    </AdminGuard>
  )
}
