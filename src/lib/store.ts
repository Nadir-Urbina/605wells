// Shared by the store pages, checkout, the Stripe webhook and the fulfillment
// portal. Safe to import from client components (no secrets here).

export interface ProductVariant {
  _key: string
  label: string
  stock: number
}

export interface StoreProduct {
  _id: string
  title: string
  slug: { current: string }
  images: Array<{ _key: string; asset: { _ref: string }; alt?: string }>
  description?: string
  price: number
  compareAtPrice?: number
  variants: ProductVariant[]
}

export interface StoreSettings {
  shippingRate: number
  freeShippingOver?: number
  offerLocalPickup?: boolean
  pickupInstructions?: string
  orderNotificationEmails?: string[]
}

export type DeliveryMethod = 'ship' | 'pickup'
export type OrderStatus = 'awaiting-payment' | 'pending' | 'fulfilled' | 'cancelled'

export interface OrderItem {
  _key: string
  product?: { _ref: string }
  productTitle: string
  variantKey: string
  variantLabel: string
  quantity: number
  unitPrice: number
}

export interface StoreOrder {
  _id: string
  orderNumber: string
  status: OrderStatus
  deliveryMethod: DeliveryMethod
  customer?: { name?: string; email?: string; phone?: string }
  shippingAddress?: {
    name?: string
    line1?: string
    line2?: string
    city?: string
    state?: string
    postalCode?: string
    country?: string
  }
  items: OrderItem[]
  subtotal: number
  shippingCost: number
  total?: number
  carrier?: string
  trackingNumber?: string
  notes?: string
  createdAt: string
  paidAt?: string
  fulfilledAt?: string
  customerNotifiedAt?: string
}

// Most a customer can buy of one size in a single order
export const MAX_QUANTITY_PER_ITEM = 10

const PRODUCT_FIELDS = `
  _id,
  title,
  slug,
  images,
  description,
  price,
  compareAtPrice,
  variants[]{ _key, label, "stock": coalesce(stock, 0) }
`

export const storeQueries = {
  allProducts: `*[_type == "product" && isActive != false] | order(coalesce(displayOrder, 9999) asc, _createdAt desc) { ${PRODUCT_FIELDS} }`,
  productBySlug: `*[_type == "product" && isActive != false && slug.current == $slug][0] { ${PRODUCT_FIELDS} }`,
  productsByIds: `*[_type == "product" && isActive != false && _id in $ids] { ${PRODUCT_FIELDS} }`,
  settings: `*[_type == "storeSettings" && !(_id in path("drafts.**"))][0] {
    shippingRate, freeShippingOver, offerLocalPickup, pickupInstructions, orderNotificationEmails
  }`,
}

export function isSoldOut(product: Pick<StoreProduct, 'variants'>) {
  return product.variants.every((variant) => variant.stock <= 0)
}

export function shippingCostFor(subtotal: number, method: DeliveryMethod, settings: StoreSettings | null) {
  if (method === 'pickup' || !settings) return 0
  if (settings.freeShippingOver !== undefined && settings.freeShippingOver !== null && subtotal >= settings.freeShippingOver) {
    return 0
  }
  return settings.shippingRate
}

export function formatPrice(amount: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

export const CARRIERS = ['USPS', 'UPS', 'FedEx', 'Other'] as const

export function trackingUrl(carrier: string | undefined, trackingNumber: string) {
  const number = encodeURIComponent(trackingNumber.trim())
  switch (carrier) {
    case 'USPS':
      return `https://tools.usps.com/go/TrackConfirmAction?tLabels=${number}`
    case 'UPS':
      return `https://www.ups.com/track?tracknum=${number}`
    case 'FedEx':
      return `https://www.fedex.com/fedextrack/?trknbr=${number}`
    default:
      return null
  }
}
