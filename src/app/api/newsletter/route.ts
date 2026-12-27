import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { CHURCH } from '@/lib/church';
import { addToMailchimp, fallbackEmail, splitName } from '@/lib/newsletter';

const resend = new Resend(process.env.RESEND_API_KEY);

async function isHuman(token: unknown): Promise<boolean> {
  // The reCAPTCHA key only knows the live domain. Previews are behind a Vercel login instead.
  if (process.env.NODE_ENV === 'development' || process.env.VERCEL_ENV === 'preview') return true;

  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    console.error('RECAPTCHA_SECRET_KEY is not configured');
    return false;
  }
  if (typeof token !== 'string' || !token) return false;

  try {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(6000),
    });
    const data = await response.json();
    return data.success === true && data.score >= 0.5;
  } catch (error) {
    console.error('Newsletter reCAPTCHA check failed:', error);
    return false;
  }
}

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';

    if (body?.honeypot) return fail('Invalid submission', 403);
    if (!name || !email) return fail('Please enter your name and email.', 400);
    // Spam bots like to put links in the name field
    if (name.length > 80 || /https?:|www\.|[<>\/]/i.test(name)) return fail('Please enter your name.', 400);
    if (email.length > 254 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) {
      return fail('Please check your email address.', 400);
    }
    if (!(await isHuman(body.recaptchaToken))) {
      return fail(`We couldn't confirm you're a person. Please try again, or email ${CHURCH.email}.`, 403);
    }

    const signup = { ...splitName(name), email };
    const result = await addToMailchimp(signup);

    if (result.outcome === 'added') return NextResponse.json({ ok: true, confirm: result.confirm });
    if (result.outcome === 'bad-email') return fail('Please check your email address.', 400);

    // Mailchimp did not take it, so the church office gets the details and adds them by hand
    console.error('Newsletter signup not saved in Mailchimp:', result.reason);
    const sent = await resend.emails.send({
      from: 'East Gate Website <noreply@eastgatejax.com>',
      to: [CHURCH.email],
      replyTo: email,
      ...fallbackEmail(signup, result.reason),
    });
    if (sent.error) throw new Error(`Fallback email failed: ${sent.error.message}`);

    return NextResponse.json({ ok: true, confirm: false });
  } catch (error) {
    console.error('Newsletter signup failed:', error);
    return fail(`We couldn't save your signup. Please try again, or email ${CHURCH.email}.`, 500);
  }
}
