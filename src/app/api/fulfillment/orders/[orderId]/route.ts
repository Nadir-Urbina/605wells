import { NextRequest, NextResponse } from 'next/server'
import { canAccessFulfillment } from '@/lib/fulfillment-auth'
import { liveClient, writeClient } from '@/lib/sanity'
import { storeQueries, type StoreOrder, type StoreSettings } from '@/lib/store'
import { sendOrderReadyForPickup, sendOrderShipped } from '@/lib/store-emails'

interface Props {
  params: Promise<{ orderId: string }>
}

type Action = 'ship' | 'ready-for-pickup' | 'picked-up' | 'resend-email' | 'reopen' | 'cancel' | 'save-notes'

export async function PATCH(request: NextRequest, { params }: Props) {
  if (!(await canAccessFulfillment(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { orderId } = await params
  let body: { action?: Action; carrier?: string; trackingNumber?: string; notes?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const order: StoreOrder | null = await writeClient.fetch(
    `*[_type == "storeOrder" && _id == $orderId && status != "awaiting-payment"][0]`,
    { orderId }
  )
  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  }

  const now = new Date().toISOString()
  const pickupInstructions = async () =>
    ((await liveClient.fetch(storeQueries.settings)) as StoreSettings | null)?.pickupInstructions

  // Saves the change first, then emails; if the email fails the change
  // stands and staff can press "Resend email".
  const update = async (fields: Partial<StoreOrder>, unset: string[] = []) => {
    await writeClient.patch(order._id).set(fields).unset(unset).commit()
    return { ...order, ...fields } as StoreOrder
  }

  try {
    switch (body.action) {
      case 'ship': {
        const trackingNumber = body.trackingNumber?.trim()
        if (!trackingNumber) {
          return NextResponse.json({ error: 'Enter the tracking number' }, { status: 400 })
        }
        const updated = await update({
          status: 'fulfilled',
          carrier: body.carrier?.trim() || undefined,
          trackingNumber,
          fulfilledAt: now,
        })
        await sendOrderShipped(updated)
        await update({ customerNotifiedAt: new Date().toISOString() })
        break
      }

      case 'ready-for-pickup':
        await sendOrderReadyForPickup(order, await pickupInstructions())
        await update({ customerNotifiedAt: now })
        break

      case 'picked-up':
        await update({ status: 'fulfilled', fulfilledAt: now })
        break

      case 'resend-email':
        if (order.deliveryMethod === 'pickup') {
          await sendOrderReadyForPickup(order, await pickupInstructions())
        } else if (order.trackingNumber) {
          await sendOrderShipped(order)
        } else {
          return NextResponse.json({ error: 'Add a tracking number first' }, { status: 400 })
        }
        await update({ customerNotifiedAt: now })
        break

      case 'reopen':
        await update({ status: 'pending' }, ['fulfilledAt'])
        break

      case 'cancel':
        await update({ status: 'cancelled' })
        break

      case 'save-notes':
        await update({ notes: body.notes ?? '' })
        break

      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }
  } catch (error) {
    console.error(`Fulfillment action ${body.action} failed for ${order.orderNumber}:`, error)
    return NextResponse.json(
      {
        error: `Something went wrong: ${error instanceof Error ? error.message : 'unknown error'}. Refresh to see what was saved; if the customer wasn't emailed, use "Resend email".`,
      },
      { status: 500 }
    )
  }

  return NextResponse.json({ success: true })
}
