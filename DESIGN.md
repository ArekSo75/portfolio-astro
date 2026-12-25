# DESIGN.md — Portfolio Arka Sobczyka (Astro)

Jedno źródło prawdy dla wyglądu serwisu. Czytaj na starcie każdej sesji nad kodem.
Kod-poziom: kolory żyją w `src/styles/global.css` `:root`. Ten plik opisuje cały system (kolory, typografia, grid, komponenty, motion, responsywność), żeby HP, About i przyszłe podstrony (case studies, blog) trzymały jeden standard.

> Uzasadnienia decyzji (*dlaczego* tak): `super-brain/3-Projects/portfolio/decisions/`.

---

## 1. Kolory (`global.css :root`)

**Architektura dwuwarstwowa:** w `:root` definiujesz surowe prymitywy (Warstwa 1) i role semantyczne (Warstwa 2). **Komponenty i strony używają wyłącznie ról z Warstwy 2, nigdy prymitywów bezpośrednio.**

### Warstwa 1: Prymitywy
| Token | Hex | Uwaga |
|---|---|---|
| `--white` | `#FFFFFF` | biel |
| `--black` | `#000000` | czerń |
| `--gray-300` | `#AEB3BD` | jasny chłodny szary |
| `--gray-500` | `#7C8389` | średni chłodny szary (decyzja Arka 25.12.2026: wariant pośrodku między `#8B9298` a `#6E757B`) |
| `--lime` | `#BEE900` | limonka |

### Warstwa 2: Role semantyczne (używaj w kodzie)
| Rola | Prymityw | Gdzie używać | Kiedy unikać i dlaczego |
|---|---|---|---|
| `--bg-page` | `--white` (`#FFFFFF`) | tło strony, tło menu mobilnego, tło kółka kursora | nie używaj jako koloru tekstu na białym |
| `--text-primary` | `--black` (`#000000`) | tekst główny, fokus klawiatury, kulka eyebrow, podkreślenia linków, hamburger | brak |
| `--text-muted` | `--gray-500` (`#7C8389`, 3.84:1) | opisy drugorzędne: akapity case study, rola pod kaflem, opisy Experience i noty Education/Courses | nie używaj do głównego nagłówka ani CTA, gdzie potrzebny jest pełny kontrast `--text-primary` (decyzja Arka 25.12.2026: świadomie zostawiamy 3.84:1 zamiast 4.67:1 dla miększej hierarchii) |
| `--text-display-muted` | `--gray-300` (`#AEB3BD`, 2.10:1) | wyłącznie wyciszone słowa w wielkim H1 case study (`9.5vw` / `15.7vw`) | **nigdy do akapitów, opisów, notek ani małych nagłówków**, bo kontrast 2.10:1 jest za niski do czytania; do nich bierz `--text-muted` |
| `--border-subtle` | `--gray-300` (`#AEB3BD`) | linie podziału sekcji, wierszy Experience/Education, obramowania chipsów | **nigdy do tekstu poza wielkim H1** (do tekstu użyj `--text-muted` albo `--text-display-muted`) |
| `--accent-dot` | `--lime` (`#BEE900`) | kulka 12px przed tekstem w chipsach Skills/Industries | nie używaj jako tekstu na białym (za mały kontrast); tylko jako element graficzny |

**Kolory klienckie NIE są tokenami.** Tła kafelków case study (`#FF4B36` K2 Bank, `#EEF3F1` woshwosh) to marka klienta, żyją jako dane w `src/data/work.js` (pole `bgColor`), nie w `:root`.

---

## 1a. Skala odstępów (`global.css :root`)

Ósemkowa. **Używaj `var(--space-N)`, nie wpisuj px ręcznie** (jak style tekstowe). Tokeny: `--space-8/12/16/24/32/40/48/64/80/96/120/200`.

Wartości poza skalą (świadome wyjątki, zostają literalne): 20px (górny padding sekcji na mobile), 60px, oraz wnętrza chipsów (8/18, 10/28, 6/14) — chipsy do uporządkowania osobno.

Layout: `--nav-h: 76px` (wysokość sticky nav, do wzoru wysokości strefy hero `calc(Xvh - var(--nav-h))`).

