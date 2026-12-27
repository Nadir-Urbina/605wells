import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import NewsletterForm from '@/components/site/NewsletterForm';
import { Display, Eyebrow, Icon } from '@/components/site/ui';
import { CHURCH, fullAddress } from '@/lib/church';

const description = 'Enter your name and email to be informed of all upcoming news at East Gate in Orange Park, Florida.';

export const metadata: Metadata = {
  title: 'Newsletter',
  description,
  alternates: { canonical: '/newsletter' },
  openGraph: {
    title: 'East Gate newsletter',
    description,
    url: '/newsletter',
    siteName: 'East Gate',
    type: 'website',
    images: [{ url: '/images/site/team-outdoor.webp', width: 2400, height: 1600, alt: 'The East Gate church family' }],
  },
};

export default function NewsletterPage() {
  return (
    <div className="min-h-screen bg-cream">
      <Header />

      <main className="pt-16 sm:pt-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-12 sm:py-24 grid lg:grid-cols-12 gap-9 lg:gap-16 lg:items-center">
          <div className="lg:col-span-6">
            <Eyebrow className="mb-5">Newsletter</Eyebrow>
            <Display as="h1" className="text-[3.6rem] sm:text-[5.5rem]" dot>
              Hear what&apos;s next at East Gate
            </Display>
            <p className="mt-6 text-lg sm:text-xl leading-relaxed text-stone">
              Enter your name and email, and we&apos;ll keep you informed of all upcoming news.
            </p>
            <ul className="mt-8 space-y-3 hidden lg:block">
              <li className="flex items-center gap-3">
                <Icon.Clock className="h-5 w-5 text-bronze" />
                <span className="font-semibold">
                  Every {CHURCH.serviceDay} at {CHURCH.serviceTimeLabel}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Icon.Pin className="h-5 w-5 text-bronze" />
                <span className="text-stone">{fullAddress}</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-sand p-6 sm:p-10">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </main>

      {/* The form is already on this page */}
      <Footer showNewsletter={false} />
    </div>
  );
}
