'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import AdminGuard from '@/components/AdminGuard'

interface PastEventRow {
  _id: string
  title: string
  slug: string
  eventDate: string
  price: number
  isActive: boolean
  sessionCount: number | null
  originalEventTitle?: string
  accessCount: number
  purchasedCount: number
}

function PastEventsContent() {
  const [pastEvents, setPastEvents] = useState<PastEventRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/admin/past-events')
      .then(async (response) => {
        if (!response.ok) throw new Error('Failed to load past events')
        const data = await response.json()
        setPastEvents(data.pastEvents)
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link href="/admin/dashboard" className="text-sm text-orange-600 hover:text-orange-700">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mt-2">Past Events</h1>
          <p className="text-sm text-gray-600 mt-1">
            Recordings for sale on the website. Create and edit them in the{' '}
            <Link href="/studio" className="text-orange-600 hover:text-orange-700 underline">
              Studio
            </Link>{' '}
            under Past Event; give attendees access here.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-600"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 text-red-700">{error}</div>
        ) : pastEvents.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-600">No past events yet.</div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recording</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sessions</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Purchases</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">People with access</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {pastEvents.map((pastEvent) => (
                  <tr key={pastEvent._id}>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{pastEvent.title}</div>
                      <div className="text-xs text-gray-500">
                        {new Date(pastEvent.eventDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        {!pastEvent.isActive && <span className="ml-2 text-red-600 font-medium">Not for sale</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">${pastEvent.price.toFixed(2)}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{pastEvent.sessionCount || 1}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{pastEvent.purchasedCount}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{pastEvent.accessCount}</td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/admin/past-events/${pastEvent._id}`}
                        className="text-sm font-medium text-orange-600 hover:text-orange-700"
                      >
                        Give attendees access →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default function PastEventsPage() {
  return (
    <AdminGuard>
      <PastEventsContent />
    </AdminGuard>
  )
}