Zaokrąglenia (decyzja Arka 25.12.2026: jeden system zamiast osobnego 4/6 px):
- `--fig-radius`: `8px` na komputerze, `4px` na telefonie (`<= 800px`) dla wszystkich prostokątnych zdjęć, kafelków, filmów i paneli.
- `--radius-pill`: `999px` (chipsy).
- `--radius-full`: `50%` (kulki, kółko kursora).

---

## 2. Typografia

**Font:** Geist z własnego pliku `public/fonts/Geist-Variable.woff2` (wersja zmienna, wszystkie wagi w jednym pliku, licencja OFL obok), wczytywany od razu w `<head>` (`preload`). Bez Google Fonts: nic nie idzie do Google, polskie znaki z pełnym kerningiem. Używane wagi 500 i 600. Domyślna **500**.

### Skala (desktop → mobile)
| Element | Desktop | Mobile | line-height |
|---|---|---|---|
| Hero headline (h1) | 4.78vw (~68.8px @1440) | 7.6vw | 1.0 |
| Tytuł sekcji / Contact | 55px | 36px | 60 / 40px |
| Statement, daty Experience, chipsy Skills, Send | 40px | 28px | 44 / 32px |
| Tekst bazowy: śródtytuły, listy, chipsy Industries, opisy | 20px | 20px | 28px |

### Tracking (letter-spacing): jedna jednostka (`em`), stopniowanie optyczne
- **Zawsze `em` (procent rozmiaru fontu), nigdy `px`.** Sztywne `px` nie skaluje się na telefonie i skleja litery.
- **Świadome stopniowanie optyczne** (im większy rozmiar liter, tym mocniejsze optyczne ściśnięcie; nie zrównuj wszystkiego do jednej wartości):
  - tekst 16-20px (`.t-body-20`, `.t-note-16`, `.t-eyebrow`): `-0.02em`
  - display 40-55px (`.t-display-40`, `.t-display-55`): `-0.03em`
  - hero `h1`, `.send`, stopka (`Contact`, `.email`): `-0.035em` (hero `h1` na mobile: `-0.03em`)
  - case study `h1` (`9.5vw`): `-0.045em` (na mobile `15.7vw`: `-0.03em`)

### Style tekstowe = klasy `.t-*` (odpowiednik stylów tekstowych z Figmy) — UŻYWAJ ICH
Jedno źródło prawdy w `global.css` (rozmiar + interlinia + tracking + waga, z mobile w środku). **Nie wpisuj liczb fontów ręcznie — nadawaj klasę w markupie.** To uniemożliwia rozjazd (np. pomyłkę trackingu).

| Klasa | Desktop | Mobile | Tracking | Gdzie |
|---|---|---|---|---|
| `.t-display-55` | 55/60 | 36/40 | -0.03em | tytuły sekcji (`.sec-title`) |
| `.t-display-40` | 40/44 | 28/32 | -0.03em | daty Experience, chipsy Skills, intro case study |
| `.t-body-20` | 20/28 | 20/28 | -0.02em | nav, section-head, podpisy, bio, opisy, Industries, role/rok |
| `.t-eyebrow` | 20/28 WERSALIKI | jak desktop | -0.02em | śródtytuły w szynie sekcji (Section.astro) |
| `.t-note-16` | 16/22 | 16/22 | -0.02em | małe noty (np. "Awarded to only...") |

- **Hero `h1`** (`vw`), **`.send`** i **stopka (`Contact`, `.email`)** żyją poza klasami `.t-*` (mają własne reguły w `global.css` z celowym trackingiem `-0.035em`; decyzja Arka 25.12.2026, nie zrównywać do `-0.03em`).
- Wyjątki per element (inny rozmiar mobile niż klasa) robi się dodatkową regułą scoped, np. chipsy Skills na mobile schodzą do 20px (`.tags-lg li` w `about.astro`).
- Bezpiecznik w resecie: `h1–h6 { font-size: inherit; font-weight: inherit; }` — nagłówki nie noszą domyślnych rozmiarów przeglądarki, typografią steruje klasa.

### Śródtytuł sekcji (rail label)
20px, **WERSALIKI**, kolor `--black`, z kulką przed tekstem: średnica `1em` (= wysokość fontu), kolor `--black`. W kodzie to `<h2>` (dla czytnika ekranu), wygląd nadaje klasa. Tytuły pod nim na About (`.sec-title`) są `<h3>`.

