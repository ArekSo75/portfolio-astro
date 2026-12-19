# DESIGN.md — Portfolio Arka Sobczyka (Astro)

Jedno źródło prawdy dla wyglądu serwisu. Czytaj na starcie każdej sesji nad kodem.
Kod-poziom: kolory żyją w `src/styles/global.css` `:root`. Ten plik opisuje cały system (kolory, typografia, grid, komponenty, motion, responsywność), żeby HP, About i przyszłe podstrony (case studies, blog) trzymały jeden standard.

> Uzasadnienia decyzji (*dlaczego* tak): `super-brain/3-Projects/portfolio/decisions/`.

---

## 1. Kolory (`global.css :root`)

**Zasada nazewnictwa:** nazwa mówi CZYM kolor jest (primityw), nie do czego akurat służy. Szarości na skali (wyższy numer = ciemniejszy). Biały tekst = `--white`, nigdy `--bg`.

| Token | Hex | Gdzie używane |
|---|---|---|
| `--white` | `#FFFFFF` | tło strony, tło menu, tło kółka kursora |
| `--black` | `#000000` | tekst główny, kulki, podkreślenia |
| `--gray-300` | `#AEB3BD` | linie / dividery / stroke chipsów |
| `--gray-500` | `#8B9298` | przygaszony tekst: opisy, role, rok |
| `--lime` | `#BEE900` | kulka przed tekstem w chipsach Skills/Industries |

**Kolory klienckie NIE są tokenami.** Tła kafelków case study (`#FF4B36` K2 Bank, `#EEF3F1` woshwosh) to marka klienta, żyją jako dane w `src/data/work.js` (pole `bgColor`), nie w `:root`.

---

## 1a. Skala odstępów (`global.css :root`)

Ósemkowa. **Używaj `var(--space-N)`, nie wpisuj px ręcznie** (jak style tekstowe). Tokeny: `--space-8/12/16/24/32/40/48/64/80/96/120/200`.

Wartości poza skalą (świadome wyjątki, zostają literalne): 20px (górny padding sekcji na mobile), 60px, oraz wnętrza chipsów (8/18, 10/28, 6/14) — chipsy do uporządkowania osobno.

Layout: `--nav-h: 76px` (wysokość sticky nav, do wzoru wysokości strefy hero `calc(Xvh - var(--nav-h))`).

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

### Tracking (letter-spacing) — STANDARD
- **Duże fonty (display): `-0.03em`** — tytuły sekcji 55, statementy/daty/Skills 40
- **Tekst 20px: `-0.02em`** — minimalnie ciaśniej, żeby nie odstawał
- Reguła: jedna wartość proporcjonalna (em), skaluje się sama desktop→mobile

> Wyjątek (legacy, `global.css`, wspólne z HP): **hero h1, Send, stopka Contact/email** mają `-0.035em` / `-1.9px`. Są odrobinę ciaśniejsze. Docelowo do zrównania z `-0.03em` przy rewizji HP. Arek świadomie zostawił je na teraz.

### Style tekstowe = klasy `.t-*` (odpowiednik stylów tekstowych z Figmy) — UŻYWAJ ICH
Jedno źródło prawdy w `global.css` (rozmiar + interlinia + tracking + waga, z mobile w środku). **Nie wpisuj liczb fontów ręcznie — nadawaj klasę w markupie.** To uniemożliwia rozjazd (np. pomyłkę trackingu).

| Klasa | Desktop | Mobile | Tracking | Gdzie |
|---|---|---|---|---|
| `.t-display-55` | 55/60 | 36/40 | -0.03em | tytuły sekcji (`.sec-title`) |
| `.t-display-40` | 40/44 | 28/32 | -0.03em | daty Experience, chipsy Skills, intro case study |
| `.t-body-20` | 20/28 | 20/28 | -0.02em | nav, section-head, podpisy, bio, opisy, Industries, role/rok |
| `.t-eyebrow` | 20/28 WERSALIKI | jak desktop | -0.02em | śródtytuły w szynie sekcji (Section.astro) |
| `.t-note-16` | 16/22 | 16/22 | -0.02em | małe noty (np. "Awarded to only...") |

