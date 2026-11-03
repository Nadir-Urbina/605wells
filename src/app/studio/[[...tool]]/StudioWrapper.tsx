'use client'

import dynamic from 'next/dynamic'
import { defineConfig, defineField, defineType } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
// Store types are defined once in sanity/schemaTypes and shared with this studio
import productSchema from '../../../../sanity/schemaTypes/product'
import storeOrderSchema from '../../../../sanity/schemaTypes/storeOrder'
import storeSettingsSchema from '../../../../sanity/schemaTypes/storeSettings'

const NextStudio = dynamic(
  () => import('next-sanity/studio').then((mod) => mod.NextStudio),
  { ssr: false }
)

// Define event schema directly here to avoid type conflicts
const eventSchema = defineType({
  name: 'event',
  title: 'Event',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Event Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'featuredImage',
      title: 'Featured Image',
      type: 'image',
      options: {
        hotspot: true,
      },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative Text',
        },
      ],
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'valueVideo',
      title: 'Value Video',
      type: 'url',
      description: 'Optional video URL (YouTube, Vimeo, or direct video link) to display before event title',
    }),
    defineField({
      name: 'content',
      title: 'Content',
      type: 'array',
      of: [
        {
          type: 'block',
        },
        {
          type: 'image',
          options: {hotspot: true},
        },
      ],
    }),
    defineField({
      name: 'eventSchedule',
      title: 'Event Schedule',
      type: 'array',
      of: [
        {
          type: 'object',
          title: 'Session',
          fields: [
            {
              name: 'startTime',
              title: 'Start Date & Time',
              type: 'datetime',
              options: {
                timeStep: 15,
                calendarTodayLabel: 'Today'
              },
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'endTime',
              title: 'End Date & Time',
              type: 'datetime',
              options: {
                timeStep: 15,
                calendarTodayLabel: 'Today'
              },
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'sessionTitle',
              title: 'Session Title (Optional)',
              type: 'string',
            },
            {
              name: 'notes',
              title: 'Additional Notes (Optional)',
              type: 'text',
              rows: 2,
            },
          ],
        },
      ],
      validation: (Rule) => Rule.min(1).error('Please add at least one session'),
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'object',
      fields: [
        {
          name: 'name',
          title: 'Venue Name',
          type: 'string',
        },
        {
          name: 'address',
          title: 'Address',
          type: 'text',
          rows: 3,
        },
      ],
    }),
    defineField({
      name: 'registrationLink',
      title: 'Registration Link',
      type: 'url',
    }),
    defineField({
      name: 'price',
      title: 'Price',
      type: 'number',
    }),
    defineField({
      name: 'capacity',
      title: 'Event Capacity',
      type: 'number',
    }),
    defineField({
      name: 'category',
      title: 'Event Category',
      type: 'string',
      options: {
        list: [
          {title: 'Worship Service', value: 'worship'},
          {title: 'Teaching & Discipleship', value: 'teaching'},
          {title: 'Prayer & Intercession', value: 'prayer'},
          {title: 'Community Outreach', value: 'outreach'},
          {title: 'Youth Ministry', value: 'youth'},
          {title: 'Special Event', value: 'special'},
          {title: 'Conference', value: 'conference'},
          {title: 'Fellowship', value: 'fellowship'},
        ],
      },
    }),
    defineField({
      name: 'featured',
      title: 'Featured Event',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'published',
      title: 'Published',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'visibility',
      title: 'Visibility',
      type: 'string',
      description: 'Control where this event appears on the website',
      options: {
        list: [
          {title: 'Events Page & Calendar', value: 'both'},
          {title: 'Calendar Only', value: 'calendar-only'},
          {title: 'Events Page Only', value: 'events-page-only'},
          {title: 'Link Only (not listed anywhere)', value: 'link-only'},
        ],
        layout: 'radio',
      },
      initialValue: 'both',
    }),
    defineField({
      name: 'registrationType',
      title: 'Registration Type',
      type: 'string',
      options: {
        list: [
          {title: 'Internal Registration (Stripe)', value: 'internal'},
          {title: 'Internal Registration (Free)', value: 'internal-free'},
          {title: 'Hybrid Event (In-Person + Online)', value: 'hybrid'},
          {title: 'External Registration Link', value: 'external'},
          {title: 'No Registration Required', value: 'none'},
        ],
      },
      initialValue: 'external',
    }),
    defineField({
      name: 'registrationLimit',
      title: 'Registration Limit',
      type: 'number',
      description: 'Maximum number of registrations (leave empty for unlimited). For hybrid events this is the in-person room capacity; online is unlimited.',
    }),
    defineField({
      name: 'registrationClosed',
      title: 'Registration Closed',
      type: 'boolean',
      description: 'Close ALL registration (in-person and online)',
      initialValue: false,
    }),
    defineField({
      name: 'inPersonRegistrationClosed',
      title: 'In-Person Registration Closed',
      type: 'boolean',
      description: 'Stop in-person registration but keep online open. In-person also closes automatically once the Registration Limit is reached.',
      initialValue: false,
      hidden: ({document}) => document?.registrationType !== 'hybrid',
    }),
    defineField({
      name: 'requiresKingdomBuilderDiscount',
      title: 'Apply Kingdom Builder Discount',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'registrationDeadline',
      title: 'Registration Deadline',
      type: 'datetime',
    }),
    defineField({
      name: 'registrationInstructions',
      title: 'Registration Instructions',
      type: 'text',
      rows: 3,
    }),
    // Livestream Settings for Hybrid Events
    defineField({
      name: 'onlinePrice',
      title: 'Online Attendance Price',
      type: 'number',
    }),
    defineField({
      name: 'restreamEmbedCode',
      title: 'Restream Embed Code',
      type: 'text',
      rows: 4,
    }),
    defineField({
      name: 'livestreamEnabled',
      title: 'Enable Livestream',
      type: 'boolean',
      initialValue: false,
    }),
  ],
})

