export const meta = {
  name: 'CasePanel',
  file: 'src/components/CasePanel.astro',
  aliases: ['panel', 'image group', 'apla', 'case gallery'],
  replaces: ['div.case-panel'],
  whenNotToUse: [
    {
      case: 'Sekcje na stronie głównej lub About',
      why: 'Komponent należy wyłącznie do slota fig w szablonie case study',
      instead: 'Tile.astro albo rzędy .hero-row / .foot-row',
    },
    {
      case: 'Surowe piksele w padY lub gap poza 0',
      why: 'Łamią skalę odstępów --space-*',
      instead: 'tokeny var(--space-N) albo 0',
    },
  ],
  limits: {
    minImages: 1,
    maxImages: 8,
  },
  example: '<CasePanel bg="#EFF0ED" width="80%" base="/assets/work/k2-bank" images={[\'01.webp\', \'02.webp\']} alt="K2 Bank" />',
};