### Łamanie nagłówków
Tytuły sekcji About (`.sec-title`) i intro case study (`.case-intro`) mają `text-wrap: balance`: linie wyrównane, bez pojedynczego słowa na końcu. Liczba linii bez zmian. Pozostałe `h1`–`h3` mają `text-wrap: pretty` (łagodniejsze, nie rusza hero HP). `text-wrap: pretty` sam nie usuwał wdów w Chrome, stąd `balance` tam, gdzie były (szlif 19.12.2026).

---

## 3. Grid i layout

- **Wrap:** pełna szerokość, padding `0 32px` (mobile `0 16px`).
- **Strefa hero:** `85vh` (`calc(85vh - 76px)` na strefę nad "Selected work").
- **Grid sekcji (model 12 kolumn, tekst = 6/12):**
  - lewa szyna (śródtytuł) `40%` | kolumna treści `51.64%` | prawy margines `8.36%` (≈ **147px @1440**)
  - lewa krawędź treści pokrywa się z lewą krawędzią headline hero
  - mobile: jedna kolumna (śródtytuł nad treścią)
  - logotypy i inne treści sekcji dziedziczą prawy margines 147px
- **Odstępy:**
  - między sekcjami: **200px** (mobile 96px)
  - linia → śródtytuł: **40px**
  - case study: tekst sekcji → obrazek i okładka → pierwsza sekcja: **80px** na komputerze, we wszystkich case'ach (decyzja Arka 25.12.2026, wcześniej 48 i 40). Telefon bez zmian: tekst → obrazek 48px na ekranie (32 marginesu + 16 przerwy siatki). Wyjątek: Introduction (`figLg`) 200px na komputerze
  - tytuł 55px → content: **80px** (wyjątek Education & Courses: 24px)

---

## 4. Komponenty

### Chipsy (Skills / Industries)
Pigułka: `border 1px var(--border-subtle)`, `border-radius var(--radius-pill)`, padding ~`8px 18px` (Skills `10px 28px`).
Kulka przed tekstem: **12px**, `--accent-dot`.
Skills = font 40px, Industries = font 20px.

### Wiersz Experience
- firma + stanowisko: czarne, 20px
- opis: `--text-muted`, 20px (pod spodem)
- data: 40px czarna, dociągnięta w prawo
- divider 1px `--border-subtle` nad każdym wierszem
- **mobile:** układ jednokolumnowy, data wędruje na dół (firma/rola → opis → data, prawo)

### Wiersze Education / Courses
- tytuł: czarny 20px; wartość po prawej: czarna 20px; opis/nota: `--text-muted` 20px
- Education: opis pod lewą kolumną. Courses: nota pod prawą (dociągnięta w prawo)

### Rzędy obrazków (projekty)
- **naturalne proporcje, bez kadrowania**, `border-radius var(--fig-radius)` (8px desktop, 4px mobile)
- pod hero: 3 szt (mobile 2: Ania + Namoi), widoczne od razu (bez animacji reveal)
- nad stopką: 4 szt (mobile 2: Gallery + 3digits)

### Logotypy klientów
Jeden obraz, `max-width 800px`, w kolumnie treści.

### Standard linków
- bez podkreślenia (nav, social): linia rośnie lewo→prawo na hover
- z podkreśleniem (Send, email, link `Live` w faktach case study): sweep lewo→prawo, reverse na zjeździe. `Live` ma grubość i odstęp linii jak menu (1.5px, `-0.09em`), bo ma ten sam rozmiar tekstu; Send i email 2px
- `.brand` (logo) celowo bez animacji
- efekty hover tylko dla myszy (`@media (hover: hover)`), na telefonie podkreślenie nie zostaje po dotknięciu
- fokus z klawiatury: czarna ramka 2px, 4px odstępu (`:focus-visible`), przy kliknięciu myszą jej nie ma
- pole dotyku min. 44×44 px: hamburger i socjale (stopka, menu) mają niewidzialny obszar dotyku (`::before`), wygląd bez zmian
- bieżąca strona w nawigacji ma `aria-current="page"`

