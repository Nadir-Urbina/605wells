import {defineField, defineType} from 'sanity'

// Created by the website at checkout and updated from the fulfillment portal.
// Staff normally manage orders at /fulfillment rather than here.
export default defineType({
  name: 'storeOrder',
  title: 'Store Order',
  type: 'document',
  fields: [
    defineField({name: 'orderNumber', title: 'Order Number', type: 'string', readOnly: true}),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          {title: 'Awaiting payment', value: 'awaiting-payment'},
          {title: 'Pending (paid, to be fulfilled)', value: 'pending'},
          {title: 'Fulfilled', value: 'fulfilled'},
          {title: 'Cancelled', value: 'cancelled'},
        ],
      },
      initialValue: 'awaiting-payment',
    }),
    defineField({
      name: 'deliveryMethod',
      title: 'Delivery',
      type: 'string',
      options: {list: [{title: 'Ship', value: 'ship'}, {title: 'Pickup', value: 'pickup'}]},
      readOnly: true,
    }),
    defineField({
      name: 'customer',
      title: 'Customer',
      type: 'object',
      readOnly: true,
      fields: [
        {name: 'name', type: 'string', title: 'Name'},
        {name: 'email', type: 'string', title: 'Email'},
        {name: 'phone', type: 'string', title: 'Phone'},
      ],
    }),
    defineField({
      name: 'shippingAddress',
      title: 'Shipping Address',
      type: 'object',
      readOnly: true,
      fields: [
        {name: 'name', type: 'string', title: 'Name'},
        {name: 'line1', type: 'string', title: 'Address Line 1'},
        {name: 'line2', type: 'string', title: 'Address Line 2'},
        {name: 'city', type: 'string', title: 'City'},
        {name: 'state', type: 'string', title: 'State'},
        {name: 'postalCode', type: 'string', title: 'ZIP'},
        {name: 'country', type: 'string', title: 'Country'},
      ],
    }),
    defineField({
      name: 'items',
      title: 'Items',
      type: 'array',
      readOnly: true,
      of: [
        {
          type: 'object',
          name: 'orderItem',
          fields: [
            {name: 'product', type: 'reference', to: [{type: 'product'}], title: 'Product'},
            {name: 'productTitle', type: 'string', title: 'Product Name'},
            {name: 'variantKey', type: 'string', title: 'Variant Key'},
            {name: 'variantLabel', type: 'string', title: 'Size / Option'},
            {name: 'quantity', type: 'number', title: 'Quantity'},
            {name: 'unitPrice', type: 'number', title: 'Unit Price'},
          ],
          preview: {
            select: {title: 'productTitle', variant: 'variantLabel', quantity: 'quantity'},
            prepare: ({title, variant, quantity}) => ({title: `${quantity} × ${title}`, subtitle: variant}),
          },
        },
      ],
    }),
    defineField({name: 'subtotal', title: 'Subtotal', type: 'number', readOnly: true}),
    defineField({name: 'shippingCost', title: 'Shipping', type: 'number', readOnly: true}),
    defineField({name: 'total', title: 'Total Paid', type: 'number', readOnly: true}),
    defineField({name: 'carrier', title: 'Carrier', type: 'string'}),
    defineField({name: 'trackingNumber', title: 'Tracking Number', type: 'string'}),
    defineField({name: 'notes', title: 'Internal Notes', type: 'text', rows: 3}),
    defineField({name: 'createdAt', title: 'Created At', type: 'datetime', readOnly: true}),
    defineField({name: 'paidAt', title: 'Paid At', type: 'datetime', readOnly: true}),
    defineField({name: 'fulfilledAt', title: 'Fulfilled At', type: 'datetime', readOnly: true}),
    defineField({
      name: 'customerNotifiedAt',
      title: 'Customer Notified At',
      type: 'datetime',
      readOnly: true,
      description: 'When the shipped / ready-for-pickup email was last sent',
    }),
    defineField({name: 'stripeCheckoutSessionId', title: 'Stripe Checkout Session', type: 'string', readOnly: true}),
    defineField({name: 'stripePaymentIntentId', title: 'Stripe Payment', type: 'string', readOnly: true}),
  ],
  preview: {
    select: {orderNumber: 'orderNumber', name: 'customer.name', status: 'status', total: 'total'},
    prepare: ({orderNumber, name, status, total}) => ({
      title: `${orderNumber}${name ? ` — ${name}` : ''}`,
      subtitle: `${status}${total !== undefined ? ` • $${total.toFixed(2)}` : ''}`,
    }),
  },
  orderings: [{title: 'Newest', name: 'createdDesc', by: [{field: 'createdAt', direction: 'desc'}]}],
})