// Define livestream access schema
const livestreamAccessSchema = defineType({
  name: 'livestreamAccess',
  title: 'Livestream Access Token',
  type: 'document',
  fields: [
    defineField({
      name: 'contentType',
      title: 'Content Type',
      type: 'string',
      options: {
        list: [
          {title: 'Live Event', value: 'event'},
          {title: 'Past Event Recording', value: 'pastEvent'},
        ],
      },
      initialValue: 'event',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'event',
      title: 'Event',
      type: 'reference',
      to: [{type: 'event'}],
      hidden: ({document}) => document?.contentType === 'pastEvent',
    }),
    defineField({
      name: 'pastEvent',
      title: 'Past Event',
      type: 'reference',
      to: [{type: 'pastEvent'}],
      hidden: ({document}) => document?.contentType === 'event',
    }),
    defineField({
      name: 'eventRegistration',
      title: 'Event Registration',
      type: 'reference',
      to: [{type: 'eventRegistration'}],
    }),
    defineField({
      name: 'accessType',
      title: 'Access Type',
      type: 'string',
      options: {
        list: [
          {title: 'Purchased', value: 'purchased'},
          {title: 'Complimentary (In-Person Attendee)', value: 'complimentary'},
          {title: 'Admin Generated', value: 'admin'},
        ],
      },
      initialValue: 'purchased',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'accessToken',
      title: 'Access Token',
      type: 'string',
    }),
    defineField({
      name: 'attendeeEmail',
      title: 'Attendee Email',
      type: 'email',
    }),
    defineField({
      name: 'attendeeName',
      title: 'Attendee Name',
      type: 'string',
    }),
    defineField({
      name: 'isActive',
      title: 'Token Active',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'createdAt',
      title: 'Created At',
      type: 'datetime',
    }),
    defineField({
      name: 'lastAccessed',
      title: 'Last Accessed',
      type: 'datetime',
    }),
    defineField({
      name: 'accessCount',
      title: 'Access Count',
      type: 'number',
      initialValue: 0,
    }),
    defineField({
      name: 'accessEmailSentAt',
      title: 'Access Email Sent At',
      type: 'datetime',
      readOnly: true,
      description: 'When the admin Past Events page emailed this person their watch link',
    }),
  ],
})