### Zdjęcia
- Każde `<img>` dostaje atrybuty z `imgAttrs(src, sizes)` (`src/lib/image.js`): wymiary z `src/data/images.json` i wersję na telefon (1400 px szerokości) z `public/assets/mobile/` dla plików szerszych niż 1400 px. Telefon pobiera mniejszy plik, komputer oryginał.
- Po dodaniu albo podmianie zdjęć uruchom `node scripts/images.mjs` (robi brakujące wersje i odświeża `images.json`). Bez tego zdjęcie działa, tylko bez mniejszej wersji i wymiarów.
- Zdjęcia poniżej pierwszego ekranu: `loading="lazy" decoding="async"`. Pierwsze zdjęcie strony (hero HP, zdjęcie About, okładka case) `fetchpriority="high"`, bez lazy.
- Okładka kafla to `<img class="tile-cover">` (object-fit cover), nie tło CSS, żeby ładowała się leniwie. Tak samo tło składaka w case (`.case-band-bg`, kadr `center 65%`).

---

## 5. Motion

- **Silnik:** Motion (motion.dev), ten sam co Framer. Wspólny EASE `[0.16, 1, 0.3, 1]`.
- **Hero, sekwencja otwierająca:** maska odkrywa obrazek od dołu → headline słowo po słowie → linki fade. Maska czeka na pierwsze zdjęcie (najwyżej 1,2 s). Headline startuje po 450 ms, gdy jest maska, po 100 ms bez niej (case study, 404).
- **Slajdy hero HP:** ruszają dopiero po wjeździe nagłówka i stoją, gdy hero jest poza ekranem albo karta w tle. Tempo bez zmian (700 ms + zanik 0,25 s).
- **Scroll reveal:** natywny IntersectionObserver, klasa `.reveal`. Rzędy obrazków NIE animowane.
- **Menu mobilne:** zamykanie to zanik 0,3 s (słowa nie znikają skokiem). Menu zamyka się samo przy szerokości powyżej 800 px (obrót telefonu). Otwarte: fokus na pierwszym linku, reszta strony wyłączona (`inert`), Esc zamyka i wraca na przycisk. Etykiety przycisku „Open menu” / „Close menu”.
- **Bez skryptu:** stany startowe (ukryty nagłówek, maska, „Send”, `.reveal`) działają tylko pod klasą `.js` na `<html>`. Skrypt w `<head>` zdejmuje `.js`, gdy główny skrypt się nie wczyta albo nie ruszy w 2,5 s (`main.js` ustawia `js-on`). Wtedy strona pokazuje się bez animacji.
- **Kółko pod kursorem na kafelkach HP** (`.cursor-badge`, tylko mysz): mechanika z MC www. Zewnętrzny element jedzie za kursorem, wewnętrzne kółko (`.cursor-badge-ball`, 144 px, białe) rośnie ze skali 0 do 1 w 0,35 s `cubic-bezier(0.33, 1, 0.68, 1)`, chowa się w 0,25 s, przy wciśnięciu skala 0,843 w 0,1 s. Co klatkę sprawdza, co leży pod kursorem, więc znika i pojawia się też przy przewijaniu bez ruchu myszy. Tekst z pola `badge` kafla. Przy `prefers-reduced-motion` samo pojawienie, bez skali.
- **Filmy w case study** (`video[data-autoplay]`): grają tylko na ekranie (IntersectionObserver w `main.js`, zapas 200 px), poza ekranem pauza. Pliki pod case: H.264, `yuv420p`, `+faststart`, bez dźwięku, pętla, plakat `.webp` z pierwszej klatki. Przy `prefers-reduced-motion` nie grają, zostaje plakat.
- Wszystko respektuje `prefers-reduced-motion`, także płynne przewijanie do kotwic.

---

## 6. Responsywność

- Breakpoint: **800px** (`@media (max-width: 800px)`).
- Kotwice (`.section`, `#work`) mają `scroll-margin-top: var(--nav-h)`: skok zatrzymuje się pod nawigacją, linia i etykieta sekcji widoczne.
- Mobile: marginesy 16px, grid sekcji 1-kolumnowy, nav → hamburger + pełnoekranowe menu.
- Skala fontów wg tabeli w sekcji 2 (55→36, 40→28, 20→20).

---

## 7. Do / Don't

- ✅ Mierz, nie zgaduj (pomiar żywej strony / Figmy). Patrz `[[Figma do Kodu - Workflow]]` w SB.
- ✅ Kolory tylko przez zmienne `--*`, zero hardkodów hex w komponentach.
- ✅ Tracking dużych fontów `-0.03em`, 20px `-0.02em`.
- ❌ Nie kadruj obrazków projektów (naturalne proporcje).
- ❌ Nie dawaj treści sekcji do prawej krawędzi (margines 147px).
- ❌ Nie mieszaj bibliotek animacji (Motion + natywny IO + CSS transitions, każde ma swoją rolę).

