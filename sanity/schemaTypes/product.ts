import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'product',
  title: 'Store Product',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'The web address of the product page. Click Generate.',
      options: {source: 'title', maxLength: 96},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'isActive',
      title: 'Show in Store',
      type: 'boolean',
      description: 'Turn off to hide the product without deleting it.',
      initialValue: true,
    }),
    defineField({
      name: 'images',
      title: 'Photos',
      type: 'array',
      description: 'The first photo is the one shown in the store list.',
      of: [{type: 'image', options: {hotspot: true}, fields: [{name: 'alt', type: 'string', title: 'Alternative Text'}]}],
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
    }),
    defineField({
      name: 'price',
      title: 'Price (USD)',
      type: 'number',
      validation: (Rule) => Rule.required().min(0.5),
    }),
    defineField({
      name: 'compareAtPrice',
      title: 'Original Price (USD)',
      type: 'number',
      description:
        'Optional. When the product is discounted, put the old price here and it is shown crossed out next to the price.',
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const price = context.document?.price as number | undefined
          return value === undefined || price === undefined || value > price
            ? true
            : 'Must be higher than the price'
        }),
    }),
    defineField({
      name: 'variants',
      title: 'Sizes / Options and Stock',
      type: 'array',
      description:
        'One row per size or option, with how many are in stock. For a one-size item, add a single row like "One size". Stock goes down automatically when someone buys; at 0 the option shows as sold out.',
      of: [
        {
          type: 'object',
          name: 'variant',
          fields: [
            {name: 'label', title: 'Size / Option', type: 'string', validation: (Rule) => Rule.required()},
            {
              name: 'stock',
              title: 'In Stock',
              type: 'number',
              initialValue: 0,
              validation: (Rule) => Rule.required().integer(),
            },
          ],
          preview: {
            select: {label: 'label', stock: 'stock'},
            prepare: ({label, stock}) => ({title: label, subtitle: stock > 0 ? `${stock} in stock` : 'Sold out'}),
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: 'displayOrder',
      title: 'Display Order',
      type: 'number',
      description: 'Optional. Lower numbers show first in the store.',
    }),
  ],
  preview: {
    select: {title: 'title', price: 'price', media: 'images.0', isActive: 'isActive'},
    prepare: ({title, price, media, isActive}) => ({
      title,
      subtitle: `$${price ?? '?'}${isActive === false ? ' • Hidden' : ''}`,
      media,
    }),
  },
})
