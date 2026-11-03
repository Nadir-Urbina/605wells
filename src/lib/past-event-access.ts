// Gives paid registrants of an event free access to its past event recording
// and emails them their personal watch link. Used by the admin Past Events
// page. Both steps are safe to repeat: people who already have access are not
// given a second token, and each access record remembers when its email went
// out, so a re-run only emails the ones that haven't received it.

import crypto from 'crypto'
import { Resend } from 'resend'
import { writeClient } from './sanity'

const resend = new Resend(process.env.RESEND_API_KEY)
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.eastgatejax.com'
// A real inbox, since the email tells people to reply for help
const FROM = 'East Gate Revival Hub <events@eastgatejax.com>'

// Registrations whose card payment went through. $0 / complimentary
// registrations are deliberately left out.
const PAID_REGISTRATION_FILTER = `status != "cancelled" && payment.status == "completed" && payment.amount > 0`

interface PastEventForAccess {
  _id: string
  title: string
  slug: { current: string }
  originalEvent?: { _id: string; title: string }
  sessions?: Array<{ title: string; speaker?: string }>
}

interface AccessRecord {
  _id: string
  attendeeEmail: string
  attendeeName: string
  accessToken: string
  accessType: string
  accessEmailSentAt?: string
}

export interface AccessRecipient {
  email: string
  name: string
  registrationId: string
  hasAccess: boolean
  emailedAt?: string
}

async function fetchPastEvent(pastEventId: string): Promise<PastEventForAccess | null> {
  return writeClient.fetch(
    `*[_type == "pastEvent" && _id == $pastEventId][0] {
      _id,
      title,
      slug,
      "originalEvent": originalEvent->{ _id, title },
      sessions[]{ title, speaker }
    }`,
    { pastEventId }
  )
}

async function fetchAccessRecords(pastEventId: string): Promise<AccessRecord[]> {
  return writeClient.fetch(
    `*[_type == "livestreamAccess" && contentType == "pastEvent" && pastEvent._ref == $pastEventId] {
      _id, attendeeEmail, attendeeName, accessToken, accessType, accessEmailSentAt
    }`,
    { pastEventId }
  )
}

/** Paid registrants of the original event, one per email address. */
async function fetchPaidRegistrants(eventId: string) {
  const registrations: Array<{
    _id: string
    attendee: { firstName: string; lastName: string; email: string }
  }> = await writeClient.fetch(
    `*[_type == "eventRegistration" && event._ref == $eventId && ${PAID_REGISTRATION_FILTER}]
      | order(registrationDate asc) { _id, attendee }`,
    { eventId }
  )

  const byEmail = new Map<string, { email: string; name: string; registrationId: string }>()
  for (const registration of registrations) {
    const email = registration.attendee?.email?.trim()
    if (!email || byEmail.has(email.toLowerCase())) continue
    byEmail.set(email.toLowerCase(), {
      email,
      name: `${registration.attendee.firstName} ${registration.attendee.lastName}`.trim(),
      registrationId: registration._id,
    })
  }
  return [...byEmail.values()]
}

export async function getAccessOverview(pastEventId: string) {
  const pastEvent = await fetchPastEvent(pastEventId)
  if (!pastEvent) return null

  const [registrants, records] = await Promise.all([
    pastEvent.originalEvent ? fetchPaidRegistrants(pastEvent.originalEvent._id) : [],
    fetchAccessRecords(pastEventId),
  ])
  const recordsByEmail = new Map(records.map((record) => [record.attendeeEmail.toLowerCase(), record]))

  const recipients: AccessRecipient[] = registrants.map((registrant) => {
    const record = recordsByEmail.get(registrant.email.toLowerCase())
    return { ...registrant, hasAccess: Boolean(record), emailedAt: record?.accessEmailSentAt }
  })

  return {
    pastEvent: {
      _id: pastEvent._id,
      title: pastEvent.title,
      slug: pastEvent.slug.current,
      sessionCount: pastEvent.sessions?.length ?? 0,
    },
    originalEvent: pastEvent.originalEvent ?? null,
    recipients,
    purchasedCount: records.filter((record) => record.accessType === 'purchased').length,
  }
}

