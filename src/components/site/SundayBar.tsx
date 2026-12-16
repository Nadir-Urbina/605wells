import Image from 'next/image';
import { CHURCH } from '@/lib/church';
import { Eyebrow, Icon } from '@/components/site/ui';

/** Time, place and directions together, right under the homepage invitation. */
export default function SundayBar() {
  return (
    <section className="bg-sand border-b border-line" aria-label="Sunday gathering">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7">
        <div className="flex flex-col md:flex-row md:items-center gap-5 md:gap-8">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="relative h-[72px] w-[100px] sm:h-[88px] sm:w-[150px] shrink-0 overflow-hidden rounded-xl">
              <Image
                src="/eg_hero.webp"
                alt="The covered entrance at 605 Wells Road with the gold East Gate sign"
                fill
                sizes="150px"
                className="object-cover"
              />
            </div>
            <div>
              <Eyebrow className="hidden sm:block mb-1">Sunday gathering</Eyebrow>
              <p className="font-display text-3xl sm:text-[2.6rem] leading-none">
                {CHURCH.serviceDay}s at {CHURCH.serviceTimeLabel}
              </p>
              <p className="md:hidden mt-1.5 text-stone">
                {CHURCH.street}
                <br />
                {CHURCH.city}, {CHURCH.state} {CHURCH.zip}
              </p>
            </div>
          </div>

          <div className="hidden md:block h-16 w-px bg-line" aria-hidden />

          <div className="hidden md:flex items-center gap-3 flex-1">
            <Icon.Pin className="h-6 w-6 text-bronze" />
            <div>
              <p className="font-semibold text-lg">{CHURCH.street}</p>
              <p className="text-stone">
                {CHURCH.city}, {CHURCH.state} {CHURCH.zip}
              </p>
            </div>
          </div>

          <a
            href={CHURCH.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/70 px-6 py-3.5 font-semibold hover:bg-ink hover:text-cream transition-colors"
          >
            <Icon.Map />
            Get directions
          </a>
        </div>
      </div>
    </section>
  );
}
