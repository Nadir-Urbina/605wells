import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import EventsSection from '@/components/EventsSection';
import SundayBar from '@/components/site/SundayBar';
import { ButtonLink, Display, Eyebrow, Icon, TextLink } from '@/components/site/ui';
import { CHURCH } from '@/lib/church';

export default function Home() {
  return (
    <div className="min-h-screen bg-cream">
      <Header />

      <main>
        {/* Welcome */}
        <section id="home" className="relative bg-ink pt-16 sm:pt-20">
          <div className="relative h-[46vh] min-h-[300px] sm:h-[calc(100vh-80px)] sm:min-h-[620px] sm:max-h-[860px]">
            <Image
              src="/images/site/team-outdoor.webp"
              alt="The East Gate church family standing together outside 605 Wells Road"
              fill
              priority
              sizes="100vw"
              className="object-cover object-[center_30%]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/10 to-black/80 sm:via-black/20" />
          </div>

          <div className="relative sm:absolute sm:inset-x-0 sm:bottom-0 px-5 pb-12 pt-8 sm:pt-0 sm:pb-16 text-center text-white">
            <Display as="h1" className="text-[4.2rem] sm:text-[6.5rem] lg:text-[7.5rem] text-white drop-shadow-sm">
              East Gate
            </Display>
            <p className="mt-2 text-2xl sm:text-[2.1rem] font-semibold text-gold">{CHURCH.tagline}</p>
            <p className="mt-4 sm:mt-5 mx-auto max-w-xl text-lg sm:text-xl text-white/90">
              Come worship with us this {CHURCH.serviceDay} at {CHURCH.serviceTimeLabel} in Orange Park, Florida.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <ButtonLink href="/sundays" variant="gold" className="px-8 text-lg">
                Plan your visit
              </ButtonLink>
              {CHURCH.serviceVideoUrl && (
                <a
                  href={CHURCH.serviceVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-3 font-semibold text-lg"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/70 group-hover:bg-white group-hover:text-ink transition-colors">
                    <Icon.Play />
                  </span>
                  Watch a service
                </a>
              )}
            </div>
          </div>
        </section>

        <SundayBar />

        {/* Where love lives */}
        <section className="py-20 sm:py-28 px-5 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div>
              <Eyebrow className="mb-4">East Gate Kingdom Fellowship</Eyebrow>
              <Display className="text-5xl sm:text-6xl">Where love lives.</Display>
              <p className="mt-6 text-xl sm:text-[1.35rem] leading-relaxed">
                You may be looking for a church family, or you may just need somebody to pray with you.
              </p>
              <p className="mt-4 text-[1.05rem] leading-relaxed text-stone">
                There&apos;s room for you at East Gate. We&apos;re a Spirit-filled church family with a hunger for the
                presence of Jesus. We open the Scriptures together and make time to listen to the Holy Spirit. What
                starts here continues around tables in homes across our region.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <ButtonLink href="/about">Meet our church family</ButtonLink>
                <TextLink href="/beliefs">Our Beliefs</TextLink>
              </div>
            </div>
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl">
              <Image
                src="/images/site/team-lobby.webp"
                alt="The East Gate team in the lobby beside the East Gate sign"
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* Life at the Hub */}
        <section className="bg-sand py-20 sm:py-28 px-5 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl lg:order-2">
              <Image
                src="/images/site/worship-room.webp"
                alt="The worship team leading the congregation at 605 Wells Road"
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="lg:order-1">
              <Eyebrow className="mb-4">Ministries</Eyebrow>
              <Display className="text-5xl sm:text-6xl" dot>
                Life at the Hub
              </Display>
              <p className="mt-6 text-[1.1rem] leading-relaxed text-stone">
                We call 605 Wells Road our hub. It&apos;s where our church family gathers on Sundays and where people
                from across the region come for worship, prayer and training.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <ButtonLink href="/ministries">Find a ministry</ButtonLink>
                <TextLink href="/sundays">What to expect on Sunday</TextLink>
              </div>
            </div>
          </div>
        </section>

        {/* Prayer invitation */}
        <section className="relative overflow-hidden bg-ink text-white">
          <div className="absolute inset-0 opacity-35">
            <Image
              src="/images/site/prayer-joshua-bw.webp"
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-[70%_center]"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/30" />
          <div className="relative max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-20 sm:py-28">
            <Eyebrow tone="gold" className="mb-4">Prayer at East Gate</Eyebrow>
            <Display className="text-5xl sm:text-6xl max-w-xl text-white">Can we pray with you?</Display>
            <p className="mt-5 max-w-lg text-lg text-white/85">
              You don&apos;t have to tell your whole story to ask for prayer. A simple &ldquo;I&apos;d like someone to
              pray with me&rdquo; is enough.
            </p>
            <div className="mt-8">
              <ButtonLink href="/prayer" variant="gold" icon={<Icon.Heart />}>
                Request prayer
              </ButtonLink>
            </div>
          </div>
        </section>

        <EventsSection />
      </main>

      <Footer />
    </div>
  );
}
