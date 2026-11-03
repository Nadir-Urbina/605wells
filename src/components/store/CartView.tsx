'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useCart } from './CartProvider'
import { formatPrice, shippingCostFor, MAX_QUANTITY_PER_ITEM, type DeliveryMethod, type StoreSettings } from '@/lib/store'

export default function CartView({ settings }: { settings: StoreSettings | null }) {
  const { lines, setQuantity, remove } = useCart()
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('ship')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
  const shipping = shippingCostFor(subtotal, deliveryMethod, settings)
  const pickupOffered = settings?.offerLocalPickup !== false

  const handleCheckout = async () => {
    setIsSubmitting(true)
    setError('')
    try {
      const response = await fetch('/api/store/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deliveryMethod,
          items: lines.map(({ productId, variantKey, quantity }) => ({ productId, variantKey, quantity })),
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not start checkout')
      window.location.href = data.url
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start checkout')
      setIsSubmitting(false)
    }
  }

  if (lines.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Your cart is empty</h1>
        <Link href="/store" className="inline-block mt-6 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-8 rounded-lg">
          Browse the Store
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Your Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <ul className="lg:col-span-2 bg-white rounded-lg shadow-sm divide-y divide-gray-100">
          {lines.map((line) => (
            <li key={`${line.productId}-${line.variantKey}`} className="flex gap-4 p-4">
              <Link href={`/store/${line.slug}`} className="relative w-20 h-20 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden">
                {line.imageUrl && <Image src={line.imageUrl} alt={line.title} fill sizes="80px" className="object-cover" />}
              </Link>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">{line.title}</p>
                <p className="text-sm text-gray-600">{line.variantLabel}</p>
                <div className="flex items-center gap-4 mt-2">
                  <select
                    value={line.quantity}
                    onChange={(e) => setQuantity(line.productId, line.variantKey, Number(e.target.value))}
                    className="border border-gray-300 rounded-md px-2 py-1 text-sm"
                    aria-label={`Quantity of ${line.title} ${line.variantLabel}`}
                  >
                    {Array.from({ length: MAX_QUANTITY_PER_ITEM }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => remove(line.productId, line.variantKey)}
                    className="text-sm text-gray-500 hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <p className="font-semibold text-gray-900">{formatPrice(line.price * line.quantity)}</p>
            </li>
          ))}
        </ul>

        <div className="bg-white rounded-lg shadow-sm p-6 h-fit space-y-5">
          {pickupOffered && (
            <fieldset>
              <legend className="text-sm font-semibold text-gray-900 mb-2">Delivery</legend>
              <div className="space-y-2">
                {(['ship', 'pickup'] as const).map((method) => (
                  <label
                    key={method}
                    className={`flex items-start gap-3 p-3 border rounded-md cursor-pointer ${
                      deliveryMethod === method ? 'border-purple-600 bg-purple-50' : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      checked={deliveryMethod === method}
                      onChange={() => setDeliveryMethod(method)}
                      className="mt-1"
                    />
                    <span className="text-sm">
                      <span className="block font-semibold text-gray-900">
                        {method === 'ship' ? 'Ship to me' : 'Pick up at East Gate (free)'}
                      </span>
                      <span className="block text-gray-600">
                        {method === 'ship'
                          ? 'Enter your address on the next page.'
                          : settings?.pickupInstructions || '605 Wells Rd., Orange Park, FL. We will email you when it is ready.'}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-600">Subtotal</dt>
              <dd className="text-gray-900">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-600">{deliveryMethod === 'pickup' ? 'Pickup' : 'Shipping'}</dt>
              <dd className="text-gray-900">{shipping ? formatPrice(shipping) : 'Free'}</dd>
            </div>
            <div className="flex justify-between text-base font-bold pt-2 border-t border-gray-200">
              <dt>Total</dt>
              <dd>{formatPrice(subtotal + shipping)}</dd>
            </div>
          </dl>
          {deliveryMethod === 'ship' && settings?.freeShippingOver && subtotal < settings.freeShippingOver && (
            <p className="text-xs text-gray-500">Free shipping on orders of {formatPrice(settings.freeShippingOver)} or more.</p>
          )}

          {error && <div className="bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-700">{error}</div>}

          <button
            onClick={handleCheckout}
            disabled={isSubmitting || !settings}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white font-bold py-3 rounded-lg transition-colors"
          >
            {isSubmitting ? 'Opening secure checkout…' : 'Check Out'}
          </button>
          {!settings && <p className="text-xs text-gray-500 text-center">Checkout opens soon.</p>}
          <p className="text-xs text-gray-500 text-center">Secure payment powered by Stripe</p>
        </div>
      </div>
    </div>
  )
}