// Define past event schema
const pastEventSchema = defineType({
  name: 'pastEvent',
  title: 'Past Event',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Event Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'originalEvent',
      title: 'Original Event',
      type: 'reference',
      to: [{type: 'event'}],
      description: 'Link to the original event if it exists in the system',
    }),
    defineField({
      name: 'thumbnail',
      title: 'Thumbnail Image',
      type: 'image',
      options: {
        hotspot: true,
      },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative Text',
        },
      ],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'content',
      title: 'Full Description',
      type: 'array',
      of: [
        {
          type: 'block',
        },
        {
          type: 'image',
          options: {hotspot: true},
        },
      ],
    }),
    defineField({
      name: 'eventDate',
      title: 'Original Event Date',
      type: 'datetime',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'duration',
      title: 'Video Duration',
      type: 'string',
      description: 'e.g., "2h 30m" or "90 minutes"',
      placeholder: '2h 30m',
    }),
    defineField({
      name: 'sessions',
      title: 'Sessions',
      type: 'array',
      description:
        'For events recorded as several videos (e.g. a conference). Add one per recording, in the order viewers should watch them. One purchase unlocks every session. Leave empty to use the single Vimeo Embed Code below.',
      of: [
        {
          type: 'object',
          name: 'session',
          fields: [
            {name: 'title', title: 'Session Title', type: 'string', validation: (Rule) => Rule.required()},
            {name: 'speaker', title: 'Speaker', type: 'string'},
            {name: 'duration', title: 'Duration', type: 'string', placeholder: '1h 45m'},
            {
              name: 'video',
              title: 'Vimeo Link or Embed Code',
              type: 'text',
              rows: 3,
              description:
                'Paste the video link from Vimeo (e.g. https://vimeo.com/123456789/abc123) or the full embed code.',
              validation: (Rule) => Rule.required(),
            },
          ],
          preview: {select: {title: 'title', subtitle: 'speaker'}},
        },
      ],
    }),
    defineField({
      name: 'vimeoEmbedCode',
      title: 'Vimeo Embed Code (single video)',
      type: 'text',
      rows: 4,
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const sessions = context.document?.sessions as unknown[] | undefined
          return value || sessions?.length ? true : 'Add at least one session, or paste a single embed code here'
        }),
      description: 'Full embed code from Vimeo (or other video platform). Not needed when Sessions are filled in.',
    }),
    defineField({
      name: 'price',
      title: 'Price (USD)',
      type: 'number',
      validation: (Rule) => Rule.required().min(0),
      description: 'Price to access this recording (use 0 for free)',
      initialValue: 9.99,
    }),
    defineField({
      name: 'category',
      title: 'Event Category',
      type: 'string',
      options: {
        list: [
          {title: 'Worship Service', value: 'worship'},
          {title: 'Teaching & Discipleship', value: 'teaching'},
          {title: 'Prayer & Intercession', value: 'prayer'},
          {title: 'Community Outreach', value: 'outreach'},
          {title: 'Youth Ministry', value: 'youth'},
          {title: 'Special Event', value: 'special'},
          {title: 'Conference', value: 'conference'},
          {title: 'Fellowship', value: 'fellowship'},
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'speakers',
      title: 'Speakers/Teachers',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Names of speakers or teachers featured in this event',
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Keywords for searchability (e.g., "prophecy", "healing", "worship")',
    }),
    defineField({
      name: 'featured',
      title: 'Featured',
      type: 'boolean',
      description: 'Show this event prominently on the past events page',
      initialValue: false,
    }),
    defineField({
      name: 'isActive',
      title: 'Active for Purchase',
      type: 'boolean',
      description: 'Make this recording available for purchase',
      initialValue: true,
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published Date',
      type: 'datetime',
      description: 'When this recording became available',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'relatedEvents',
      title: 'Related Past Events',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'pastEvent'}]}],
      description: 'Other recordings viewers might be interested in',
    }),
  ],
})