- **Hero h1** (vw-based, legacy -0.035em) i **Send / stopka** zostają poza systemem klas (patrz wyjątek wyżej) — mają własne reguły w `global.css`.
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
  - tytuł 55px → content: **80px** (wyjątek Education & Courses: 24px)

---

## 4. Komponenty

### Chipsy (Skills / Industries)
Pigułka: `border 1px var(--line)`, `border-radius 999px`, padding ~`8px 18px` (Skills `10px 28px`).
Kulka przed tekstem: **12px**, `#BEE900`.
Skills = font 40px, Industries = font 20px.

### Wiersz Experience
- firma + stanowisko: czarne, 20px
- opis: `--muted`, 20px (pod spodem)
- data: 40px czarna, dociągnięta w prawo
- divider 1px `--line` nad każdym wierszem
- **mobile:** układ jednokolumnowy, data wędruje na dół (firma/rola → opis → data, prawo)

### Wiersze Education / Courses
- tytuł: czarny 20px; wartość po prawej: czarna 20px; opis/nota: `--muted` 20px
- Education: opis pod lewą kolumną. Courses: nota pod prawą (dociągnięta w prawo)

### Rzędy obrazków (projekty)
- **naturalne proporcje, bez kadrowania**, `border-radius 6px`
- pod hero: 3 szt (mobile 2: Ania + Namoi), widoczne od razu (bez animacji reveal)
- nad stopką: 4 szt (mobile 2: Gallery + 3digits)

### Logotypy klientów
Jeden obraz, `max-width 800px`, w kolumnie treści.

### Standard linków
- bez podkreślenia (nav, social): linia rośnie lewo→prawo na hover
- z podkreśleniem (Send, email): sweep lewo→prawo, reverse na zjeździe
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

---

## 8. Pola danych i propsy komponentów

W kodzie nie ma komentarzy (decyzja Arka 26.11.2026). Opis pól, który wcześniej siedział w plikach, jest tutaj.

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
- `hero.coverBg`: kolor tła pod obrazkiem hero. Obrazek wtedy wyśrodkowany: `coverWidth` (domyślnie 80%), `coverMaxWidth` (górny limit).
- `sections[]`: sekcje renderowane komponentem Section (`line=false`, `reveal=false`). Tekst sekcji opisuje obrazek, który leży POD nią.
  - `label`: śródtytuł sekcji (eyebrow).
  - `text[]`: akapity (szare). Pomiń, gdy sekcja ma `blocks`. `<strong>` w tekście = czarny kolor, waga bez zmian.
  - `blocks[]`: podbloki z czarnym śródtytułem `{ head, text }` (np. Project overview).
  - `leads[]`: akapit ciągły „Tytuł (czarny). Opis (szary)”. Kropkę po tytule dokłada szablon.
  - `facts[]`: blok faktów `[etykieta, wartość]` (Introduction).
  - `team[]`: blok „Team:”, etykieta w osobnej linii, nazwiska pod spodem (Introduction).
  - `video`: ID filmu YouTube (np. `kPh6M4VOw6g`). Embed 16:9 na pełną szerokość w slocie `fig`.
  - `figLg`: duży odstęp tekst do obrazka (200 desktop, 96 mobile) zamiast 48 (Introduction).
  - `band`: figura = składak na pełną szerokość (tło `cover.webp` + apla + obiekt `ui.webp`).
  - `last`: ostatnia sekcja, bez dolnego odstępu 200. Ostatnia sekcja bez obrazka dostaje 80px do poprzedniego obrazka.
  - `figures[]`: obrazki pod tekstem, pliki z `/assets/work/<slug>/case/`:
    - `"nazwa.webp"`: pełna szerokość, 16px odstępu.
    - `{ src, join: true }`: sklejony z figurą nad nim (0px). Konwencja nazw `nr_litera_numer` (np. `04_a_1/2/3`) = jeden ciąg bez przerw.
    - `{ src, width: "80%", widthMobile: "95%" }`: węższy obrazek, wyśrodkowany. `widthMobile` opcjonalne.
    - `{ src, bleed: true }`: na całą szerokość okna (poza marginesy), bez zaokrągleń.
    - `{ panel: "#EFF0ED", width: "80%", images: [...] }`: grupa obrazków na kolorowym tle (CasePanel, niżej).
    - `{ row: ["a.webp", "b.webp"], gap, gapMobile, width, widthMobile, bg, join }`: obrazki OBOK SIEBIE, równe kolumny, na mobile też obok siebie, tylko ciaśniej. `gap` (domyślnie 32px) działa w obu osiach: między obrazkami oraz nad i pod rzędem. `gapMobile` domyślnie 8px. `bg` = apla pod KAŻDYM obrazkiem osobno, więc przerwa między nimi zostaje widoczna. Kolor dobierz do tła wypalonego w pliku, wtedy styk jest niewidoczny (Apaczka: `#F2F2F2`). `width` = szerokość obrazka na jego apli, dziedziczy się na mobile. `join` = 0px do figury nad nim.