### Walidator systemu (Poziom 3 i 4)
Polecenie `npm run ds:check` (`scripts/ds-check.mjs`) czyta tokeny wprost z `src/styles/global.css :root` oraz zasady z `src/components/*.meta.js`, bez własnej listy reguł. Sprawdza cały kod i dane przed każdym buildem w CI:
- brak surowych kolorów hex poza `:root` (z wyjątkiem propu `bg` na `CasePanel`) i brak prymitywów zamiast ról semantycznych,
- brak nieznanych zmiennych CSS, brak `px` w `letter-spacing` i brak surowych `border-radius`,
- brak surowych `<section class="section">` poza `Section.astro` oraz brak `px` w `CasePanel` (`padY`, `padYMobile`, `gap`),
- limity liczbowe w `src/data/work.js` i `src/data/cases/*.js` oraz kompletność strony `/ds` (`src/pages/ds.astro`).

---

## 8. Pola danych i propsy komponentów

W kodzie nie ma komentarzy (decyzja Arka 26.11.2026). Opis pól, który wcześniej siedział w plikach, jest tutaj.

### Metadane komponentów (Poziom 2: zakazy i limity liczbowe)
Komponenty wielokrotnego użytku mają swoje pliki metadanych w `src/components/*.meta.js` (`aliases`, `replaces`, `whenNotToUse` z powodem i zamiennikiem, limity liczbowe oraz przykład z realnego kodu):
- `Tile.meta.js`: `badge` ≤ 18 znaków, `title` ≤ 24, `desc` ≤ 80, `role` ≤ 40.
- `Section.meta.js`: `label` ≤ 36 znaków; bez zagnieżdżania `Section` w `Section`.
- `CasePanel.meta.js`: od 1 do 8 obrazków; odstępy przez `var(--space-N)` albo `0`.

### Kafel pracy na HP (`src/data/work.js`)
Nowa praca = jeden wpis w tablicy, bez kopiowania HTML.
- `title`, `desc`, `role`, `year`: teksty pod miniaturą.
- `href`: dokąd prowadzi kafel. Wewnętrzny (`/case-study/<slug>`), zewnętrzny (`https://...`) albo brak (kafel nieklikalny).
- `external: true`: link zewnętrzny, otwiera nową kartę (`rel noopener`).
- `badge`: tekst w kółku pod kursorem („See Case”, „View on Behance”, „Soon...”).
- `wide: true`: kafel na pełną szerokość siatki.
- `media.cover`: plik tła, ścieżka od `/assets/` (np. `work/ania-kruk/cover.webp`).
- `media.bgColor`: jednolity kolor zamiast tła zdjęciowego (np. `#fb4a36`).
- `media.shot`: obiekt na wierzchu (np. `work/ania-kruk/ui.webp`).
- `media.ar`: proporcje pudełka (np. `1 / 1`). Brak = domyślne z CSS.
- `media.shotW`: szerokość obiektu (np. `90%`). Brak = 100%.
- `media.overlay`: czarna apla 0 do 1 między tłem a obiektem. Brak = 0.

`Tile.astro` ma trzy warianty: link wewnętrzny (`<a href>`), zewnętrzny (`<a target=_blank>`), nieklikalny (`<div>`).

### Case study (`src/data/cases/<slug>.js`)
Plik trzyma samą treść (tekst i lista obrazków). Układ robi szablon `src/pages/case-study/[slug].astro`. Nowy case: skopiuj `ania-kruk.js`, dopisz import i wpis w `src/data/cases/index.js`.