// Define event registration schema
const eventRegistrationSchema = defineType({
  name: 'eventRegistration',
  title: 'Event Registration',
  type: 'document',
  fields: [
    defineField({
      name: 'event',
      title: 'Event',
      type: 'reference',
      to: [{type: 'event'}],
    }),
    defineField({
      name: 'attendee',
      title: 'Attendee Information',
      type: 'object',
      fields: [
        {
          name: 'firstName',
          title: 'First Name',
          type: 'string',
        },
        {
          name: 'lastName',
          title: 'Last Name',
          type: 'string',
        },
        {
          name: 'email',
          title: 'Email',
          type: 'email',
        },
        {
          name: 'phone',
          title: 'Phone',
          type: 'string',
        },
      ],
    }),
    defineField({
      name: 'payment',
      title: 'Payment Information',
      type: 'object',
      fields: [
        {
          name: 'stripePaymentIntentId',
          title: 'Stripe Payment Intent ID',
          type: 'string',
        },
        {
          name: 'amount',
          title: 'Amount Paid',
          type: 'number',
        },
        {
          name: 'originalPrice',
          title: 'Original Price',
          type: 'number',
        },
        {
          name: 'discountApplied',
          title: 'Discount Applied',
          type: 'boolean',
        },
        {
          name: 'discountAmount',
          title: 'Discount Amount',
          type: 'number',
        },
        {
          name: 'promoCode',
          title: 'Promo Code Used',
          type: 'string',
          description: 'Stored uppercase so usage limits can be counted',
        },
        {
          name: 'paymentMethod',
          title: 'Payment Method',
          type: 'string',
        },
        {
          name: 'status',
          title: 'Payment Status',
          type: 'string',
        },
      ],
    }),
    defineField({
      name: 'registrationDate',
      title: 'Registration Date',
      type: 'datetime',
    }),
    defineField({
      name: 'status',
      title: 'Registration Status',
      type: 'string',
    }),
    defineField({
      name: 'emailsSent',
      title: 'Emails Sent',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'type',
              title: 'Email Type',
              type: 'string',
            },
            {
              name: 'sentAt',
              title: 'Sent At',
              type: 'datetime',
            },
            {
              name: 'subject',
              title: 'Email Subject',
              type: 'string',
            },
          ],
        },
      ],
    }),
  ],
})

// Define ministry category schema
const ministryCategorySchema = defineType({
  name: 'ministryCategory',
  title: 'Ministry Category',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Ministry Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
      description: 'Name of the ministry (e.g., "Deliverance", "Inner Healing", "Prophetic Ministry")',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      description: 'Brief description of this ministry type (optional)',
    }),
    defineField({
      name: 'active',
      title: 'Active',
      type: 'boolean',
      description: 'Show this ministry category in the form dropdown',
      initialValue: true,
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Order in which this ministry appears in the dropdown (lower numbers first)',
      initialValue: 0,
    }),
  ],
})