function newAccessRecord(pastEventId: string, email: string, name: string, accessType: string, registrationId?: string) {
  return {
    _type: 'livestreamAccess',
    contentType: 'pastEvent',
    pastEvent: { _type: 'reference', _ref: pastEventId },
    ...(registrationId && { eventRegistration: { _type: 'reference', _ref: registrationId } }),
    accessType,
    accessToken: crypto.randomBytes(32).toString('hex'),
    attendeeEmail: email,
    attendeeName: name,
    isActive: true,
    createdAt: new Date().toISOString(),
    accessCount: 0,
  }
}

/** Creates access for every paid registrant who doesn't have it yet. */
async function grantMissingAccess(pastEventId: string) {
  const overview = await getAccessOverview(pastEventId)
  if (!overview) throw new Error('Past event not found')
  if (!overview.originalEvent) throw new Error('Link this past event to its original event in Sanity first')

  const missing = overview.recipients.filter((recipient) => !recipient.hasAccess)
  if (missing.length > 0) {
    const transaction = writeClient.transaction()
    for (const recipient of missing) {
      transaction.create(newAccessRecord(pastEventId, recipient.email, recipient.name, 'complimentary', recipient.registrationId))
    }
    await transaction.commit()
  }
  return missing.length
}

export interface AccessEmailContent {
  subject: string
  // Optional extra section (announcements, store promos) written in the admin
  // editor. {{firstName}} is replaced per recipient.
  extraHtml?: string
}

/**
 * Grants access to paid registrants who don't have it, then emails every
 * granted (complimentary) record that hasn't been emailed yet.
 */
export async function grantAndEmailAccess(pastEventId: string, content: AccessEmailContent) {
  const accessCreated = await grantMissingAccess(pastEventId)
  const pastEvent = (await fetchPastEvent(pastEventId))!
  const unsent = (await fetchAccessRecords(pastEventId)).filter(
    (record) => record.accessType === 'complimentary' && !record.accessEmailSentAt
  )

  let sent = 0
  const failed: string[] = []

  // Resend batch supports up to 100 emails per call
  for (let i = 0; i < unsent.length; i += 100) {
    const batch = unsent.slice(i, i + 100)
    const { error } = await resend.batch.send(
      batch.map((record) => ({
        from: FROM,
        to: record.attendeeEmail,
        subject: content.subject,
        html: buildAccessEmail(pastEvent, record, content.extraHtml),
      }))
    )

    if (error) {
      console.error(`Access email batch failed (offset ${i}):`, error)
      failed.push(...batch.map((record) => record.attendeeEmail))
      continue
    }

    const sentAt = new Date().toISOString()
    const transaction = writeClient.transaction()
    for (const record of batch) transaction.patch(record._id, (patch) => patch.set({ accessEmailSentAt: sentAt }))
    await transaction.commit()
    sent += batch.length
  }

  return { accessCreated, sent, failed }
}

/**
 * Sends the email to one address so staff can check it before the real send.
 * The address gets working "admin" access (not counted as an attendee).
 */