### Komponent Section (`src/components/Section.astro`)
Sekcja tekstowa: szyna etykiety + kolumna treści, wspólna dla About i case studies. Style w `global.css` (`.section*`).
- `label`: śródtytuł w szynie (WERSALIKI robi CSS), w kodzie `<h2>`.
- `id`: kotwica sekcji (About: `id="about"` dla „Learn more about me”).
- `line` (domyślnie true): linia na górze sekcji. About: true, case study: zwykle false.
- `last` (false): ostatnia sekcja, bez dolnego odstępu 200px.
- `reveal` (true): animacja pojawiania na scroll. false = elementy statyczne (case study).
- `figLg` (false): duży odstęp tekst do figury (200 desktop, 96 mobile) zamiast 48.
- `gapLg` (false): mobile, odstęp etykieta do treści 80px zamiast 16 (About: Education).
- `textOnly` (false): sam tekst, bez figury. Szablon case study ustawia go sam dla ostatniej sekcji bez obrazka.
- Treść przez `<slot/>`. Opcjonalny slot `fig`: obrazki na pełną szerokość pod tekstem, 48px od tekstu, 16px między obrazkami. Pusty slot nie zostawia kontenera, więc koniec case study ma równe 200px (mobile 96px) do „Next projects”.

### Komponent CasePanel (`src/components/CasePanel.astro`)
Grupa obrazków na kolorowym tle pełnej szerokości. Tło styka się z figurą nad nim na 0px.
- `width`: szerokość obrazka na desktopie (domyślnie 80%). `widthMobile`: inna na mobile (domyślnie = `width`). Idą zmiennymi CSS, żeby dało się je nadpisać na telefonie.
- `padY`: odstęp góra i dół tła (domyślnie 200 desktop, 96 mobile). `padY: 0` = tło widać tylko po bokach. `padYMobile`: osobny odstęp na mobile.
- `gap`: odstęp między obrazkami (domyślnie 80 desktop, 32 mobile). `gap: 0` = obrazki się stykają.

### Layout, stopka i 404
- `Layout.astro`: treść strony w `<main id="main">`. Prop `noindex` dodaje `<meta name="robots" content="noindex">` (strona 404). Ikona na ekran iPhone'a: `public/apple-touch-icon.png` (180×180, monogram AS na białym).
- Stopka: rok w „Copyright ©” liczony przy każdej publikacji (data budowania strony).
- `src/pages/404.astro`: strona 404 na szablonie strony (nawigacja, stopka, link do HP). Netlify pokazuje ją sama pod każdym błędnym adresem. Nagłówek „Page not found.”, link „Back to home” (akcept Arka 19.12.2026).
