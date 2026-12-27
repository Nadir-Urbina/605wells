import { createHash } from 'crypto';

/** Tag that marks everyone who signed up through the newsletter form. */
export const NEWSLETTER_TAG = 'newsletter';

export type NewsletterSignup = { firstName: string; lastName: string; email: string };

export type MailchimpResult =
  /** On the list and tagged. `confirm` means Mailchimp emailed them a link to confirm first. */
  | { outcome: 'added'; confirm: boolean }
  /** Mailchimp says the address itself is not a real one. */
  | { outcome: 'bad-email' }
  /** Anything else. The caller must make sure the signup is not lost. */
  | { outcome: 'failed'; reason: string };

export function splitName(fullName: string): { firstName: string; lastName: string } {
  const [firstName = '', ...rest] = fullName.trim().split(/\s+/);
  return { firstName, lastName: rest.join(' ') };
}

type MailchimpMember = {
  status?: string;
  title?: string;
  detail?: string;
  merge_fields?: { FNAME?: string; LNAME?: string };
};

/** Adds someone to the Mailchimp list, or updates them if they are already on it. Never throws. */
export async function addToMailchimp({ firstName, lastName, email }: NewsletterSignup): Promise<MailchimpResult> {
  const apiKey = process.env.MAILCHIMP_API_KEY;
  const audienceId = process.env.MAILCHIMP_AUDIENCE_ID;
  const serverPrefix = process.env.MAILCHIMP_SERVER_PREFIX || 'us1';

  if (!apiKey || !audienceId) {
    return { outcome: 'failed', reason: 'Mailchimp is not set up on the website' };
  }

  // Mailchimp identifies a member by the MD5 of their lowercase email address
  const memberId = createHash('md5').update(email.toLowerCase()).digest('hex');
  const memberUrl = `https://${serverPrefix}.api.mailchimp.com/3.0/lists/${audienceId}/members/${memberId}`;

  const call = (url: string, method: 'GET' | 'PUT' | 'POST', body?: object) =>
    fetch(url, {
      method,
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(6000),
    });
  const read = async (response: Response): Promise<MailchimpMember> => response.json().catch(() => ({}));

  try {
    const existing = await call(memberUrl, 'GET');
    if (!existing.ok && existing.status !== 404) {
      const error = await read(existing);
      return { outcome: 'failed', reason: error.title || `Mailchimp answered ${existing.status}` };
    }
    const known = existing.ok ? await read(existing) : null;

    // Givers may already be on the list, so only fill in a name that is missing
    const mergeFields: Record<string, string> = {};
    if (firstName && !known?.merge_fields?.FNAME) mergeFields.FNAME = firstName;
    if (lastName && !known?.merge_fields?.LNAME && !known?.merge_fields?.FNAME) mergeFields.LNAME = lastName;

    const save = (status: 'subscribed' | 'pending') =>
      call(`${memberUrl}?skip_merge_validation=true`, 'PUT', {
        email_address: email,
        status_if_new: status,
        status,
        ...(Object.keys(mergeFields).length ? { merge_fields: mergeFields } : {}),
      });

    let confirm = false;
    if (known?.status !== 'subscribed' || Object.keys(mergeFields).length) {
      let saved = await save('subscribed');
      if (!saved.ok) {
        let error = await read(saved);
        // Someone who once unsubscribed has to confirm by email before Mailchimp adds them back
        if (error.title === 'Member In Compliance State') {
          saved = await save('pending');
          confirm = saved.ok;
          if (!saved.ok) error = await read(saved);
        }
        if (!saved.ok) {
          if (/looks fake or invalid|provide a valid email/i.test(error.detail || '')) return { outcome: 'bad-email' };
          return { outcome: 'failed', reason: error.title || `Mailchimp answered ${saved.status}` };
        }
      }
    }

    // Tags on an existing member can only be changed through this endpoint
    const tagged = await call(`${memberUrl}/tags`, 'POST', {
      tags: [{ name: NEWSLETTER_TAG, status: 'active' }],
    });
    if (!tagged.ok) {
      return { outcome: 'failed', reason: `They are on the list, but the "${NEWSLETTER_TAG}" tag was not added` };
    }

    return { outcome: 'added', confirm };
  } catch (error) {
    const timedOut = error instanceof Error && error.name === 'TimeoutError';
    return { outcome: 'failed', reason: timedOut ? 'Mailchimp took too long to answer' : 'Mailchimp could not be reached' };
  }
}

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** The email the church office gets when a signup could not be saved in Mailchimp. */
export function fallbackEmail(signup: NewsletterSignup, reason: string) {
  const name = `${signup.firstName} ${signup.lastName}`.trim();
  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 16px 6px 0;color:#5d574e;">${label}</td><td style="padding:6px 0;font-weight:bold;">${escapeHtml(value)}</td></tr>`;

  return {
    subject: `Reminder: add ${name} to the newsletter contacts`,
    html: `
<div style="margin:0;padding:24px 12px;background-color:#f4efe6;font-family:Arial,Helvetica,sans-serif;color:#1c1a17;">
  <div style="max-width:560px;margin:0 auto;background-color:#ffffff;border-radius:12px;padding:28px;font-size:16px;line-height:24px;">
    <p style="margin:0 0 16px;">Please add this person to the newsletter contacts in Mailchimp, with the tag <strong>${NEWSLETTER_TAG}</strong>. They signed up on the website, but Mailchimp did not save it.</p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="font-size:16px;">
      ${row('Name', name)}
      ${row('Email', signup.email)}
      ${row('What went wrong', reason)}
    </table>
  </div>
</div>`,
    text: [
      `Please add this person to the newsletter contacts in Mailchimp, with the tag "${NEWSLETTER_TAG}".`,
      'They signed up on the website, but Mailchimp did not save it.',
      '',
      `Name: ${name}`,
      `Email: ${signup.email}`,
      `What went wrong: ${reason}`,
    ].join('\n'),
  };
}