- `slug`: część adresu `/case-study/<slug>`. Musi pasować do folderu `/assets/work/<slug>/`.
- `title`: nazwa projektu (tytuł karty i alt obrazków).
- `description`: tekst do `<meta description>`.
- `hero.title`: nagłówek jako lista linii `{ text, mute? }`. `mute: true` = szary fragment. Linie łamane `<br>`, animacja maski (`main.js`) obsługuje szary fragment i `<br>`.
- `hero.intro`: duży opis (40px) na dole hero. `hero.introWidth`: własna max szerokość (domyślnie 620px). `hero.introNoWrap`: intro w jednej linii od 1200 px, węższy ekran łamie jak w innych case'ach (inaczej K2 wychodził poza ekran na 820–1199).
- `hero.role`, `hero.year`: rola i rok (nawias dokłada szablon). Na mobile ukryte, bo są w faktach Introduction.
- `hero.cover`: plik hero z `/assets/work/<slug>/case/`.
- `hero.coverParallax: true`: okładka w kadrze 16:9 przesuwa się wolniej niż strona, liczby z MC www (ruch ±8% wysokości obrazka, CSS `view-timeline`, skrypt w `main.js` tylko dla przeglądarek bez wsparcia). Plik wyższy niż kadr: 3840×3120. Przy `prefers-reduced-motion` stoi. Apaczka (Arek 25.12.2026).
- `hero.coverVideo`: film MP4 zamiast obrazka hero (np. `hero.mp4`). Plakat to plik `.webp` o tej samej nazwie (pierwsza klatka), z niego wymiary, więc strona nie skacze. Gra sam od wejścia, w pętli, bez dźwięku.
- `hero.coverBg`: kolor tła pod obrazkiem hero. Obrazek wtedy wyśrodkowany: `coverWidth` (domyślnie 80%), `coverMaxWidth` (górny limit). `coverPad`: tło nad i pod obrazkiem albo filmem, procent od szerokości (Move Closer: `10%`, jak figury), wtedy tło ma zaokrąglone rogi i ten sam układ na mobile.
- `hero.coverMobile`: `{ bg, pad }`, tylko telefon: tło w kolorze obrazka i dodatkowe miejsce nad i pod nim. Eris: 28px, razem z marginesem w pliku 48px (23.12.2026).
- `sections[]`: sekcje renderowane komponentem Section (`line=false`, `reveal=false`). Tekst sekcji opisuje obrazek, który leży POD nią.
  - `label`: śródtytuł sekcji (eyebrow).
  - `text[]`: akapity (szare). Pomiń, gdy sekcja ma `blocks`. `<strong>` w tekście = czarny kolor, waga bez zmian.
  - `blocks[]`: podbloki z czarnym śródtytułem `{ head, text }` (np. Project overview).
  - `leads[]`: akapit ciągły „Tytuł (czarny). Opis (szary)”. Kropkę po tytule dokłada szablon.
  - `facts[]`: blok faktów `[etykieta, wartość]` (Introduction). Dwie kolumny do lewej: etykiety (bez dwukropka) i opisy, 32px między nimi, też na telefonie (Arek 25.12.2026). Bez linii między wierszami (próba odrzucona przez Arka 25.12.2026).
  - `team[]`: ostatni wiersz bloku faktów „Team”, gdy osób jest kilka: nazwiska jedno pod drugim w kolumnie opisów. Wymaga `facts`.
  - `video`: ID filmu YouTube (np. `kPh6M4VOw6g`). Embed 16:9 na pełną szerokość w slocie `fig`.
  - `figLg`: duży odstęp tekst do obrazka (200 desktop, 96 mobile) zamiast 80 (Introduction).
  - `band`: figura = składak na pełną szerokość (tło `cover.webp` + apla + obiekt `ui.webp`).
  - `last`: ostatnia sekcja, bez dolnego odstępu 200. Ostatnia sekcja bez obrazka dostaje 80px do poprzedniego obrazka.
  - `figures[]`: obrazki pod tekstem, pliki z `/assets/work/<slug>/case/`:
    - `"nazwa.webp"`: pełna szerokość, 16px odstępu.
    - `"nazwa.mp4"`: film zamiast obrazka, wszędzie tam, gdzie obrazek (pełna szerokość, `{ src }`, komórka `row`). Plakat: `nazwa.webp` obok (pierwsza klatka, wymiary). Bez dźwięku, w pętli; ładuje się i gra dopiero przy ekranie, poza ekranem stoi.
    - `{ src, join: true }`: sklejony z figurą nad nim (0px). Konwencja nazw `nr_litera_numer` (np. `04_a_1/2/3`) = jeden ciąg bez przerw.
    - `{ src, width: "80%", widthMobile: "95%" }`: węższy obrazek, wyśrodkowany. `widthMobile` opcjonalne.
    - `{ src, bleed: true }`: na całą szerokość okna (poza marginesy), bez zaokrągleń.
    - `{ panel: "#EFF0ED", width: "80%", images: [...] }`: grupa obrazków na kolorowym tle (CasePanel, niżej).
    - `{ row: ["a.webp", "b.webp"], gap, gapMobile, width, widthMobile, bg, join }`: obrazki OBOK SIEBIE, równe kolumny, na mobile też obok siebie, tylko ciaśniej. `gap` (domyślnie 32px) działa w obu osiach: między obrazkami oraz nad i pod rzędem. `gapMobile` domyślnie 8px. `bg` = apla pod KAŻDYM obrazkiem osobno, więc przerwa między nimi zostaje widoczna. Kolor dobierz do tła wypalonego w pliku, wtedy styk jest niewidoczny (Apaczka i Eris: `#454D5F`, 16px między figurami, też na mobile). `width` = szerokość obrazka na jego apli, dziedziczy się na mobile. `join` = 0px do figury nad nim. `pad` / `padMobile` = tło nad i pod obrazkiem w komórce (np. rolki 9:16 albo jasne zrzuty na apli `#F2F2F2`, Move Closer: `64px` / `16px`). Rząd z jednym plikiem = obrazek albo film na apli pełnej szerokości. Rząd jako pierwsza figura sekcji nie dostaje odstępu nad sobą (tekst do figury zostaje 80/32). Konwencja Move Closer (21.12): każda figura na apli `#4F4F4F` (kolor tła z obrazków Ania Kruk), obrazek 80% szerokości apli, `pad: 10%` przy jednym pliku i `5%` przy dwóch (procent liczony od szerokości rzędu, więc margines wokół obrazka jest równy ze wszystkich stron), 16px między stykającymi się aplami, też na mobile. Film z telefonem (`mobile.mp4`) ma aplę i margines wypalone w pliku (1920×1248), więc stoi bez rzędu.

