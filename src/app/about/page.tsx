import type { Metadata } from 'next';
import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ButtonLink, Display, Eyebrow, TextLink } from '@/components/site/ui';

export const metadata: Metadata = {
  title: 'Our story',
  description:
    'How Dr. Joshua and Coral Todd started East Gate, why our lobby says "Revival Hub," and the people who lead our church family.',
};

const hubDescriptors = [
  'Place of presence',
  'House of prayer',
  'Family table',
  'Center of worship',
  'Launching pad for laborers',
  'Hub of commissioning',
];

const values = ['Honor', 'Hunger', 'Humility', 'Holiness'];

const elders = [
  'Nadir & Rubi Urbina',
  'Robert & Victoria Gutierrez',
  'Mark & Elizabeth Wright',
  'Marcos & Nyvia Silva',
];

export default function OurStoryPage() {
  return (
    <div className="min-h-screen bg-cream">
      <Header />

      <main className="pt-16 sm:pt-20">
        {/* A Kingdom family */}
        <section className="px-5 sm:px-6 lg:px-8 py-14 sm:py-24">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div>
              <Eyebrow className="mb-5">Our story</Eyebrow>
              <Display as="h1" className="text-[3.8rem] sm:text-[6rem]" dot>
                A Kingdom family
              </Display>
              <p className="mt-7 text-xl sm:text-[1.35rem] leading-relaxed">
                In 2022, Joshua and Coral Todd sensed the Lord asking them to make a place for Kingdom family, with a
                promise that He would restore families along the way.
              </p>
              <p className="mt-5 text-[1.05rem] leading-relaxed text-stone">
                East Gate Kingdom Fellowship grew out of that call. Our church family gathers at 605 Wells Road on
                Sunday mornings. You&apos;ll see &ldquo;Revival Hub&rdquo; on the wall in our lobby because people from
                across the region also come here to worship, pray and learn how to minister to others.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-6">
                <ButtonLink href="#leadership">Meet our leaders</ButtonLink>
                <TextLink href="/beliefs">Our Beliefs</TextLink>
              </div>
            </div>
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl">
              <Image
                src="/images/site/ribbon-cutting.webp"
                alt="The East Gate community at the ribbon cutting on Wells Road"
                fill
                priority
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* Leadership */}
        <section id="leadership" className="bg-sand px-5 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-20 items-center">
            {/* On phones the names come first, then the portrait */}
            <div className="lg:order-2">
              <p className="text-lg font-semibold text-bronze">Founders and Senior Leaders</p>
              <Display as="h2" className="mt-3 text-5xl sm:text-[4.2rem]">
                Dr. Joshua &amp; Coral Todd
              </Display>
              <div className="relative mt-8 aspect-[4/5] overflow-hidden rounded-2xl lg:hidden">
                <Image
                  src="/images/site/todd-family.webp"
                  alt="Joshua and Coral Todd with their family"
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
              <p className="mt-8 text-[1.1rem] leading-relaxed text-stone">
                Joshua and Coral met in Jacksonville and spent their early years studying Scripture and preparing for
                ministry together. A desire to see people encounter Jesus still shapes how they lead.
              </p>
              <p className="mt-4 text-[1.1rem] leading-relaxed text-stone">
                Together, they founded East Gate and lead our church family. Joshua gives apostolic direction to the
                ministry. Coral teaches Scripture and helps people put it into practice at home.
              </p>
            </div>
            <div className="relative hidden lg:block aspect-[4/5] overflow-hidden rounded-2xl lg:order-1">
              <Image
                src="/images/site/todd-family.webp"
                alt="Joshua and Coral Todd with their family"
                fill
                sizes="560px"
                className="object-cover"
              />
            </div>
          </div>

          {/* Elders */}
          <div className="max-w-6xl mx-auto mt-16 sm:mt-24 border-t border-line pt-12 sm:pt-16">
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
              <div className="lg:col-span-4">
                <p className="text-lg font-semibold text-bronze">Elders</p>
                <Display as="h3" className="mt-3 text-4xl sm:text-5xl">
                  Here to care for you
                </Display>
                <p className="mt-5 text-[1.05rem] leading-relaxed text-stone">
                  Our elders serve alongside Joshua and Coral. Look for them on a Sunday morning, or reach out and we will
                  connect you.
                </p>
              </div>
              <ul className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
                {elders.map((name) => (
                  <li key={name} className="rounded-2xl border border-line bg-cream px-6 py-6">
                    <span className="font-heading text-3xl leading-tight">{name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* The hub and our values */}
        <section className="px-5 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12">
            <div className="lg:col-span-6">
              <Eyebrow className="mb-4">Why &ldquo;Revival Hub&rdquo;</Eyebrow>
              <Display className="text-5xl sm:text-6xl">More than a building</Display>
              <p className="mt-6 text-[1.1rem] leading-relaxed text-stone">
                East Gate is a Kingdom gathering place where transformation begins with people and overflows into
                places. This space is built to disciple, develop and deploy leaders into every sphere of culture. What God
                starts here will touch cities, regions and nations.
              </p>
              <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3 text-[1.05rem]">
                {hubDescriptors.map((d) => (
                  <li key={d} className="flex items-center gap-3">
                    <span className="h-1.5 w-1.5 rounded-full bg-ember" aria-hidden />
                    {d}
                  </li>
                ))}
              </ul>
              <div className="mt-9">
                <ButtonLink href="/ministries" variant="outline">
                  Explore our ministries
                </ButtonLink>
              </div>
            </div>

            <div className="lg:col-span-5 lg:col-start-8">
              <div className="rounded-2xl bg-ink p-8 sm:p-10 text-white">
                <Eyebrow tone="gold" className="mb-5">How we live it</Eyebrow>
                <ul className="space-y-4">
                  {values.map((v) => (
                    <li key={v} className="font-heading text-4xl sm:text-5xl leading-none">
                      {v}
                    </li>
                  ))}
                </ul>
                <p className="mt-7 text-white/75 leading-relaxed">
                  Honor, hunger, humility and holiness shape how we worship on Sunday and how we live the rest of the
                  week.
                </p>
                <div className="mt-6">
                  <TextLink href="/beliefs" light>
                    Read Our Beliefs
                  </TextLink>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
