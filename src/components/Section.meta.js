export const meta = {
  name: 'Section',
  file: 'src/components/Section.astro',
  aliases: ['section', 'sekcja', 'text section', 'rail section'],
  replaces: ['section.section'],
  whenNotToUse: [
    {
      case: 'Sekcja hero na górze strony',
      why: 'Hero używa osobnego układu .topzone + .hero bez lewej szyny etykiety',
      instead: 'układ .topzone > .hero z index.astro albo about.astro',
    },
    {
      case: 'Stopka albo nawigacja',
      why: 'To globalne elementy szkieletu renderowane raz w Layout.astro',
      instead: 'Layout.astro (Nav.astro, Footer.astro)',
    },
    {
      case: 'Zagnieżdżona Section wewnątrz innej Section',
      why: 'Rozbija siatkę 3-kolumnową 40% / 51.64% / 8.36% i ściska kolumnę treści',
      instead: 'kolejna Section jako rodzeństwo albo podbloki w slocie',
    },
    {
      case: 'Linia na górze w środku case study',
      why: 'W case study sekcje nie mają górnych linii; linię dostaje dopiero Next projects',
      instead: 'Section z line={false}',
    },
  ],
  limits: {
    maxLabelChars: 36,
  },
  example: '<Section label="About" id="about"><p class="t-body-20">...</p></Section>',
};
