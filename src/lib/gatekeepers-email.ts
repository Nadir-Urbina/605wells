// Gatekeepers Florida 2026 streams on Vimeo rather than the site's own
// livestream page, so online attendees get this email (Vimeo link + password)
// in place of the generic online confirmation. Sent from the Stripe webhook and
// the free online route for new purchases.

import { Resend } from 'resend'
import { writeClient } from './sanity'

const resend = new Resend(process.env.RESEND_API_KEY)

export const GATEKEEPERS_EVENT_SLUG = 'gatekeepers-florida'
export const GATEKEEPERS_SUBJECT = 'Your Gatekeepers Florida 2026 livestream access'

// Kept out of the (public) repo. Set both in Vercel; until they are set, the
// routes fall back to the generic online confirmation.
const VIMEO_URL = process.env.GATEKEEPERS_VIMEO_URL || ''
const LIVESTREAM_PASSWORD = process.env.GATEKEEPERS_VIMEO_PASSWORD || ''

export function isGatekeepersOnlineEvent(slug: string | undefined) {
  return slug === GATEKEEPERS_EVENT_SLUG && Boolean(VIMEO_URL && LIVESTREAM_PASSWORD)
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export const GATEKEEPERS_ONLINE_ACCESS_EMAIL = (firstName: string) => `
<div style="margin:0;padding:0;background-color:#f4f4f4;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f4;">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:8px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#222222;">

          <!-- Header -->
          <tr>
            <td style="background-color:#1F3864;padding:28px 32px;text-align:center;">
              <p style="margin:0;font-size:13px;letter-spacing:2px;color:#c9d3e8;text-transform:uppercase;">East Gate Revival Hub</p>
              <h1 style="margin:8px 0 0 0;font-size:28px;line-height:34px;color:#ffffff;">Gatekeepers Florida 2026</h1>
              <p style="margin:8px 0 0 0;font-size:15px;color:#ffffff;">Your online access is ready</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px 32px 8px 32px;font-size:16px;line-height:24px;">
              <p style="margin:0 0 16px 0;">Hi ${firstName ? escapeHtml(firstName) : 'there'},</p>
              <p style="margin:0 0 16px 0;">Thank you for registering to join Gatekeepers Florida 2026 online. We are so glad you will be with us as kingdom family gathers in the presence of the Lord.</p>
              <p style="margin:0 0 24px 0;">Every session will stream at the same link below. Keep this email handy, since you will use the same link and password for all six sessions.</p>
            </td>
          </tr>

          <!-- Access box -->
          <tr>
            <td style="padding:0 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#eef2f9;border-radius:6px;">
                <tr>
                  <td style="padding:24px;text-align:center;">
                    <p style="margin:0 0 16px 0;font-size:14px;color:#555555;">Livestream password</p>
                    <p style="margin:0 0 20px 0;font-size:22px;font-weight:bold;letter-spacing:1px;color:#1F3864;">${escapeHtml(LIVESTREAM_PASSWORD)}</p>
                    <a href="${VIMEO_URL}" style="display:inline-block;background-color:#1F3864;color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;padding:14px 32px;border-radius:6px;">Watch the Livestream</a>
                    <p style="margin:16px 0 0 0;font-size:12px;color:#777777;">If the button does not work, copy this link into your browser:<br><a href="${VIMEO_URL}" style="color:#1F3864;">${VIMEO_URL}</a></p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Schedule -->
          <tr>
            <td style="padding:28px 32px 8px 32px;">
              <h2 style="margin:0 0 4px 0;font-size:20px;color:#1F3864;">Session schedule</h2>
              <p style="margin:0 0 16px 0;font-size:14px;color:#c0392b;font-weight:bold;">All times are Eastern Time (ET, Florida time).</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:15px;line-height:22px;border-collapse:collapse;">
                <tr style="background-color:#1F3864;color:#ffffff;">
                  <td style="padding:8px 12px;font-weight:bold;">Session</td>
                  <td style="padding:8px 12px;font-weight:bold;">Day</td>
                  <td style="padding:8px 12px;font-weight:bold;">Time (ET)</td>
                </tr>
                <tr><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">Session 1</td><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">Friday, Oct 23</td><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">10:00 AM to 12:00 PM</td></tr>
                <tr style="background-color:#f8f8f8;"><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">Session 2</td><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">Friday, Oct 23</td><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">2:00 PM to 4:00 PM</td></tr>
                <tr><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">Session 3</td><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">Friday, Oct 23</td><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">7:00 PM to 9:30 PM</td></tr>
                <tr style="background-color:#f8f8f8;"><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">Session 4</td><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">Saturday, Oct 24</td><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">10:00 AM to 12:00 PM</td></tr>
                <tr><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">Session 5</td><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">Saturday, Oct 24</td><td style="padding:8px 12px;border-bottom:1px solid #e3e3e3;">2:00 PM to 4:00 PM</td></tr>
                <tr style="background-color:#f8f8f8;"><td style="padding:8px 12px;">Session 6</td><td style="padding:8px 12px;">Saturday, Oct 24</td><td style="padding:8px 12px;">7:00 PM to 9:30 PM</td></tr>
              </table>
              <p style="margin:12px 0 0 0;font-size:13px;color:#555555;">Joining from outside the US? <a href="https://www.timeanddate.com/worldclock/converter.html" style="color:#1F3864;">Convert the times to your time zone here.</a></p>
            </td>
          </tr>

          <!-- Tips -->
          <tr>
            <td style="padding:24px 32px 8px 32px;font-size:15px;line-height:23px;">
              <h2 style="margin:0 0 12px 0;font-size:20px;color:#1F3864;">A few tips</h2>
              <ul style="margin:0;padding-left:20px;">
                <li style="margin-bottom:6px;">Open the link a few minutes before each session starts. If the stream has not started yet, refresh the page at the start time.</li>
                <li style="margin-bottom:6px;">The stream works on a computer, phone, tablet or smart TV browser. No app or account is needed.</li>
                <li style="margin-bottom:6px;">Please do not share the link or password. Access is for registered online attendees only.</li>
                <li style="margin-bottom:6px;">Thursday night's Family Dinner is for in-person guests and will not be streamed. The livestream begins Friday at 10:00 AM ET.</li>
              </ul>
            </td>
          </tr>

          <!-- Closing -->
          <tr>
            <td style="padding:24px 32px 32px 32px;font-size:16px;line-height:24px;">
              <p style="margin:0 0 16px 0;">If you have any trouble connecting, just reply to this email and our team will help you.</p>
              <p style="margin:0;">Blessings,<br><strong>The East Gate Revival Hub Team</strong></p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f4f4f4;padding:16px 32px;text-align:center;font-size:12px;line-height:18px;color:#888888;">
              East Gate Revival Hub &middot; 605 Wells Rd., Orange Park, FL 32073<br>
              You are receiving this email because you registered for Gatekeepers Florida 2026 online attendance.
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</div>
`

export async function sendGatekeepersOnlineAccessEmail(data: { email: string; firstName: string }) {
  const { data: emailData, error } = await resend.emails.send({
    // A real inbox, since the email tells people to reply for help.
    from: 'East Gate Revival Hub <events@eastgatejax.com>',
    to: [data.email],
    subject: GATEKEEPERS_SUBJECT,
    html: GATEKEEPERS_ONLINE_ACCESS_EMAIL(data.firstName),
  })

  if (error) {
    console.error('Failed to send Gatekeepers online access email:', error)
    throw error
  }

  return { success: true, id: emailData?.id }
}

/** Records the send on the registration, alongside its other emails. */
export async function markGatekeepersEmailSent(registrationId: string) {
  await writeClient
    .patch(registrationId)
    .setIfMissing({ emailsSent: [] })
    .append('emailsSent', [{ type: 'custom', sentAt: new Date().toISOString(), subject: GATEKEEPERS_SUBJECT }])
    .commit({ autoGenerateArrayKeys: true })
}
