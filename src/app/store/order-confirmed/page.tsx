import { Metadata } from 'next'
import Link from 'next/link'
import Stripe from 'stripe'
import ClearCart from '@/components/store/ClearCart'

export const metadata: Metadata = {
  title: 'Order Confirmed | Store | East Gate Revival Hub',
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20' as Stripe.LatestApiVersion,
})

type Props = {
  searchParams: Promise<{ session_id?: string }>
}

export default async function OrderConfirmedPage({ searchParams }: Props) {
  const { session_id: sessionId } = await searchParams

  let session: Stripe.Checkout.Session | null = null
  if (sessionId?.startsWith('cs_')) {
    session = await stripe.checkout.sessions.retrieve(sessionId).catch(() => null)
  }
  const paid = session?.metadata?.type === 'store_order' && session.payment_status === 'paid'

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 text-center">
      {paid ? (
        <>
          <ClearCart />
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
            <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Thank you for your order!</h1>
          <p className="text-gray-700 mt-4">
            Your order number is <strong>{session!.metadata!.orderNumber}</strong>. A confirmation is on its way to{' '}
            <strong>{session!.customer_details?.email}</strong>.
          </p>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-bold text-gray-900">We couldn&apos;t find that order</h1>
          <p className="text-gray-700 mt-4">
            If you completed a payment, check your email for a confirmation, or contact us at{' '}
            <a href="mailto:info@eastgatejax.com" className="text-purple-700 underline">
              info@eastgatejax.com
            </a>
            .
          </p>
        </>
      )}
      <Link href="/store" className="inline-block mt-8 text-purple-700 hover:text-purple-900 font-semibold">
        ← Back to the Store
      </Link>
    </div>
  )
}
