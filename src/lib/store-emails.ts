import { Resend } from 'resend'
import { formatPrice, trackingUrl, type StoreOrder } from './store'

const resend = new Resend(process.env.RESEND_API_KEY)
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.eastgatejax.com'
// A real inbox, so customers can reply with questions about their order
const FROM = 'East Gate Revival Hub <events@eastgatejax.com>'

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function firstName(order: StoreOrder) {
  return escapeHtml(order.customer?.name?.split(' ')[0] || 'there')
}

function itemsTable(order: StoreOrder) {
  const rows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #e3e3e3;">${item.quantity} × ${escapeHtml(item.productTitle)}<br><span style="font-size:13px;color:#666666;">${escapeHtml(item.variantLabel)}</span></td>
        <td style="padding:8px 0;border-bottom:1px solid #e3e3e3;text-align:right;vertical-align:top;">${formatPrice(item.unitPrice * item.quantity)}</td>
      </tr>`
    )
    .join('')

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:15px;line-height:22px;border-collapse:collapse;">
      ${rows}
      <tr><td style="padding:8px 0 0 0;color:#555555;">Subtotal</td><td style="padding:8px 0 0 0;text-align:right;color:#555555;">${formatPrice(order.subtotal)}</td></tr>
      <tr><td style="padding:4px 0;color:#555555;">${order.deliveryMethod === 'pickup' ? 'Pickup' : 'Shipping'}</td><td style="padding:4px 0;text-align:right;color:#555555;">${order.shippingCost ? formatPrice(order.shippingCost) : 'Free'}</td></tr>
      <tr><td style="padding:4px 0;font-weight:bold;">Total</td><td style="padding:4px 0;text-align:right;font-weight:bold;">${formatPrice(order.total ?? order.subtotal + order.shippingCost)}</td></tr>
    </table>`
}

function addressBlock(order: StoreOrder) {
  const address = order.shippingAddress
  if (!address?.line1) return ''
  const lines = [
    address.name,
    address.line1,
    address.line2,
    `${address.city ?? ''}, ${address.state ?? ''} ${address.postalCode ?? ''}`.trim(),
  ].filter(Boolean) as string[]
  return lines.map(escapeHtml).join('<br>')
}

function layout(heading: string, subheading: string, body: string) {
  return `
<div style="margin:0;padding:0;background-color:#f4f4f4;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f4;">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:8px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#222222;">
          <tr>
            <td style="background-color:#1F3864;padding:28px 32px;text-align:center;">
              <p style="margin:0;font-size:13px;letter-spacing:2px;color:#c9d3e8;text-transform:uppercase;">East Gate Revival Hub</p>
              <h1 style="margin:8px 0 0 0;font-size:26px;line-height:32px;color:#ffffff;">${heading}</h1>
              <p style="margin:8px 0 0 0;font-size:15px;color:#ffffff;">${subheading}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;font-size:16px;line-height:24px;">
              ${body}
              <p style="margin:24px 0 0 0;">Blessings,<br><strong>The East Gate Revival Hub Team</strong></p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f4f4f4;padding:16px 32px;text-align:center;font-size:12px;line-height:18px;color:#888888;">
              East Gate Revival Hub &middot; 605 Wells Rd., Orange Park, FL 32073
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</div>`
}

async function send(to: string | string[], subject: string, html: string) {
  const { error } = await resend.emails.send({ from: FROM, to, subject, html })
  if (error) throw new Error(error.message)
}

export async function sendOrderConfirmation(order: StoreOrder, pickupInstructions?: string) {
  if (!order.customer?.email) return
  const delivery =
    order.deliveryMethod === 'pickup'
      ? `<p style="margin:0 0 16px 0;">You chose <strong>pickup at East Gate</strong>. We'll email you when your order is ready.${pickupInstructions ? ` ${escapeHtml(pickupInstructions)}` : ''}</p>`
      : `<p style="margin:0 0 8px 0;">We'll email you a tracking number as soon as it ships to:</p>
         <p style="margin:0 0 16px 0;color:#555555;">${addressBlock(order)}</p>`

  await send(
    order.customer.email,
    `Order ${order.orderNumber} confirmed`,
    layout(
      'Thank you for your order',
      `Order ${order.orderNumber}`,
      `<p style="margin:0 0 16px 0;">Hi ${firstName(order)},</p>
       <p style="margin:0 0 16px 0;">We received your order and payment. Here's what you got:</p>
       ${itemsTable(order)}
       <div style="height:16px;"></div>
       ${delivery}
       <p style="margin:0;">Questions? Just reply to this email.</p>`
    )
  )
}

export async function sendNewOrderNotification(order: StoreOrder, recipients: string[]) {
  if (recipients.length === 0) return
  await send(
    recipients,
    `New store order ${order.orderNumber} (${order.deliveryMethod === 'pickup' ? 'pickup' : 'ship'})`,
    layout(
      'New order',
      `${order.orderNumber} • ${escapeHtml(order.customer?.name ?? '')}`,
      `${itemsTable(order)}
       <div style="height:16px;"></div>
       <p style="margin:0 0 16px 0;"><strong>${order.deliveryMethod === 'pickup' ? 'Pickup at East Gate' : 'Ship to:'}</strong><br>${addressBlock(order)}</p>
       <p style="margin:0;"><a href="${BASE_URL}/fulfillment" style="display:inline-block;background-color:#1F3864;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:6px;">Open the fulfillment portal</a></p>`
    )
  )
}

export async function sendOrderShipped(order: StoreOrder) {
  if (!order.customer?.email || !order.trackingNumber) return
  const url = trackingUrl(order.carrier, order.trackingNumber)
  const tracking = url
    ? `<a href="${url}" style="display:inline-block;background-color:#1F3864;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:6px;">Track your package</a>
       <p style="margin:12px 0 0 0;font-size:14px;color:#555555;">${escapeHtml(order.carrier ?? '')} tracking number: ${escapeHtml(order.trackingNumber)}</p>`
    : `<p style="margin:0;font-size:16px;">Tracking number${order.carrier ? ` (${escapeHtml(order.carrier)})` : ''}: <strong>${escapeHtml(order.trackingNumber)}</strong></p>`

  await send(
    order.customer.email,
    `Your order ${order.orderNumber} has shipped`,
    layout(
      'Your order is on its way',
      `Order ${order.orderNumber}`,
      `<p style="margin:0 0 16px 0;">Hi ${firstName(order)},</p>
       <p style="margin:0 0 16px 0;">Good news: your order has shipped.</p>
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#eef2f9;border-radius:6px;"><tr><td style="padding:20px;text-align:center;">${tracking}</td></tr></table>
       <div style="height:16px;"></div>
       ${itemsTable(order)}`
    )
  )
}

export async function sendOrderReadyForPickup(order: StoreOrder, pickupInstructions?: string) {
  if (!order.customer?.email) return
  await send(
    order.customer.email,
    `Your order ${order.orderNumber} is ready for pickup`,
    layout(
      'Ready for pickup',
      `Order ${order.orderNumber}`,
      `<p style="margin:0 0 16px 0;">Hi ${firstName(order)},</p>
       <p style="margin:0 0 16px 0;">Your order is ready to pick up at East Gate Revival Hub, 605 Wells Rd., Orange Park, FL 32073.</p>
       ${pickupInstructions ? `<p style="margin:0 0 16px 0;">${escapeHtml(pickupInstructions)}</p>` : ''}
       ${itemsTable(order)}`
    )
  )
}
