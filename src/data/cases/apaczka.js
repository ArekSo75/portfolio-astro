const BG = '#454D5F';
const dark = (...files) => ({ row: files, bg: BG, gap: '16px', gapMobile: '16px' });
const phones = (...files) => ({ ...dark(...files), width: '86%', pad: '1.8%' });

export const apaczka = {
  slug: 'apaczka',
  title: 'Apaczka',
  description: 'Technology platform redesign for Apaczka, Poland\'s leading parcel shipping service. Product design by Arek Sobczyk.',

  hero: {
    title: [
      { text: 'apaczka' },
      { text: 'smarter way', mute: true },
      { text: 'to ship', mute: true },
    ],
    intro: 'A technology platform for managing shipping processes',
    role: 'Product Design',
    year: '2024',
    cover: '00_hero.webp',
    coverParallax: true,
  },

  sections: [
    {
      label: 'Introduction',
      figLg: true,
      text: [
        'Apaczka.pl is Poland\'s leading logistics platform for parcel shipping and delivery management. Facing strong competition, demanding customers, and outdated technology, the company decided to <strong>rebuild the platform from the ground up</strong>: UX, UI, and development. The goal was a modern tool that meets user needs, supports business objectives, and eliminates years of technical debt.',
      ],
      facts: [
        ['My role', 'Product Design'],
        ['Agency', 'Move Closer'],
        ['Date', '2024'],
        ['Team', 'Wojtek Wawrzyniak, UX Design'],
      ],
      figures: [dark('01.webp')],
    },
    {
      label: 'Key Challenges',
      leads: [
        { lead: 'System complexity', text: 'Hundreds of screens, processes, and integrations.' },
        { lead: 'Outdated architecture', text: 'Difficult to maintain and scale.' },
        { lead: 'UX debt', text: 'Unintuitive user flows, years without optimization.' },
        { lead: 'New business models', text: 'Paid services in the PRO section needed a home.' },
      ],
      figures: [dark('10.webp')],
    },
    {
      label: 'Process',
      text: [
        'We started with a platform audit and competitor analysis. Then came <strong>strategic workshops with the Apaczka team</strong>: business requirements, technical constraints, and the legal framework of the shipping market.',
        'Based on these insights, we designed <strong>user flows, UX wireframes, and finally the full UI</strong> with a style guide. At this scale, close collaboration with key stakeholders from multiple departments was part of the daily routine.',
      ],
      figures: ['02.webp'],
    },
    {
      label: 'Dashboard',
      text: [
        'The old start page was just an order form. We replaced it with a dashboard displaying <strong>key data at a glance</strong>, so users see the most important information the moment they log in.',
      ],
      figures: [dark('03.webp')],
    },
    {
      label: 'Order Form',
      text: [
        'We redesigned the order form from scratch, splitting it into <strong>three zones: data entry, dynamic tips and notifications, and carrier offers</strong>. The process got faster and easier to follow.',
      ],
      figures: [
        dark('04-a.webp'),
        phones('04-b1.webp', '04-b2.webp'),
      ],
    },
    {
      label: 'Mobile',
      text: [
        '<strong>Full functionality on mobile.</strong> Rather than shrinking desktop screens, we redesigned many mechanisms specifically for smaller devices.',
      ],
      figures: [dark('05.webp')],
    },
    {
      label: 'Apaczka PRO',
      text: [
        'We completely rethought the premium section: <strong>packages instead of single services</strong>. We designed the purchase flows, dashboards, configuration pages, and the up- and cross-selling mechanisms around them.',
      ],
      figures: [
        dark('06-a.webp'),
        phones('06-b1.webp', '06-b2.webp'),
        dark('07-a1.webp', '07-a2.webp'),
        dark('07-b1.webp', '07-b2.webp'),
      ],
    },
    {
      label: 'Service configuration',
      text: [
        'Service configuration screens continue the PRO experience. <strong>A live preview in the right column shows users the effect of their input as they type.</strong>',
      ],
      figures: [dark('08.webp')],
    },
    {
      label: 'Complete shipping ecosystem',
      text: [
        'Beyond core shipping features, the platform covers the tools businesses need daily: help and support, user accounts, claims, invoices, integrations, imports, and contract management. <strong>Everything about shipping in one place.</strong>',
      ],
      figures: [
        dark('09-a.webp'),
        dark('09-b1.webp', '09-b2.webp'),
        dark('09-c.webp'),
      ],
    },
    {
      label: 'Design System',
      text: [
        'To keep hundreds of screens consistent, I built a <strong>design system</strong>: typography, color, components, and interaction patterns. It sped up development and made the platform easier to scale.',
      ],
      figures: [dark('11.webp')],
    },
    {
      label: 'Impact',
      last: true,
      text: [
        'The new Apaczka.pl <strong>works differently in every key flow</strong>. Users start from a dashboard instead of a form, order shipments in a clear three-zone process, manage everything from mobile, and buy PRO services as packages. The design system keeps it consistent across hundreds of screens and gives the platform room to grow.',
      ],
    },
  ],
};