### Komponent Section (`src/components/Section.astro`)
Sekcja tekstowa: szyna etykiety + kolumna treści, wspólna dla About i case studies. Style w `global.css` (`.section*`).
- `label`: śródtytuł w szynie (WERSALIKI robi CSS), w kodzie `<h2>`.
- `id`: kotwica sekcji (About: `id="about"` dla „Learn more about me”).
- `line` (domyślnie true): linia na górze sekcji. About: true, case study: zwykle false.
- `last` (false): ostatnia sekcja, bez dolnego odstępu 200px.
- `reveal` (true): animacja pojawiania na scroll. false = elementy statyczne (case study).
- `figLg` (false): duży odstęp tekst do figury (200 desktop, 96 mobile) zamiast 80.
- `gapLg` (false): mobile, odstęp etykieta do treści 80px zamiast 16 (About: Education).
- `textOnly` (false): sam tekst, bez figury. Szablon case study ustawia go sam dla ostatniej sekcji bez obrazka.
- Treść przez `<slot/>`. Opcjonalny slot `fig`: obrazki na pełną szerokość pod tekstem, 80px od tekstu, 16px między obrazkami. Pusty slot nie zostawia kontenera, więc koniec case study ma równe 200px (mobile 96px) do „Next projects”.

### Komponent CasePanel (`src/components/CasePanel.astro`)
Grupa obrazków na kolorowym tle pełnej szerokości. Tło styka się z figurą nad nim na 0px.
- `width`: szerokość obrazka na desktopie (domyślnie 80%). `widthMobile`: inna na mobile (domyślnie = `width`). Idą zmiennymi CSS, żeby dało się je nadpisać na telefonie.
- `padY`: odstęp góra i dół tła (domyślnie 200 desktop, 96 mobile). `padY: 0` = tło widać tylko po bokach. `padYMobile`: osobny odstęp na mobile.
- `gap`: odstęp między obrazkami (domyślnie 80 desktop, 32 mobile). `gap: 0` = obrazki się stykają.

### Layout, stopka i 404
- `Layout.astro`: treść strony w `<main id="main">`. Prop `noindex` dodaje `<meta name="robots" content="noindex">` (strona 404). Ikona na ekran iPhone'a: `public/apple-touch-icon.png` (180×180, monogram AS na białym).
- Stopka: rok w „Copyright ©” liczony przy każdej publikacji (data budowania strony).
- `src/pages/404.astro`: strona 404 na szablonie strony (nawigacja, stopka, link do HP). Netlify pokazuje ją sama pod każdym błędnym adresem. Nagłówek „Page not found.”, link „Back to home” (akcept Arka 19.12.2026).
