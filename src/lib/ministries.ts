/**
 * Ministry directory shown on /ministries.
 * Each entry gets a section and a jump link. `topic` pre-fills the contact form.
 * DRAFT: names and descriptions still need confirming by East Gate leadership.
 */
export type Ministry = {
  slug: string;
  name: string;
  description: string;
  cta: string;
  image?: { src: string; alt: string };
};

export const ministries: Ministry[] = [
  {
    slug: 'inner-healing',
    name: 'Inner Healing & Deliverance',
    description:
      'When old wounds or patterns weigh on you, start with a conversation. Our team can explain what personal prayer ministry involves. Healing Streams Encounter also offers teaching for those who want to grow in this ministry.',
    cta: 'Ask about ministry',
    image: {
      src: '/images/site/worship-room.webp',
      alt: 'The worship team and congregation together in the room at Wells Road',
    },
  },
  {
    slug: 'horizon-houses',
    name: 'Horizon Houses',
    description:
      'What starts on Sunday continues around tables in homes across our region. Horizon Houses are home gatherings where people open the Scriptures, pray and share life together during the week.',
    cta: 'Find a home gathering',
  },
  {
    slug: 'prayer',
    name: 'Prayer & intercession',
    description:
      'We make time to pray together for our families, our city and the nations. If you would like someone to pray with you personally, you can start with a prayer request.',
    cta: 'Ask about prayer',
  },
  {
    slug: 'discipleship',
    name: 'Discipleship & training',
    description:
      'People come from across the region to learn how to walk with God and minister to others. Ask us about current classes and training at the hub.',
    cta: 'Ask about training',
  },
];
