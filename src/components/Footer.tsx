import Link from 'next/link';
import { Lockup } from '@/components/Header';
import NewsletterForm from '@/components/site/NewsletterForm';
import { CHURCH, fullAddress } from '@/lib/church';
import { CASH_APP_CASHTAG, CASH_APP_URL, TITHELY_GIVE_URL } from '@/lib/giving';

const columns = [
  {
    title: 'Visit',
    links: [
      { name: 'Plan your visit', href: '/sundays' },
      { name: 'Request prayer', href: '/prayer' },
      { name: 'Contact us', href: '/contact' },
    ],
  },
  {
    title: 'About',
    links: [
      { name: 'Our story', href: '/about' },
      { name: 'Leadership', href: '/about#leadership' },
      { name: 'Our Beliefs', href: '/beliefs' },
      { name: 'Ministries', href: '/ministries' },
    ],
  },
  {
    title: 'Gather',
    links: [
      { name: 'Events', href: '/events' },
      { name: 'Calendar', href: '/calendar' },
      { name: 'Past Events', href: '/past-events' },
      { name: 'Store', href: '/store' },
      { name: 'News', href: '/news' },
      { name: 'Newsletter', href: '/newsletter' },
    ],
  },
];

export default function Footer({ showNewsletter = true }: { showNewsletter?: boolean }) {
  return (
    <footer className="bg-ink text-white/80">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-14 sm:py-16">
        {showNewsletter && (
          <section aria-label="Newsletter" className="mb-12 grid gap-6 border-b border-white/10 pb-12 text-white lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4">
              <p className="font-heading text-4xl leading-none">Hear what&apos;s next</p>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-white/70">
                Get upcoming news from East Gate by email.
              </p>
            </div>
            <div className="lg:col-span-8">
              <NewsletterForm variant="footer" />
            </div>
          </section>
        )}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-5">
            <Link href="/" aria-label="East Gate home" className="inline-block">
              <Lockup />
            </Link>
            <p className="max-w-sm text-[0.95rem] leading-relaxed text-white/70">
              A Spirit-filled church family in Orange Park, Florida. Join us{' '}
              {CHURCH.serviceDay}s at {CHURCH.serviceTimeLabel}.
            </p>
            <div className="space-y-1.5 text-[0.95rem]">
              <p>
                <a href={CHURCH.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                  {fullAddress}
                </a>
              </p>
              <p>
                <a href={`mailto:${CHURCH.email}`} className="hover:text-gold">
                  {CHURCH.email}
                </a>
              </p>
            </div>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold mb-4">{column.title}</p>
                <ul className="space-y-2.5 text-[0.95rem]">
                  {column.links.map((link) => (
                    <li key={link.name}>
                      <Link href={link.href} className="hover:text-gold transition-colors">
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold mb-4">Give</p>
              <ul className="space-y-2.5 text-[0.95rem]">
                <li>
                  <a href={TITHELY_GIVE_URL} target="_blank" rel="noopener noreferrer" className="hover:text-gold transition-colors">
                    Give online
                  </a>
                </li>
                <li>
                  <a href={CASH_APP_URL} target="_blank" rel="noopener noreferrer" className="hover:text-gold transition-colors">
                    Cash App {CASH_APP_CASHTAG}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row gap-3 justify-between text-sm text-white/50">
          <p>
            © {new Date().getFullYear()} {CHURCH.legalName}. All rights reserved.
          </p>
          <p>Photography by East Gate and TEEOGRAPHY</p>
          <p>
            {CHURCH.street} / {CHURCH.city}, Florida
          </p>
        </div>
      </div>
    </footer>
  );
}
