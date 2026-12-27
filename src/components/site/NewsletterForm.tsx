'use client';

import { useId, useState } from 'react';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';

type Status =
  | { state: 'idle' | 'sending' }
  | { state: 'done'; confirm: boolean }
  | { state: 'error'; message: string };

const styles = {
  page: {
    layout: 'space-y-5',
    label: 'block text-sm font-semibold mb-1.5',
    input: 'border-line bg-white text-ink focus:ring-ember/60',
    button: 'w-full bg-ink text-cream hover:bg-ink-soft',
    note: 'text-stone',
    error: 'border-red-300 bg-red-50 text-red-800',
  },
  footer: {
    layout: 'grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end',
    label: 'block text-sm text-white/80 mb-1.5',
    input: 'border-white/25 bg-white/5 text-white focus:ring-gold/70',
    button: 'w-full sm:w-auto bg-gold text-ink hover:bg-gold-deep',
    note: 'text-white/60 sm:col-span-3',
    error: 'border-red-300/50 bg-red-950/40 text-red-100 sm:col-span-3',
  },
} as const;

/** Name and email signup. `page` sits on a light card, `footer` on the dark footer. */
export default function NewsletterForm({ variant = 'page' }: { variant?: keyof typeof styles }) {
  const { executeRecaptcha } = useGoogleReCaptcha();
  const id = useId();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<Status>({ state: 'idle' });
  const style = styles[variant];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ state: 'sending' });

    try {
      // Without a token the server decides, and explains if it can't accept the signup
      const recaptchaToken = await executeRecaptcha?.('newsletter_signup').catch(() => undefined);
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, honeypot, recaptchaToken }),
      });
      const result = await response.json();

      if (response.ok) {
        setStatus({ state: 'done', confirm: result.confirm === true });
      } else {
        setStatus({ state: 'error', message: result.error || 'Something went wrong. Please try again.' });
      }
    } catch {
      setStatus({ state: 'error', message: 'We could not reach the server. Please check your connection and try again.' });
    }
  };

  if (status.state === 'done') {
    return (
      <div role="status">
        <p className="font-heading text-3xl leading-tight">
          {status.confirm ? 'One more step.' : "Thank you. You're on the list."}
        </p>
        <p className={`mt-2 ${variant === 'footer' ? 'text-white/70' : 'text-stone'}`}>
          {status.confirm
            ? `We sent an email to ${email}. Tap the link inside to confirm your signup.`
            : `We'll send upcoming news to ${email}.`}
        </p>
      </div>
    );
  }

  const inputClass = `w-full rounded-xl border px-4 py-3 text-base focus:outline-none focus:ring-2 focus:border-transparent transition ${style.input}`;

  return (
    <form onSubmit={handleSubmit} className={style.layout}>
      {/* Honeypot: off-screen, never autofilled */}
      <div style={{ position: 'fixed', top: '-9999px', left: '-9999px' }} aria-hidden="true">
        <input
          type="text"
          name="hp_trap"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="nope"
        />
      </div>

      <div>
        <label htmlFor={`${id}-name`} className={style.label}>
          Your name
        </label>
        <input
          id={`${id}-name`}
          name="name"
          type="text"
          required
          maxLength={80}
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={`${id}-email`} className={style.label}>
          Email address
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={status.state === 'sending'}
        className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-8 py-3.5 font-semibold disabled:opacity-60 transition-colors ${style.button}`}
      >
        {status.state === 'sending' ? 'Signing up...' : 'Sign up'}
      </button>

      {status.state === 'error' && (
        <p role="alert" className={`rounded-xl border p-4 text-sm ${style.error}`}>
          {status.message}
        </p>
      )}

      <p className={`text-xs leading-relaxed ${style.note}`}>
        You can unsubscribe at any time. This site is protected by reCAPTCHA and the Google Privacy Policy and Terms of
        Service apply.
      </p>
    </form>
  );
}
