import {defineField, defineType} from 'sanity'

// Only one of these should exist; the site reads the first one it finds.
export default defineType({
  name: 'storeSettings',
  title: 'Store Settings',
  type: 'document',
  fields: [
    defineField({
      name: 'shippingRate',
      title: 'Shipping Cost per Order (USD)',
      type: 'number',
      description: 'Flat shipping charged once per order, however many items are in it.',
      validation: (Rule) => Rule.required().min(0),
    }),
    defineField({
      name: 'freeShippingOver',
      title: 'Free Shipping Over (USD)',
      type: 'number',
      description: 'Optional. Orders with items totaling this much or more ship free. Leave empty to always charge shipping.',
      validation: (Rule) => Rule.min(0),
    }),
    defineField({
      name: 'offerLocalPickup',
      title: 'Offer Free Pickup at East Gate',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'pickupInstructions',
      title: 'Pickup Instructions',
      type: 'text',
      rows: 3,
      description: 'Shown at checkout and in the email sent when an order is ready for pickup.',
      hidden: ({document}) => document?.offerLocalPickup === false,
    }),
    defineField({
      name: 'orderNotificationEmails',
      title: 'Send New Orders To',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Email addresses that get a message whenever a new order is paid (e.g. whoever ships the orders).',
      validation: (Rule) => Rule.min(1),
    }),
  ],
  preview: {prepare: () => ({title: 'Store Settings'})},
})
