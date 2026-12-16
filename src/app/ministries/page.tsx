import type { Metadata } from 'next';
import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ButtonLink, Display, Eyebrow, TextLink } from '@/components/site/ui';
import { ministries } from '@/lib/ministries';
import { CHURCH } from '@/lib/church';

export const metadata: Metadata = {
  title: 'Ministries',
  description:
    'Life at the Hub: Sunday mornings at 605 Wells Road, home gatherings, prayer, inner healing and training across the region.',
};

export default function MinistriesPage() {
  return (
    <div className="min-h-screen bg-cream">
      <Header />

      <main className="pt-16 sm:pt-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-14 sm:py-24 grid lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Intro and jump links */}
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <Eyebrow className="mb-5">Ministries</Eyebrow>
              <Display as="h1" className="text-[3.8rem] sm:text-[5.5rem]" dot>
                Life at the Hub
              </Display>
              <p className="mt-6 text-[1.1rem] leading-relaxed text-stone">
                We call 605 Wells Road our hub. It&apos;s where our church family gathers on Sundays and where people
                from across the region come for worship, prayer and training.
              </p>
              <nav aria-label="Ministries on this page" className="mt-8">
                <ul className="space-y-3">
                  <li>
                    <a href="#sundays" className="font-semibold text-bronze underline decoration-1 underline-offset-[6px] hover:text-ink">
                      Sunday mornings
                    </a>
                  </li>
                  {ministries.map((m) => (
                    <li key={m.slug}>
                      <a
                        href={`#${m.slug}`}
                        className="font-semibold text-bronze underline decoration-1 underline-offset-[6px] hover:text-ink"
                      >
                        {m.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </aside>

          {/* Directory */}
          <div className="lg:col-span-7 space-y-14">
            <section id="sundays" className="scroll-mt-32">
              <h2 className="font-heading text-4xl sm:text-5xl leading-none">Sunday mornings</h2>
              <p className="mt-5 text-[1.05rem] leading-relaxed text-stone">
                Everything starts with worship. Our church family meets every {CHURCH.serviceDay} at{' '}
                {CHURCH.serviceTimeLabel} at {CHURCH.street} in {CHURCH.city}. Come as you are.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-6">
                <ButtonLink href="/sundays">Plan your visit</ButtonLink>
                <TextLink href="/sundays#what-to-expect">What to expect</TextLink>
              </div>
            </section>

            {ministries.map((m) => (
              <section key={m.slug} id={m.slug} className="scroll-mt-32 border-t border-line pt-14">
                {m.image && (
                  <div className="relative mb-9 aspect-[16/9] overflow-hidden rounded-2xl">
                    <Image src={m.image.src} alt={m.image.alt} fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />
                  </div>
                )}
                <h2 className="font-heading text-4xl sm:text-5xl leading-none">{m.name}</h2>
                <p className="mt-5 text-[1.05rem] leading-relaxed text-stone">{m.description}</p>
                <div className="mt-7">
                  <ButtonLink href={`/contact?topic=${m.slug}`}>{m.cta}</ButtonLink>
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
