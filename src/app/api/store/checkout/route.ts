import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import Stripe from 'stripe'
import { liveClient, writeClient, urlFor } from '@/lib/sanity'
import {
  storeQueries,
  shippingCostFor,
  MAX_QUANTITY_PER_ITEM,
  type DeliveryMethod,
  type StoreProduct,
  type StoreSettings,
} from '@/lib/store'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20' as Stripe.LatestApiVersion,
})

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.eastgatejax.com'

interface CartLine {
  productId: string
  variantKey: string
  quantity: number
}

// Short, unambiguous order numbers for staff and customers (no 0/O, 1/I)
function newOrderNumber() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.randomBytes(6)
  return `EG-${Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('')}`
}

export async function POST(request: NextRequest) {
  let body: { items?: CartLine[]; deliveryMethod?: DeliveryMethod }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const lines = (body.items ?? []).filter((line) => line?.productId && line?.variantKey)
  const deliveryMethod: DeliveryMethod = body.deliveryMethod === 'pickup' ? 'pickup' : 'ship'

  if (lines.length === 0) {
    return NextResponse.json({ error: 'Your cart is empty' }, { status: 400 })
  }
  if (lines.length > 20 || lines.some((line) => !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > MAX_QUANTITY_PER_ITEM)) {
    return NextResponse.json({ error: 'Invalid quantity in cart' }, { status: 400 })
  }

  // Prices and stock always come from Sanity, never from the browser
  const [products, settings]: [StoreProduct[], StoreSettings | null] = await Promise.all([
    liveClient.fetch(storeQueries.productsByIds, { ids: [...new Set(lines.map((line) => line.productId))] }),
    liveClient.fetch(storeQueries.settings),
  ])

  if (!settings) {
    return NextResponse.json({ error: 'The store is not set up yet' }, { status: 503 })
  }
  if (deliveryMethod === 'pickup' && settings.offerLocalPickup === false) {
    return NextResponse.json({ error: 'Pickup is not available right now' }, { status: 400 })
  }

  const productsById = new Map(products.map((product) => [product._id, product]))
  const items = []

  for (const line of lines) {
    const product = productsById.get(line.productId)
    const variant = product?.variants.find((v) => v._key === line.variantKey)
    if (!product || !variant) {
      return NextResponse.json({ error: 'An item in your cart is no longer available. Please remove it and try again.' }, { status: 409 })
    }

    const inCart = lines
      .filter((other) => other.productId === line.productId && other.variantKey === line.variantKey)
      .reduce((sum, other) => sum + other.quantity, 0)
    if (inCart > variant.stock) {
      return NextResponse.json(
        {
          error:
            variant.stock > 0
              ? `Only ${variant.stock} left of ${product.title} (${variant.label}). Please update your cart.`
              : `${product.title} (${variant.label}) just sold out. Please remove it from your cart.`,
        },
        { status: 409 }
      )
    }

    items.push({ product, variant, quantity: line.quantity })
  }

  const subtotal = Math.round(items.reduce((sum, item) => sum + item.product.price * item.quantity, 0) * 100) / 100
  const shippingCost = shippingCostFor(subtotal, deliveryMethod, settings)
  const orderNumber = newOrderNumber()

  const order = await writeClient.create({
    _type: 'storeOrder',
    orderNumber,
    status: 'awaiting-payment',
    deliveryMethod,
    items: items.map((item) => ({
      _key: crypto.randomUUID(),
      product: { _type: 'reference', _ref: item.product._id, _weak: true },
      productTitle: item.product.title,
      variantKey: item.variant._key,
      variantLabel: item.variant.label,
      quantity: item.quantity,
      unitPrice: item.product.price,
    })),
    subtotal,
    shippingCost,
    createdAt: new Date().toISOString(),
  })

  const metadata = { type: 'store_order', orderId: order._id, orderNumber }

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: 'usd',
          unit_amount: Math.round(item.product.price * 100),
          product_data: {
            name: `${item.product.title} (${item.variant.label})`,
            images: item.product.images?.[0] ? [urlFor(item.product.images[0]).width(600).url()] : undefined,
          },
        },
      })),
      ...(deliveryMethod === 'ship' && {
        shipping_address_collection: { allowed_countries: ['US'] },
        shipping_options: [
          {
            shipping_rate_data: {
              type: 'fixed_amount',
              display_name: shippingCost === 0 ? 'Free shipping' : 'Shipping',
              fixed_amount: { amount: Math.round(shippingCost * 100), currency: 'usd' },
            },
          },
        ],
      }),
      phone_number_collection: { enabled: true },
      metadata,
      payment_intent_data: {
        metadata,
        description: `East Gate store order ${orderNumber}`,
      },
      // Stock isn't held while someone sits on the payment page, so keep it short
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      success_url: `${BASE_URL}/store/order-confirmed?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${BASE_URL}/store/cart`,
    })

    await writeClient.patch(order._id).set({ stripeCheckoutSessionId: session.id }).commit()
    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Store checkout error:', error)
    await writeClient.delete(order._id).catch(() => {})
    return NextResponse.json({ error: 'Could not start checkout. Please try again.' }, { status: 500 })
  }
}