// Define volunteer schema
const volunteerSchema = defineType({
  name: 'volunteer',
  title: 'Volunteer',
  type: 'document',
  fields: [
    defineField({
      name: 'personalInfo',
      title: 'Personal Information',
      type: 'object',
      fields: [
        {
          name: 'fullName',
          title: 'Full Name',
          type: 'string',
          validation: (Rule) => Rule.required(),
        },
        {
          name: 'email',
          title: 'Email',
          type: 'email',
          validation: (Rule) => Rule.required(),
        },
        {
          name: 'phone',
          title: 'Phone Number',
          type: 'string',
          validation: (Rule) => Rule.required(),
        },
      ],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'ministryAvailabilities',
      title: 'Ministry Availabilities',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'ministryArea',
              title: 'Ministry Area',
              type: 'string',
              options: {
                list: [
                  {title: 'Cleaning', value: 'cleaning'},
                  {title: 'Child Care', value: 'child-care'},
                  {title: 'Cooking/Kitchen', value: 'cooking'},
                  {title: 'Prayer/Intercession', value: 'prayer-meetings'},
                  {title: 'Lawn Care', value: 'lawn-care'},
                  {title: 'Building Maintenance', value: 'building-maintenance'},
                  {title: 'Media', value: 'media'},
                  {title: 'Worship Team', value: 'worship-team'},
                  {title: 'Deliverance and Inner Healing', value: 'deliverance-inner-healing'},
                  {title: 'Events Coordination', value: 'events-coordination'},
                  {title: 'Decoration', value: 'decoration'},
                ],
              },
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'daysOfWeek',
              title: 'Days of Week',
              type: 'array',
              of: [{type: 'string'}],
              options: {
                list: [
                  {title: 'Monday', value: 'monday'},
                  {title: 'Tuesday', value: 'tuesday'},
                  {title: 'Wednesday', value: 'wednesday'},
                  {title: 'Thursday', value: 'thursday'},
                  {title: 'Friday', value: 'friday'},
                  {title: 'Saturday', value: 'saturday'},
                  {title: 'Sunday', value: 'sunday'},
                ],
              },
              validation: (Rule) => Rule.required().min(1).error('Please select at least one day'),
            },
            {
              name: 'frequency',
              title: 'Frequency',
              type: 'string',
              options: {
                list: [
                  {title: 'Every Week', value: 'weekly'},
                  {title: 'Every Two Weeks', value: 'bi-weekly'},
                  {title: 'Once a Month', value: 'monthly'},
                  {title: 'Occasionally', value: 'occasionally'},
                ],
              },
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'timePreferences',
              title: 'Time Preferences',
              type: 'array',
              of: [{type: 'string'}],
              options: {
                list: [
                  {title: 'Morning (6am - 12pm)', value: 'morning'},
                  {title: 'Afternoon (12pm - 6pm)', value: 'afternoon'},
                  {title: 'Evening (6pm - 10pm)', value: 'evening'},
                ],
              },
              validation: (Rule) => Rule.required().min(1).error('Please select at least one time preference'),
            },
          ],
          preview: {
            select: {
              ministryArea: 'ministryArea',
              daysOfWeek: 'daysOfWeek',
              frequency: 'frequency',
            },
            prepare(selection) {
              const {ministryArea, daysOfWeek, frequency} = selection
              const days = daysOfWeek ? `${daysOfWeek.length} day(s)` : 'No days'
              return {
                title: ministryArea || 'Ministry Area',
                subtitle: `${days} • ${frequency || 'No frequency'}`,
              }
            },
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1).error('Please configure at least one ministry area'),
    }),
    defineField({
      name: 'submissionDate',
      title: 'Submission Date',
      type: 'datetime',
      validation: (Rule) => Rule.required(),
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          {title: 'New', value: 'new'},
          {title: 'Contacted', value: 'contacted'},
          {title: 'Active', value: 'active'},
          {title: 'Inactive', value: 'inactive'},
          {title: 'On Hold', value: 'on-hold'},
        ],
      },
      initialValue: 'new',
      description: 'Current volunteer status for tracking purposes',
    }),
    defineField({
      name: 'notes',
      title: 'Admin Notes',
      type: 'text',
      rows: 4,
      description: 'Internal notes about this volunteer (contact history, assignments, etc.)',
    }),
    defineField({
      name: 'assignments',
      title: 'Assignments',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'task',
              title: 'Task',
              type: 'string',
            },
            {
              name: 'date',
              title: 'Date',
              type: 'datetime',
            },
            {
              name: 'status',
              title: 'Status',
              type: 'string',
              options: {
                list: [
                  {title: 'Pending', value: 'pending'},
                  {title: 'Accepted', value: 'accepted'},
                  {title: 'Declined', value: 'declined'},
                  {title: 'Completed', value: 'completed'},
                ],
              },
            },
            {
              name: 'notes',
              title: 'Notes',
              type: 'text',
            },
          ],
        },
      ],
      description: 'Future use: Track volunteer assignments and scheduling',
    }),
    defineField({
      name: 'communicationLog',
      title: 'Communication Log',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'type',
              title: 'Communication Type',
              type: 'string',
              options: {
                list: [
                  {title: 'Email', value: 'email'},
                  {title: 'Phone Call', value: 'phone'},
                  {title: 'Text Message', value: 'text'},
                  {title: 'In-Person', value: 'in-person'},
                ],
              },
            },
            {
              name: 'date',
              title: 'Date',
              type: 'datetime',
            },
            {
              name: 'subject',
              title: 'Subject',
              type: 'string',
            },
            {
              name: 'notes',
              title: 'Notes',
              type: 'text',
            },
          ],
        },
      ],
      description: 'Future use: Track all communications with this volunteer',
    }),
  ],
})

