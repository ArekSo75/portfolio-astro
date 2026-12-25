export const meta = {
  name: 'Tile',
  file: 'src/components/Tile.astro',
  aliases: ['card', 'project card', 'work card', 'kafel', 'kafelek'],
  replaces: ['.tile', 'a.tile', 'div.tile'],
  whenNotToUse: [
    {
      case: 'Obrazek wewnątrz case study',
      why: 'Tile ma stały podpis (tytuł, opis, rola, rok) i kółko pod kursorem',
      instead: 'figures[] w src/data/cases/<slug>.js albo CasePanel',
    },
    {
      case: 'Link zewnętrzny bez adresu href',
      why: 'external: true wymaga poprawnego href, inaczej kafelek staje się nieklikalnym divem',
      instead: 'pomiń external albo podaj pełny adres w href',
    },
    {
      case: 'Karta informacyjna bez projektu',
      why: 'Tile jest powiązany ze strukturą danych work.js i kółkiem kursora',
      instead: 'Section.astro z własną treścią w slocie',
    },
  ],
  limits: {
    maxBadgeChars: 18,
    maxTitleChars: 24,
    maxDescChars: 80,
    maxRoleChars: 40,
  },
  example: '<Tile item={work[0]} />',
};