export async function sendTestAccessEmail(pastEventId: string, toEmail: string, content: AccessEmailContent) {
  const pastEvent = await fetchPastEvent(pastEventId)
  if (!pastEvent) throw new Error('Past event not found')

  const existing = (await fetchAccessRecords(pastEventId)).find(
    (record) => record.attendeeEmail.toLowerCase() === toEmail.toLowerCase()
  )
  const record = existing ?? (await writeClient.create(newAccessRecord(pastEventId, toEmail, 'East Gate Team', 'admin')) as unknown as AccessRecord)

  const { error } = await resend.emails.send({
    from: FROM,
    to: toEmail,
    subject: `[TEST] ${content.subject}`,
    html: buildAccessEmail(pastEvent, record, content.extraHtml),
  })
  if (error) throw new Error(error.message)
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildAccessEmail(pastEvent: PastEventForAccess, record: AccessRecord, extraHtml?: string) {
  const firstName = escapeHtml(record.attendeeName.split(' ')[0] || 'there')
  const title = escapeHtml(pastEvent.title)
  const watchUrl = `${BASE_URL}/past-events/${pastEvent.slug.current}/watch?token=${record.accessToken}`
  const sessions = pastEvent.sessions ?? []

  const sessionList =
    sessions.length > 1
      ? `
          <tr>
            <td style="padding:24px 32px 0 32px;">
              <h2 style="margin:0 0 12px 0;font-size:18px;color:#1F3864;">What's included</h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:15px;line-height:22px;border-collapse:collapse;">
                ${sessions
                  .map(
                    (session, index) => `
                <tr${index % 2 ? ' style="background-color:#f8f8f8;"' : ''}>
                  <td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;width:28px;color:#1F3864;font-weight:bold;">${index + 1}</td>
                  <td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">${escapeHtml(session.title)}${session.speaker ? `<br><span style="font-size:13px;color:#666666;">${escapeHtml(session.speaker)}</span>` : ''}</td>
                </tr>`
                  )
                  .join('')}
              </table>
            </td>
          </tr>`
      : ''

  const extraSection = extraHtml?.trim()
    ? `
          <tr>
            <td style="padding:28px 32px 0 32px;">
              <div style="height:1px;background-color:#e3e3e3;margin-bottom:24px;"></div>
              <div style="font-size:16px;line-height:24px;color:#222222;">${extraHtml.replace(/\{\{firstName\}\}/gi, firstName)}</div>
            </td>
          </tr>`
    : ''

  return `
<div style="margin:0;padding:0;background-color:#f4f4f4;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f4;">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:8px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#222222;">

          <tr>
            <td style="background-color:#1F3864;padding:28px 32px;text-align:center;">
              <p style="margin:0;font-size:13px;letter-spacing:2px;color:#c9d3e8;text-transform:uppercase;">East Gate Revival Hub</p>
              <h1 style="margin:8px 0 0 0;font-size:26px;line-height:32px;color:#ffffff;">${title}</h1>
              <p style="margin:8px 0 0 0;font-size:15px;color:#ffffff;">The recordings are ready</p>
            </td>
          </tr>

          <tr>
            <td style="padding:32px 32px 8px 32px;font-size:16px;line-height:24px;">
              <p style="margin:0 0 16px 0;">Hi ${firstName},</p>
              <p style="margin:0 0 16px 0;">Thank you for being part of ${title}. As a registered attendee, you have free access to ${sessions.length > 1 ? `all ${sessions.length} session recordings` : 'the recording'}, to watch again or catch anything you missed.</p>
              <p style="margin:0 0 24px 0;">The button below is your personal link. There is nothing to buy and no account to create.</p>
            </td>
          </tr>

          <tr>
            <td style="padding:0 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#eef2f9;border-radius:6px;">
                <tr>
                  <td style="padding:24px;text-align:center;">
                    <a href="${watchUrl}" style="display:inline-block;background-color:#1F3864;color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;padding:14px 32px;border-radius:6px;">Watch the Recordings</a>
                    <p style="margin:16px 0 0 0;font-size:12px;color:#777777;">If the button does not work, copy this link into your browser:<br><a href="${watchUrl}" style="color:#1F3864;word-break:break-all;">${watchUrl}</a></p>
                  </td>
                </tr>
              </table>
              <p style="margin:12px 0 0 0;font-size:13px;color:#555555;">This link is just for you, so please don't share it. Bookmark it to come back anytime.</p>
            </td>
          </tr>
          ${sessionList}
          ${extraSection}

          <tr>
            <td style="padding:28px 32px 32px 32px;font-size:16px;line-height:24px;">
              <p style="margin:0 0 16px 0;">If you have any trouble, just reply to this email and our team will help you.</p>
              <p style="margin:0;">Blessings,<br><strong>The East Gate Revival Hub Team</strong></p>
            </td>
          </tr>

          <tr>
            <td style="background-color:#f4f4f4;padding:16px 32px;text-align:center;font-size:12px;line-height:18px;color:#888888;">
              East Gate Revival Hub &middot; 605 Wells Rd., Orange Park, FL 32073<br>
              You are receiving this email because you registered for ${title}.
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</div>
`
}
