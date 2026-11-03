// Server-side store order handling: payment confirmation from the Stripe
// webhook. Fulfillment updates live in the fulfillment API route.

import type Stripe from 'stripe'
import { liveClient, writeClient } from './sanity'
import { storeQueries, type StoreOrder, type StoreSettings } from './store'
import { sendNewOrderNotification, sendOrderConfirmation } from './store-emails'

interface ShippingDetails {
  name?: string | null
  address?: Stripe.Address | null
}

/**
 * Marks the order paid and takes its items out of stock. Errors are thrown so
 * Stripe retries the webhook; a retry after success does nothing because the
 * order is no longer awaiting payment.
 */
export async function markStoreOrderPaid(session: Stripe.Checkout.Session) {
  if (session.payment_status !== 'paid') return

  const orderId = session.metadata?.orderId
  const order: (StoreOrder & { _rev: string }) | null = await writeClient.fetch(
    `*[_type == "storeOrder" && _id == $orderId][0]`,
    { orderId }
  )
  if (!order) {
    console.error('Store order not found for checkout session:', session.id, orderId)
    return
  }
  if (order.status !== 'awaiting-payment') return

  // Webhook payloads use the endpoint's API version: newer versions moved
  // shipping details under collected_information
  const loose = session as Stripe.Checkout.Session & {
    shipping_details?: ShippingDetails | null
    collected_information?: { shipping_details?: ShippingDetails | null } | null
  }
  const shipping = loose.collected_information?.shipping_details ?? loose.shipping_details
  const address = shipping?.address
  const details = session.customer_details

  const paidFields = {
    status: 'pending',
    paidAt: new Date().toISOString(),
    customer: {
      name: details?.name ?? shipping?.name ?? undefined,
      email: details?.email ?? undefined,
      phone: details?.phone ?? undefined,
    },
    ...(address && {
      shippingAddress: {
        name: shipping?.name ?? details?.name ?? undefined,
        line1: address.line1 ?? undefined,
        line2: address.line2 ?? undefined,
        city: address.city ?? undefined,
        state: address.state ?? undefined,
        postalCode: address.postal_code ?? undefined,
        country: address.country ?? undefined,
      },
    }),
    total: (session.amount_total ?? 0) / 100,
    shippingCost: session.shipping_cost ? session.shipping_cost.amount_total / 100 : order.shippingCost,
    stripePaymentIntentId: typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id,
  }

  // Decrement the published product and any unpublished draft of it, so an
  // editor publishing a draft later doesn't put old stock numbers back.
  // Products deleted since the order was placed are skipped.
  const productIds = [...new Set(order.items.map((item) => item.product?._ref).filter(Boolean) as string[])]
  const existingIds: string[] = await writeClient.fetch(`*[_id in $ids]._id`, {
    ids: [...productIds, ...productIds.map((id) => `drafts.${id}`)],
  })

  const transaction = writeClient.transaction()
  transaction.patch(order._id, (patch) => patch.ifRevisionId(order._rev).set(paidFields))
  for (const item of order.items) {
    const productId = item.product?._ref
    if (!productId) continue
    for (const id of [productId, `drafts.${productId}`]) {
      if (!existingIds.includes(id)) continue
      transaction.patch(id, (patch) => patch.dec({ [`variants[_key=="${item.variantKey}"].stock`]: item.quantity }))
    }
  }
  await transaction.commit()

  const paidOrder = { ...order, ...paidFields } as StoreOrder
  const settings: StoreSettings | null = await liveClient.fetch(storeQueries.settings)

  try {
    await sendOrderConfirmation(paidOrder, settings?.pickupInstructions)
  } catch (error) {
    console.error(`Failed to send confirmation for order ${order.orderNumber}:`, error)
  }
  try {
    await sendNewOrderNotification(paidOrder, settings?.orderNotificationEmails ?? [])
  } catch (error) {
    console.error(`Failed to send staff notification for order ${order.orderNumber}:`, error)
  }
}
