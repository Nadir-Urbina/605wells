import type { Metadata } from 'next';
import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ButtonLink, Display, Eyebrow, Icon } from '@/components/site/ui';
import { CHURCH } from '@/lib/church';

export const metadata: Metadata = {
  title: 'Request prayer',
  description: "Ask the East Gate team to pray with you. You don't have to tell your whole story to ask for prayer.",
};

export default function PrayerPage() {
  return (
    <div className="min-h-screen bg-ink">
      <Header />

      <main className="pt-16 sm:pt-20">
        <section className="relative overflow-hidden text-white min-h-[calc(100vh-80px)] flex items-center">
          {/* Photo sits to the right so the words stay clear of the worship team */}
          <div className="absolute inset-0">
            <Image
              src="/images/site/prayer-joshua-bw.webp"
              alt="Dr. Joshua Todd leading prayer during worship"
              fill
              priority
              sizes="100vw"
              className="object-cover object-[80%_center]"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-transparent lg:from-ink lg:via-ink/70 lg:to-transparent" />
          <div className="absolute inset-0 bg-ink/55 lg:hidden" />

          <div className="relative w-full max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-20 sm:py-28">
            <div className="max-w-xl">
              <Eyebrow tone="gold" className="mb-5 flex items-center gap-2">
                <Icon.Heart className="h-4 w-4" />
                Prayer at East Gate
              </Eyebrow>
              <Display as="h1" className="text-[4rem] sm:text-[6rem] text-white">
                Can we pray <br className="hidden sm:block" />
                with you?
              </Display>
              <p className="mt-7 text-lg sm:text-xl leading-relaxed text-white/90">
                You don&apos;t have to tell your whole story to ask for prayer. A simple &ldquo;I&apos;d like someone to
                pray with me&rdquo; is enough.
              </p>
              <div className="mt-9 flex flex-wrap gap-4">
                <ButtonLink href="/contact?topic=prayer" variant="gold" icon={<Icon.Heart />}>
                  Open prayer request form
                </ButtonLink>
                <ButtonLink
                  href={`mailto:${CHURCH.email}?subject=${encodeURIComponent('Prayer request')}`}
                  external
                  variant="outline-light"
                  icon={<Icon.Mail />}
                >
                  Email the team
                </ButtonLink>
              </div>
              <p className="mt-7 max-w-md text-sm leading-relaxed text-white/70">
                The form opens on East Gate&apos;s contact page. Please leave sensitive details for a personal
                conversation.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
