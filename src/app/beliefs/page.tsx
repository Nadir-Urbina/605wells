import type { Metadata } from 'next';
import Image from 'next/image';
import type { ReactNode } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ButtonLink, Display, Eyebrow, Icon, TextLink } from '@/components/site/ui';

export const metadata: Metadata = {
  title: 'Our Beliefs',
  description:
    'What East Gate believes: faith in Jesus Christ, and the Great Communion, Great Commandment and Great Commission lived out at work, at home and around the kitchen table.',
};

function bibleLink(reference: string) {
  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(reference)}&version=NIV`;
}

const themes: { title: string; icon: ReactNode; body: string; reference: string; label: string }[] = [
  {
    title: 'Great Communion',
    icon: <Icon.Leaf />,
    body: "Jesus invites us to abide in Him, to draw our life from Him the way a branch draws life from the vine. That's what we mean by communion. We need His presence as much at work on Monday as we do in worship on Sunday.",
    reference: 'John 15:1-17',
    label: 'John 15:1–17',
  },
  {
    title: 'Great Commandment',
    icon: <Icon.Heart className="h-9 w-9" />,
    body: "Jesus calls us to love God with all our heart, soul and mind, and to love our neighbors as ourselves. As He makes us whole, we learn to give others the love we've received. Sometimes that begins with asking for forgiveness at home.",
    reference: 'Matthew 22:37-40',
    label: 'Matthew 22:37–40',
  },
  {
    title: 'Great Commission',
    icon: <Icon.Globe />,
    body: 'Jesus sends us to share the good news and make disciples of all nations, baptizing them and teaching them to obey Him. Here in Orange Park, that can start with opening the Bible at the kitchen table with someone new to faith.',
    reference: 'Matthew 28:18-20',
    label: 'Matthew 28:18–20',
  },
];

export default function BeliefsPage() {
  return (
    <div className="min-h-screen bg-cream">
      <Header />

      <main className="pt-16 sm:pt-20">
        {/* Faith in Jesus */}
        <section className="relative overflow-hidden bg-ink text-white">
          <div className="absolute inset-y-0 right-0 w-full lg:w-[62%]">
            <Image
              src="/images/site/worship-bw.webp"
              alt="A man worshiping with his hand raised during a gathering at East Gate"
              fill
              priority
              sizes="(min-width: 1024px) 62vw, 100vw"
              className="object-cover object-[60%_center]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/10 lg:via-ink/40" />
            <div className="absolute inset-0 bg-ink/40 lg:hidden" />
          </div>
          <div className="relative max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-20 sm:py-28">
            <Eyebrow tone="gold" className="mb-5">East Gate Kingdom Fellowship</Eyebrow>
            <Display as="h1" className="text-[4rem] sm:text-[6rem] text-white" dot>
              Our Beliefs
            </Display>
            <p className="mt-7 max-w-xl text-lg sm:text-xl leading-relaxed text-white/90">
              We believe in one God, Father, Son and Holy Spirit. Jesus Christ, the Son of God, died for our sins, rose
              from the dead and reigns as Lord. We receive the gift of salvation by grace through faith in Him.
            </p>
          </div>
        </section>

        {/* Three themes */}
        <section className="px-5 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-12 md:gap-10 lg:gap-14">
            {themes.map((t) => (
              <article key={t.title}>
                <div className="text-bronze">{t.icon}</div>
                <h2 className="mt-6 font-heading text-4xl sm:text-[2.7rem] leading-none">{t.title}</h2>
                <p className="mt-5 text-[1.05rem] leading-relaxed text-stone">{t.body}</p>
                <a
                  href={bibleLink(t.reference)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2.5 font-semibold text-bronze underline decoration-1 underline-offset-[6px] hover:text-ink"
                >
                  <Icon.Book />
                  {t.label}
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* Next steps */}
        <section className="bg-sand px-5 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-8">
            <div className="max-w-xl">
              <Display className="text-4xl sm:text-5xl">Have a question about what we believe?</Display>
              <p className="mt-4 text-lg text-stone">
                We&apos;d be glad to talk it through, on a Sunday or anytime this week.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <ButtonLink href="/sundays">Plan your visit</ButtonLink>
              <TextLink href="/contact">Ask us a question</TextLink>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
