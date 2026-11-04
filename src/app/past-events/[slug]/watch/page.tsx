'use client'

import { useEffect, useState, use } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import KingdomBuilderForm from '@/components/KingdomBuilderForm'

interface WatchSession {
  key: string
  title: string
  speaker?: string
  duration?: string
  playerUrl: string | null
}

interface AttendeeInfo {
  attendeeName: string
  attendeeEmail: string
  accessType: 'purchased' | 'complimentary' | 'admin'
  pastEvent: {
    title: string
    slug: string
    sessions: WatchSession[]
    eventDate: string
    duration?: string
    speakers?: string[]
  }
  accessInfo: {
    accessCount: number
    firstAccess: boolean
  }
}

export default function WatchPastEventPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params)
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const [isValidating, setIsValidating] = useState(true)
  const [attendeeInfo, setAttendeeInfo] = useState<AttendeeInfo | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isKingdomBuilderFormOpen, setIsKingdomBuilderFormOpen] = useState(false)
  const [isCtaDismissed, setIsCtaDismissed] = useState(false)
  const [currentSessionIndex, setCurrentSessionIndex] = useState(0)
  const [isWelcomeVisible, setIsWelcomeVisible] = useState(true)

  const validateAccess = async () => {
    try {
      const response = await fetch('/api/past-events/validate-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          pastEventSlug: resolvedParams.slug,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Access denied')
      }

      if (data.valid) {
        setAttendeeInfo(data)
      } else {
        throw new Error('Invalid access token')
      }
    } catch (err: unknown) {
      console.error('Validation error:', err)
      setError(err instanceof Error ? err.message : 'Failed to validate access')
    } finally {
      setIsValidating(false)
    }
  }

  useEffect(() => {
    if (!token) {
      setError('No access token provided. Please check your email for the access link.')
      setIsValidating(false)
      return
    }

    validateAccess()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, resolvedParams.slug])

  // The first-visit welcome banner hides itself after a few seconds
  useEffect(() => {
    if (!attendeeInfo?.accessInfo.firstAccess) return
    const timer = setTimeout(() => setIsWelcomeVisible(false), 8000)
    return () => clearTimeout(timer)
  }, [attendeeInfo])

  // Loading state
  if (isValidating) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Validating your access...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !attendeeInfo) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
              <svg
                className="h-8 w-8 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <div className="space-y-3">
              <Link
                href="/past-events"
                className="block w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 transition-colors font-semibold"
              >
                Browse Past Events
              </Link>
              <p className="text-sm text-gray-500">
                Need help? Contact us at{' '}
                <a href="mailto:info@eastgatejax.com" className="text-purple-600 hover:underline">
                  info@eastgatejax.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Success state - show video player
  const sessions = attendeeInfo.pastEvent.sessions
  const currentSession = sessions[currentSessionIndex]

  const selectSession = (index: number) => {
    setCurrentSessionIndex(index)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const eventDate = new Date(attendeeInfo.pastEvent.eventDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/past-events" className="text-purple-600 hover:text-purple-700 font-semibold text-sm sm:text-base">
              ← Back to Past Events
            </Link>
            <div className="text-xs sm:text-sm text-gray-600">
              Welcome, {attendeeInfo.attendeeName.split(' ')[0]}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Welcome Banner */}
        {attendeeInfo.accessInfo.firstAccess && isWelcomeVisible && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
            <div className="flex items-start">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 mr-2 sm:mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <div>
                <h3 className="text-green-900 font-semibold mb-1 text-sm sm:text-base">Welcome! Your access is active</h3>
                <p className="text-green-700 text-xs sm:text-sm">
                  You now have unlimited access to this recording. Bookmark this page or save the link from your email to watch anytime.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Event Info */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-4 sm:mb-6">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            {attendeeInfo.pastEvent.title}
          </h1>
          <div className="text-sm sm:text-base text-gray-600">
            {eventDate}
          </div>

          {/* Speakers */}
          {attendeeInfo.pastEvent.speakers && attendeeInfo.pastEvent.speakers.length > 0 && (
            <div className="mt-3 sm:mt-4">
              <span className="text-xs sm:text-sm text-gray-600">Featured Speakers: </span>
              <span className="text-xs sm:text-sm text-gray-900 font-medium">
                {attendeeInfo.pastEvent.speakers.join(', ')}
              </span>
            </div>
          )}
        </div>

        {/* Kingdom Builder CTA - Dismissible */}
        {!isCtaDismissed && (
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4 sm:p-6 mb-4 sm:mb-6 relative">
            <button
              onClick={() => setIsCtaDismissed(true)}
              className="absolute top-2 right-2 sm:top-3 sm:right-3 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h3 className="text-lg sm:text-xl font-bold text-purple-900 mb-3 sm:mb-4 pr-8">
              Support our Mission
            </h3>
            <p className="text-purple-700 text-sm sm:text-base mb-4 sm:mb-6">
            Join the Foundational Builders partnering with us to establish East Gate Revival Hub as a regional Kingdom Hub. 
            Your monthly giving empowers our outreach efforts, expands our local impact, and helps us release transformational content.
            </p>
            <button
              onClick={() => setIsKingdomBuilderFormOpen(true)}
              className="w-full sm:w-auto bg-gradient-to-r from-purple-600 via-blue-600 to-purple-700 text-white font-bold py-3 px-6 sm:px-8 rounded-lg hover:from-purple-700 hover:via-blue-700 hover:to-purple-800 transition-all duration-300 shadow-lg hover:shadow-xl text-sm sm:text-base"
            >
              Become a Kingdom Builder
            </button>
          </div>
        )}

        {/* Video Player */}
        {sessions.length > 1 && currentSession && (
          <div className="mb-3">
            <p className="text-xs sm:text-sm text-gray-500">
              Session {currentSessionIndex + 1} of {sessions.length}
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">{currentSession.title}</h2>
          </div>
        )}
        <div className="bg-black rounded-lg overflow-hidden shadow-lg">
          {currentSession?.playerUrl ? (
            <div className="relative aspect-video w-full">
              <iframe
                key={currentSession.key}
                src={currentSession.playerUrl}
                title={currentSession.title}
                className="absolute inset-0 w-full h-full"
                allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="relative aspect-video flex items-center justify-center">
              <div className="text-center text-white p-8">
                <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                </svg>
                <p className="text-lg">Video player not configured</p>
                <p className="text-sm opacity-75 mt-2">Please contact support</p>
              </div>
            </div>
          )}
        </div>

        {/* Session List */}
        {sessions.length > 1 && (
          <div className="bg-white rounded-lg shadow-sm mt-4 sm:mt-6">
            <h3 className="text-base sm:text-lg font-bold text-gray-900 px-4 sm:px-6 pt-4 sm:pt-6 pb-2">
              All Sessions
            </h3>
            <ol className="divide-y divide-gray-100">
              {sessions.map((session, index) => {
                const isCurrent = index === currentSessionIndex
                return (
                  <li key={session.key}>
                    <button
                      onClick={() => selectSession(index)}
                      className={`w-full text-left flex items-center gap-4 px-4 sm:px-6 py-3 sm:py-4 transition-colors ${
                        isCurrent ? 'bg-purple-50' : 'hover:bg-gray-50'
                      }`}
                    >
                      <span
                        className={`flex-shrink-0 w-8 h-8 rounded-full font-semibold flex items-center justify-center text-sm ${
                          isCurrent ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span className="min-w-0">
                        <span className={`block font-semibold ${isCurrent ? 'text-purple-900' : 'text-gray-900'}`}>
                          {session.title}
                        </span>
                        {(session.speaker || session.duration) && (
                          <span className="block text-xs sm:text-sm text-gray-600">
                            {[session.speaker, session.duration].filter(Boolean).join(' • ')}
                          </span>
                        )}
                      </span>
                      {isCurrent && (
                        <span className="ml-auto text-xs font-semibold text-purple-700 flex-shrink-0">Now playing</span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        )}
      </div>

      {/* Kingdom Builder Form Modal */}
      <KingdomBuilderForm
        isOpen={isKingdomBuilderFormOpen}
        onClose={() => setIsKingdomBuilderFormOpen(false)}
        onPaymentSuccess={(donationType) => {
          setIsKingdomBuilderFormOpen(false)
          const message = donationType === 'monthly'
            ? 'Thank you for becoming a Kingdom Builder! You will receive a confirmation email shortly.'
            : 'Thank you for your generous gift! You will receive a confirmation email shortly.'
          alert(message)
        }}
      />
    </div>
  )
}
