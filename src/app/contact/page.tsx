'use client';

import { useEffect, useState } from 'react';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Display, Eyebrow, Icon } from '@/components/site/ui';
import { CHURCH, fullAddress } from '@/lib/church';
import { CONTACT_TOPICS, isContactTopic, type ContactTopic } from '@/lib/contactTopics';

const inputClass =
  'w-full rounded-xl border border-line bg-white px-4 py-3 text-ink placeholder:text-stone/60 focus:outline-none focus:ring-2 focus:ring-ember/60 focus:border-transparent transition';

export default function Contact() {
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [topic, setTopic] = useState<ContactTopic>('general');
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  // Links like /contact?topic=prayer open with that topic chosen
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('topic');
    if (isContactTopic(fromUrl)) setTopic(fromUrl);
  }, []);

  const isPrayer = topic === 'prayer';

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!executeRecaptcha) {
      setErrorMessage('reCAPTCHA not ready. Please try again.');
      setSubmitStatus('error');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');
    setErrorMessage('');

    try {
      const recaptchaToken = await executeRecaptcha('contact_form');

      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, topic, recaptchaToken, honeypot }),
      });

      const result = await response.json();

      if (response.ok) {
        setSubmitStatus('success');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setSubmitStatus('error');
        setErrorMessage(result.error || 'Something went wrong. Please try again.');
      }
    } catch {
      setSubmitStatus('error');
      setErrorMessage('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream">
      <Header />

      <main className="pt-16 sm:pt-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-14 sm:py-24 grid lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Eyebrow className="mb-5">{isPrayer ? 'Prayer at East Gate' : 'Contact'}</Eyebrow>
            <Display as="h1" className="text-[3.6rem] sm:text-[5rem]">
              {isPrayer ? 'How can we pray for you?' : "We'd love to hear from you"}
            </Display>
            <p className="mt-6 text-lg leading-relaxed text-stone">
              {isPrayer
                ? "A short note is enough. Please save sensitive details for a personal conversation."
                : 'Ask a question, tell us you are planning a visit, or ask for prayer. Someone from our team will get back to you.'}
            </p>

            <div className="mt-10 space-y-6">
              <div className="flex gap-4">
                <Icon.Clock className="h-6 w-6 shrink-0 text-bronze" />
                <div>
                  <p className="font-semibold">Every {CHURCH.serviceDay} at {CHURCH.serviceTimeLabel}</p>
                  <p className="text-stone">Come worship Jesus with us.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <Icon.Pin className="h-6 w-6 shrink-0 text-bronze" />
                <div>
                  <p className="font-semibold">{CHURCH.street}</p>
                  <a href={CHURCH.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-stone underline underline-offset-4 hover:text-ink">
                    {fullAddress.replace(`${CHURCH.street}, `, '')}
                  </a>
                </div>
              </div>
              <div className="flex gap-4">
                <Icon.Mail className="h-6 w-6 shrink-0 text-bronze" />
                <div>
                  <p className="font-semibold">Prefer email?</p>
                  <a href={`mailto:${CHURCH.email}`} className="text-stone underline underline-offset-4 hover:text-ink">
                    {CHURCH.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-sand p-6 sm:p-10">
              <h2 className="font-display text-4xl leading-none">{isPrayer ? 'Prayer request' : 'Send us a message'}</h2>

              {submitStatus === 'success' && (
                <div className="mt-6 rounded-xl border border-emerald-300 bg-emerald-50 p-4" role="status">
                  <p className="font-semibold text-emerald-900">
                    {isPrayer ? 'Thank you. Your request is with our team.' : 'Message sent.'}
                  </p>
                  <p className="text-sm text-emerald-800 mt-1">Thank you for reaching out. We&apos;ll be in touch soon.</p>
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="mt-6 rounded-xl border border-red-300 bg-red-50 p-4" role="alert">
                  <p className="text-sm text-red-800">{errorMessage}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                {/* Honeypot — off-screen, never autofilled */}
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
                  <label htmlFor="topic" className="block text-sm font-semibold mb-1.5">
                    What is this about?
                  </label>
                  <select
                    id="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value as ContactTopic)}
                    className={inputClass}
                  >
                    {(Object.keys(CONTACT_TOPICS) as ContactTopic[]).map((key) => (
                      <option key={key} value={key}>
                        {CONTACT_TOPICS[key]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold mb-1.5">
                      Your name <span className="text-ember">*</span>
                    </label>
                    <input id="name" type="text" name="name" value={formData.name} onChange={handleInputChange} required autoComplete="name" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold mb-1.5">
                      Email address <span className="text-ember">*</span>
                    </label>
                    <input id="email" type="email" name="email" value={formData.email} onChange={handleInputChange} required autoComplete="email" className={inputClass} />
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-semibold mb-1.5">
                    {isPrayer ? 'How can we pray?' : 'Message'} <span className="text-ember">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    rows={6}
                    placeholder={isPrayer ? "I'd like someone to pray with me." : 'How can we help?'}
                    className={`${inputClass} resize-y`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-ink px-8 py-3.5 font-semibold text-cream hover:bg-ink-soft disabled:opacity-60 transition-colors"
                >
                  {isSubmitting ? 'Sending...' : isPrayer ? 'Send prayer request' : 'Send message'}
                </button>

                <p className="text-xs text-stone">
                  This site is protected by reCAPTCHA and the Google Privacy Policy and Terms of Service apply.
                </p>
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
