import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AddToCalendar from '@/components/site/AddToCalendar';
import Faq, { type FaqItem } from '@/components/site/Faq';
import { ButtonLink, Display, Eyebrow, Icon } from '@/components/site/ui';
import { CHURCH, fullAddress } from '@/lib/church';

export const metadata: Metadata = {
  title: 'Plan your visit',
  description: `Join East Gate for Sunday worship at ${CHURCH.serviceTimeLabel}, ${fullAddress}. Directions, what to expect and how to add a Sunday to your calendar.`,
};

const faqs: FaqItem[] = [
  {
    q: 'What is worship like?',
    a: (
      <p>
        We sing to Jesus, pray together and teach from the Bible. You may see people lift their hands or hear someone
        share what they believe the Holy Spirit is saying. You&apos;re welcome to join in or simply listen.
      </p>
    ),
  },
  {
    q: 'Can someone pray with me?',
    a: (
      <p>
        Yes. Ask anyone on our team on Sunday, or{' '}
        <Link href="/prayer" className="font-semibold text-ink underline underline-offset-4">
          send us a prayer request
        </Link>{' '}
        before you come. Please save sensitive details for a personal conversation.
      </p>
    ),
  },
  {
    q: 'Who can help me plan my visit?',
    a: (
      <p>
        Write to us through our{' '}
        <Link href="/contact" className="font-semibold text-ink underline underline-offset-4">
          contact page
        </Link>{' '}
        or email{' '}
        <a href={`mailto:${CHURCH.email}`} className="font-semibold text-ink underline underline-offset-4">
          {CHURCH.email}
        </a>
        . If you&apos;re coming on your own, let us know it&apos;s your first Sunday so someone can meet you.
      </p>
    ),
  },
];

export default function SundaysPage() {
  return (
    <div className="min-h-screen bg-cream">
      <Header />

      <main className="pt-16 sm:pt-20">
        {/* See you Sunday */}
        <section className="px-5 sm:px-6 lg:px-8 py-14 sm:py-24">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
            <div>
              <Eyebrow className="mb-5">Your first visit</Eyebrow>
              <Display as="h1" className="text-[4rem] sm:text-[6rem]" dot>
                See you Sunday
              </Display>
              <p className="mt-7 text-xl leading-relaxed">
                Come worship Jesus with us. If you&apos;re coming on your own, let someone know it&apos;s your first
                Sunday. We&apos;d love to meet you.
              </p>
              <ul className="mt-7 space-y-3 text-lg">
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
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href={CHURCH.mapsUrl} external icon={<Icon.Map />}>
                  Get directions
                </ButtonLink>
                <AddToCalendar />
              </div>
            </div>

            <figure>
              <div className="relative aspect-[3/2] overflow-hidden rounded-2xl">
                <Image
                  src="/eg_hero.webp"
                  alt="The covered entrance at 605 Wells Road at night, with the gold East Gate sign and white columns"
                  fill
                  priority
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3 text-[0.95rem] text-stone">
                Look for the gold East Gate sign above the covered entrance.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* What to expect */}
        <section id="what-to-expect" className="bg-sand px-5 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5">
              <Eyebrow className="mb-4">Sunday mornings</Eyebrow>
              <Display className="text-5xl sm:text-6xl">What to expect</Display>
              {CHURCH.serviceVideoUrl && (
                <>
                  <p className="mt-6 text-lg text-stone">Want to see a gathering before you visit?</p>
                  <a
                    href={CHURCH.serviceVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group mt-4 inline-flex items-center gap-3 font-semibold"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-ink group-hover:bg-ink group-hover:text-cream transition-colors">
                      <Icon.Play />
                    </span>
                    Watch a service
                  </a>
                </>
              )}
              <div className="relative mt-8 aspect-[3/2] max-w-md overflow-hidden rounded-2xl">
                <Image
                  src="/images/site/worship-bw.webp"
                  alt="People worshiping at East Gate with hands raised"
                  fill
                  sizes="(min-width: 1024px) 420px, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7">
              <Faq items={faqs} />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
