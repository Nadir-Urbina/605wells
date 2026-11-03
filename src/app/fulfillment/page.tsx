'use client'

import { useCallback, useEffect, useState } from 'react'
import { CARRIERS, formatPrice, trackingUrl, type OrderStatus, type StoreOrder } from '@/lib/store'

type Tab = Exclude<OrderStatus, 'awaiting-payment'>

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'pending', label: 'To do' },
  { id: 'fulfilled', label: 'Fulfilled' },
  { id: 'cancelled', label: 'Cancelled' },
]

function formatDate(value?: string) {
  if (!value) return ''
  return new Date(value).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

export default function FulfillmentPage() {
  const [orders, setOrders] = useState<StoreOrder[] | null>(null)
  const [tab, setTab] = useState<Tab>('pending')
  const [error, setError] = useState('')

  const loadOrders = useCallback(async () => {
    const response = await fetch('/api/fulfillment/orders')
    if (response.status === 401) {
      window.location.href = '/fulfillment/login'
      return
    }
    if (!response.ok) {
      setError('Could not load orders. Refresh to try again.')
      return
    }
    const data = await response.json()
    setOrders(data.orders)
  }, [])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  const handleLogout = async () => {
    await fetch('/api/fulfillment/logout', { method: 'POST' })
    window.location.href = '/fulfillment/login'
  }

  const visible = (orders ?? [])
    .filter((order) => order.status === tab)
    // Oldest first in the to-do list, so nothing waits too long
    .sort((a, b) => (tab === 'pending' ? 1 : -1) * ((a.paidAt ?? '') < (b.paidAt ?? '') ? -1 : 1))

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Store Orders</h1>
            <p className="text-sm text-gray-600">Pack, ship and mark orders as done</p>
          </div>
          <button onClick={handleLogout} className="text-sm text-gray-600 hover:text-gray-900">
            Sign out
          </button>
        </div>
        <div className="max-w-4xl mx-auto px-4 flex gap-1">
          {TABS.map(({ id, label }) => {
            const count = (orders ?? []).filter((order) => order.status === id).length
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`px-4 py-3 text-sm font-semibold border-b-2 ${
                  tab === id ? 'border-purple-600 text-purple-700' : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                {label}
                {orders && <span className="ml-1.5 text-xs">({count})</span>}
              </button>
            )
          })}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 text-red-700">{error}</div>
        ) : !orders ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
          </div>
        ) : visible.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-600">
            {tab === 'pending' ? 'All caught up. No orders waiting.' : 'No orders here yet.'}
          </div>
        ) : (
          visible.map((order) => <OrderCard key={order._id} order={order} onChanged={loadOrders} />)
        )}
      </div>
    </div>
  )
}

function OrderCard({ order, onChanged }: { order: StoreOrder; onChanged: () => Promise<void> }) {
  const [carrier, setCarrier] = useState(order.carrier || 'USPS')
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber || '')
  const [notes, setNotes] = useState(order.notes || '')
  const [isWorking, setIsWorking] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  const act = async (action: string, extra: Record<string, string> = {}, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return
    setIsWorking(true)
    setMessage(null)
    try {
      const response = await fetch(`/api/fulfillment/orders/${order._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Something went wrong')
      if (action === 'save-notes') setMessage({ ok: true, text: 'Notes saved.' })
      await onChanged()
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : 'Something went wrong' })
    } finally {
      setIsWorking(false)
    }
  }

  const address = order.shippingAddress
  const isPickup = order.deliveryMethod === 'pickup'
  const link = order.trackingNumber ? trackingUrl(order.carrier, order.trackingNumber) : null

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <span className="font-mono font-bold text-gray-900">{order.orderNumber}</span>
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded ${
              isPickup ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
            }`}
          >
            {isPickup ? 'Pickup' : 'Ship'}
          </span>
        </div>
        <span className="text-sm text-gray-500">Paid {formatDate(order.paidAt)}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 px-5 py-4">
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Pack</h3>
          <ul className="space-y-1">
            {order.items.map((item) => (
              <li key={item._key} className="text-gray-900">
                <span className="font-bold">{item.quantity} ×</span> {item.productTitle}{' '}
                <span className="text-gray-600">({item.variantLabel})</span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-gray-500 mt-2">Total paid {formatPrice(order.total ?? 0)}</p>
        </div>
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">{isPickup ? 'Customer' : 'Ship to'}</h3>
          <p className="text-gray-900 select-all">
            {isPickup ? (
              order.customer?.name
            ) : (
              <>
                {address?.name}
                <br />
                {address?.line1}
                {address?.line2 && (
                  <>
                    <br />
                    {address.line2}
                  </>
                )}
                <br />
                {address?.city}, {address?.state} {address?.postalCode}
              </>
            )}
          </p>
          <p className="text-sm mt-1">
            {order.customer?.email && (
              <a href={`mailto:${order.customer.email}`} className="text-purple-700 hover:underline block truncate">
                {order.customer.email}
              </a>
            )}
            {order.customer?.phone && (
              <a href={`tel:${order.customer.phone}`} className="text-purple-700 hover:underline">
                {order.customer.phone}
              </a>
            )}
          </p>
        </div>
      </div>

      <div className="px-5 py-4 border-t border-gray-100 space-y-3">
        {order.status === 'pending' && !isPickup && (
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1" htmlFor={`carrier-${order._id}`}>
                Carrier
              </label>
              <select
                id={`carrier-${order._id}`}
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2"
              >
                {CARRIERS.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-medium text-gray-600 mb-1" htmlFor={`tracking-${order._id}`}>
                Tracking number
              </label>
              <input
                id={`tracking-${order._id}`}
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 font-mono"
              />
            </div>
            <button
              onClick={() => act('ship', { carrier, trackingNumber })}
              disabled={isWorking || !trackingNumber.trim()}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white font-semibold px-4 py-2 rounded-md"
            >
              Mark shipped & email customer
            </button>
          </div>
        )}

        {order.status === 'pending' && isPickup && (
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => act('ready-for-pickup')}
              disabled={isWorking}
              className="border border-purple-600 text-purple-700 hover:bg-purple-50 disabled:opacity-50 font-semibold px-4 py-2 rounded-md"
            >
              {order.customerNotifiedAt ? 'Email "ready for pickup" again' : 'Email customer: ready for pickup'}
            </button>
            <button
              onClick={() => act('picked-up')}
              disabled={isWorking}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white font-semibold px-4 py-2 rounded-md"
            >
              Mark picked up
            </button>
          </div>
        )}

        {order.status === 'fulfilled' && (
          <div className="text-sm text-gray-700 space-y-1">
            <p>
              {isPickup ? 'Picked up' : 'Shipped'} {formatDate(order.fulfilledAt)}
              {order.trackingNumber && (
                <>
                  {' '}• {order.carrier}{' '}
                  {link ? (
                    <a href={link} target="_blank" rel="noopener noreferrer" className="font-mono text-purple-700 hover:underline">
                      {order.trackingNumber}
                    </a>
                  ) : (
                    <span className="font-mono">{order.trackingNumber}</span>
                  )}
                </>
              )}
            </p>
          </div>
        )}

        <p className="text-xs text-gray-500">
          {order.customerNotifiedAt
            ? `Customer emailed ${formatDate(order.customerNotifiedAt)}`
            : 'Customer not emailed yet (besides the order confirmation)'}
        </p>

        <details className="text-sm">
          <summary className="cursor-pointer text-gray-600 hover:text-gray-900">Notes & more</summary>
          <div className="mt-3 space-y-3">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Internal notes (not sent to the customer)"
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
            <div className="flex flex-wrap gap-2">
              <button onClick={() => act('save-notes', { notes })} disabled={isWorking} className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50">
                Save notes
              </button>
              {order.status === 'fulfilled' && (
                <>
                  <button onClick={() => act('resend-email')} disabled={isWorking} className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50">
                    Resend email
                  </button>
                  <button onClick={() => act('reopen')} disabled={isWorking} className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50">
                    Move back to To do
                  </button>
                </>
              )}
              {order.status === 'cancelled' && (
                <button onClick={() => act('reopen')} disabled={isWorking} className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50">
                  Move back to To do
                </button>
              )}
              {order.status !== 'cancelled' && (
                <button
                  onClick={() =>
                    act(
                      'cancel',
                      {},
                      'Cancel this order? This does not refund the customer or put items back in stock; do those in Stripe and the Studio.'
                    )
                  }
                  disabled={isWorking}
                  className="px-3 py-1.5 border border-red-200 text-red-700 rounded-md hover:bg-red-50"
                >
                  Cancel order
                </button>
              )}
            </div>
          </div>
        </details>

        {message && <p className={`text-sm ${message.ok ? 'text-green-700' : 'text-red-700'}`}>{message.text}</p>}
      </div>
    </div>
  )
}