// Ministry Type Schema
const ministryTypeSchema = defineType({
  name: 'ministryType',
  title: 'Ministry Type',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'averageDuration',
      title: 'Average Session Duration (minutes)',
      type: 'number',
      validation: (Rule) => Rule.required().min(15).max(240),
    }),
    defineField({
      name: 'costType',
      title: 'Cost Type',
      type: 'string',
      options: {
        list: [
          { title: 'Free Only', value: 'free' },
          { title: 'Paid Only', value: 'paid' },
          { title: 'Both Free & Paid', value: 'both' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'price',
      title: 'Price (USD)',
      type: 'number',
      hidden: ({ document }) => document?.costType === 'free',
      validation: (Rule) =>
        Rule.custom((price, context) => {
          const costType = (context.document as { costType?: string })?.costType;
          if (costType === 'paid' || costType === 'both') {
            if (!price || price <= 0) {
              return 'Price is required for paid sessions';
            }
          }
          return true;
        }).min(0),
    }),
    defineField({
      name: 'active',
      title: 'Active',
      type: 'boolean',
      description: 'Show this ministry type on the Virtual Hub page',
      initialValue: true,
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Lower numbers appear first',
      initialValue: 0,
    }),
    defineField({
      name: 'icon',
      title: 'Icon Image',
      type: 'image',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'intakeFormQuestions',
      title: 'Intake Form Questions',
      type: 'array',
      description: 'Questions to ask users before their session',
      of: [
        {
          type: 'object',
          name: 'question',
          fields: [
            {
              name: 'question',
              title: 'Question',
              type: 'string',
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'type',
              title: 'Question Type',
              type: 'string',
              options: {
                list: [
                  { title: 'Short Text', value: 'text' },
                  { title: 'Long Text (Paragraph)', value: 'textarea' },
                  { title: 'Single Choice', value: 'select' },
                  { title: 'Multiple Choice', value: 'multiselect' },
                ],
              },
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'required',
              title: 'Required',
              type: 'boolean',
              initialValue: true,
            },
            {
              name: 'options',
              title: 'Answer Options',
              type: 'array',
              of: [{ type: 'string' }],
              hidden: ({ parent }) =>
                !['select', 'multiselect'].includes(parent?.type),
              validation: (Rule) =>
                Rule.custom((options, context) => {
                  const questionType = (context.parent as { type?: string })?.type;
                  if (
                    questionType && ['select', 'multiselect'].includes(questionType) &&
                    (!options || (options as string[]).length === 0)
                  ) {
                    return 'Options are required for select/multiselect questions';
                  }
                  return true;
                }),
            },
            {
              name: 'placeholder',
              title: 'Placeholder Text',
              type: 'string',
              description: 'Helpful hint shown in the input field',
            },
          ],
          preview: {
            select: {
              title: 'question',
              subtitle: 'type',
              required: 'required',
            },
            prepare({ title, subtitle, required }) {
              return {
                title: title || 'Untitled Question',
                subtitle: `${subtitle || 'text'}${required ? ' (Required)' : ''}`,
              };
            },
          },
        },
      ],
    }),
    defineField({
      name: 'followUpResources',
      title: 'Follow-up Resources',
      type: 'array',
      description: 'Resources sent to users after their session',
      of: [
        {
          type: 'object',
          name: 'resource',
          fields: [
            {
              name: 'title',
              title: 'Resource Title',
              type: 'string',
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'url',
              title: 'Resource URL',
              type: 'url',
              validation: (Rule) => Rule.required().uri({ scheme: ['http', 'https'] }),
            },
            {
              name: 'description',
              title: 'Description',
              type: 'text',
              rows: 2,
            },
          ],
          preview: {
            select: {
              title: 'title',
              subtitle: 'url',
            },
          },
        },
      ],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'description',
      media: 'icon',
      active: 'active',
    },
    prepare({ title, subtitle, media, active }) {
      return {
        title: `${title}${!active ? ' (Inactive)' : ''}`,
        subtitle: subtitle,
        media,
      };
    },
  },
  orderings: [
    {
      title: 'Display Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
    {
      title: 'Title',
      name: 'titleAsc',
      by: [{ field: 'title', direction: 'asc' }],
    },
  ],
})

// Team Member Schema
const teamMemberSchema = defineType({
  name: 'teamMember',
  title: 'Team Member',
  type: 'document',
  fields: [
    defineField({
      name: 'firstName',
      title: 'First Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'lastName',
      title: 'Last Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      validation: (Rule) => Rule.required().email(),
    }),
    defineField({
      name: 'avatar',
      title: 'Avatar Photo',
      type: 'image',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'bio',
      title: 'Bio',
      type: 'text',
      rows: 4,
      description: 'Brief description about the team member',
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      options: {
        list: [
          { title: 'Staff Member (Paid Sessions)', value: 'staff' },
          { title: 'Volunteer (Free Sessions)', value: 'volunteer' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'ministryTypes',
      title: 'Ministry Types Offered',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'ministryType' }] }],
      validation: (Rule) => Rule.required().min(1),
      description: 'Which ministry types can this team member lead?',
    }),
    defineField({
      name: 'active',
      title: 'Active',
      type: 'boolean',
      description: 'Whether this team member is currently available for sessions',
      initialValue: true,
    }),
    defineField({
      name: 'firebaseUid',
      title: 'Firebase Auth UID',
      type: 'string',
      readOnly: true,
      description: 'Auto-populated when team member account is created by admin',
    }),
  ],
  preview: {
    select: {
      firstName: 'firstName',
      lastName: 'lastName',
      media: 'avatar',
      role: 'role',
      active: 'active',
    },
    prepare({ firstName, lastName, media, role, active }) {
      const roleLabel = role === 'staff' ? 'Staff' : 'Volunteer';
      return {
        title: `${firstName} ${lastName}${!active ? ' (Inactive)' : ''}`,
        subtitle: roleLabel,
        media,
      };
    },
  },
  orderings: [
    {
      title: 'Name (A-Z)',
      name: 'nameAsc',
      by: [
        { field: 'firstName', direction: 'asc' },
        { field: 'lastName', direction: 'asc' },
      ],
    },
    {
      title: 'Role',
      name: 'roleAsc',
      by: [{ field: 'role', direction: 'asc' }],
    },
  ],
})

// Ministry Session Request Schema
const ministrySessionRequestSchema = defineType({
  name: 'ministrySessionRequest',
  title: 'Ministry Session Request',
  type: 'document',
  fields: [
    defineField({
      name: 'personalInfo',
      title: 'Personal Information',
      type: 'object',
      fields: [
        {
          name: 'fullName',
          title: 'Full Name',
          type: 'string',
          validation: (Rule) => Rule.required(),
        },
        {
          name: 'email',
          title: 'Email',
          type: 'string',
          validation: (Rule) => Rule.required().email(),
        },
        {
          name: 'phone',
          title: 'Phone',
          type: 'string',
          validation: (Rule) => Rule.required(),
        },
      ],
    }),
    defineField({
      name: 'ministryRequested',
      title: 'Ministry Requested',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'salvationExperience',
      title: 'Salvation Experience',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'localChurch',
      title: 'Local Church',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'baptizedInHolySpirit',
      title: 'Baptized in Holy Spirit',
      type: 'string',
      options: {
        list: [
          {title: 'Yes', value: 'Yes'},
          {title: 'No', value: 'No'},
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'reasonForMinistry',
      title: 'Reason for Ministry',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'availability',
      title: 'Availability',
      type: 'object',
      fields: [
        {
          name: 'availableDays',
          title: 'Available Days',
          type: 'array',
          of: [{type: 'string'}],
          validation: (Rule) => Rule.required().min(1),
        },
        {
          name: 'availableTimes',
          title: 'Available Times',
          type: 'array',
          of: [{type: 'string'}],
          validation: (Rule) => Rule.required().min(1),
        },
      ],
    }),
    defineField({
      name: 'submissionDate',
      title: 'Submission Date',
      type: 'datetime',
      validation: (Rule) => Rule.required(),
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          {title: 'Pending Scheduling', value: 'pending'},
          {title: 'Scheduled', value: 'scheduled'},
          {title: 'Completed', value: 'completed'},
          {title: 'Cancelled', value: 'cancelled'},
        ],
      },
      initialValue: 'pending',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'scheduledDate',
      title: 'Scheduled Session Date',
      type: 'datetime',
      description: 'When the ministry session is scheduled for',
    }),
    defineField({
      name: 'notes',
      title: 'Admin Notes',
      type: 'text',
      rows: 4,
      description: 'Internal notes about this session request',
    }),
  ],
  preview: {
    select: {
      fullName: 'personalInfo.fullName',
      ministry: 'ministryRequested',
      status: 'status',
      submissionDate: 'submissionDate',
    },
    prepare(selection) {
      const {fullName, ministry, status, submissionDate} = selection
      const date = submissionDate ? new Date(submissionDate).toLocaleDateString() : 'No date'
      return {
        title: fullName || 'No name',
        subtitle: `${ministry || 'No ministry'} • ${status || 'pending'} • ${date}`,
      }
    },
  },
})

// Define promo code schema — managed by staff, read by the registration APIs
const promoCodeSchema = defineType({
  name: 'promoCode',
  title: 'Promo Code',
  type: 'document',
  fields: [
    defineField({
      name: 'code',
      title: 'Code',
      type: 'string',
      description:
        'What the attendee types at checkout. Not case-sensitive for them, but keep it short and memorable (e.g. KINGDOM50).',
      validation: (Rule) => Rule.required().min(3).max(40),
    }),
    defineField({
      name: 'description',
      title: 'Internal Description',
      type: 'string',
      description: 'For your own reference — shown to staff, not to attendees.',
    }),
    defineField({
      name: 'discountPercent',
      title: 'Discount Percent',
      type: 'number',
      description: 'Percent off the ticket price. 50 means half price.',
      validation: (Rule) => Rule.required().min(1).max(100),
    }),
    defineField({
      name: 'active',
      title: 'Active',
      type: 'boolean',
      description: 'Turn this off to disable the code immediately, without deleting its history.',
      initialValue: true,
    }),
    defineField({
      name: 'validFrom',
      title: 'Valid From',
      type: 'datetime',
      description: 'Optional. Before this date the code will not work. Leave empty to start right away.',
    }),
    defineField({
      name: 'validUntil',
      title: 'Valid Until',
      type: 'datetime',
      description: 'Optional. After this date the code stops working. Leave empty for no expiry.',
    }),
    defineField({
      name: 'usageLimit',
      title: 'Usage Limit',
      type: 'number',
      description:
        'Optional. Maximum number of registrations that can use this code. Leave empty for unlimited.',
      validation: (Rule) => Rule.min(1).integer(),
    }),
    defineField({
      name: 'applicableEvents',
      title: 'Limit To Specific Events',
      type: 'array',
      description: 'Leave empty to allow this code on every event. Add events to restrict it to those only.',
      of: [{ type: 'reference', to: [{ type: 'event' }] }],
    }),
  ],
  preview: {
    select: { code: 'code', percent: 'discountPercent', active: 'active', description: 'description' },
    prepare({ code, percent, active, description }) {
      return {
        title: `${code}${active === false ? ' (inactive)' : ''}`,
        subtitle: `${percent}% off${description ? ` — ${description}` : ''}`,
      }
    },
  },
})

const config = defineConfig({
  name: 'default',
  title: 'East Gate Revival Hub',
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'ypbczt01',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  basePath: '/studio',

  plugins: [structureTool(), visionTool()],

  schema: {
    types: [eventSchema, pastEventSchema, livestreamAccessSchema, eventRegistrationSchema, promoCodeSchema, ministryCategorySchema, volunteerSchema, ministrySessionRequestSchema, ministryTypeSchema, teamMemberSchema, productSchema, storeOrderSchema, storeSettingsSchema],
  },
})

export default function StudioWrapper() {
  return <NextStudio config={config} />
}