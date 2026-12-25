# WIRED v2 · Signal Issue — Mobile Design Specification

> An independent design-language study, inspired by WIRED. It does not reproduce the trademarked wordmark, commercial typefaces, or official photography; it distills only the structure and temperament, and ships with system and open-source fonts.
> Intended for: Chinese-language phone apps with no hero imagery, built primarily from text and data streams (validated against a sample app that ranks trending products).

## 0. Soul (in one sentence)

**A circuit diagram pulled apart on the page: white type pushed to its limit on pure black, every piece of information a numbered signal, and only a genuine anomaly lit by a single drop of fluorescent red.**

Three things you would recognize with the logo covered:
1. **Inversion Block** — the cut-up rhythm of the WIRED wordmark, alternating "black type on a white block / white type on a black block." Translated into components: keywords, selected states, and primary actions are always "a flush, solid white block + black type," set side by side with white-on-black text to form an alternating positive/negative image.
2. **Mono Kicker** — machine-readable metadata: uppercase monospace, open tracking, bracketed index numbers, and slash separators: `[01] / GOOGLE PLAY / DAILY INSTALLS`. The kicker in WIRED Mono on the official site is exactly this: 11–13px, uppercase, tracking 0.04–0.08em.
3. **Compressed Numerals** — the tall, narrow, heavy headlines of WIRED Display, with line height 0.875–1.05 and negative tracking. Numerals are the cover art of this "issue."

## 1. Color

| Token | Hex | Role |
|---|---|---|
| `ink.bg` | `#000000` | Ground: pure black — no near-black, no noise. On OLED it is simply "a screen that is switched off" |
| `ink.panel` | `#111111` | Surface: used very sparingly, only for input fields and chart troughs |
| `ink.text` | `#FFFFFF` | Type: headlines, numerals, inversion-block fills |
| `ink.dim` | `#8A8A8A` | Secondary: metadata, captions, unselected states (the official site's c2 `#757575`, lifted for black backgrounds) |
| `ink.rule` | `#2E2E2E` | Hairline, 1px (the official site's a2 `#333`) |
| `signal` | `#FF2A12` | The only accent, "fluorescent signal red": the official site's e2 `#EB0000`, lifted to day-glo on black; in Chinese-language contexts, red = up |

Rules:
- The whole screen holds only black, white, two grays, and one red. **Red area ≤ 3%**, reserved for "anomalies" (a multiplier, the single peak bar, an unread dot).
- No gradients, no shadows, no frosted glass, no rounded cards. Hierarchy comes only from inversion, type size, and hairlines.
- App icons (third-party color artwork) are always **desaturated + contrast-boosted** and printed as "black-and-white halftone"; color survives only on the main icon of the detail page — this issue is printed in a single color.

## 2. Typography

| Role | Reference character | iOS implementation | Open-source alternative |
|---|---|---|---|
| Display numerals / Latin | WIRED Display (tall, narrow, heavy) | SF Pro `.black` + `.fontWidth(.compressed)` | Anton / Oswald 700 / Barlow Condensed 800 |
| Chinese headlines | Heavy, square, tight | PingFang SC Semibold/Heavy, tracking -0.02em | Source Han Sans Heavy |
| Mono metadata | WIRED Mono | SF Mono (`.monospaced`), uppercase, tracking +0.08em | JetBrains Mono / IBM Plex Mono |
| Body | Breve Text (serif) | Chinese body copy in PingFang Regular, line height 1.55; serif is kept only for small Latin/numeric notes (New York) | Source Han Serif |

Type scale (pt): `mono 10/11/12` · `body 15` · `lede 17` · `h2 22` · `h1 30–34` · `numeral 56 / 96 / 140`.
Numerals always use tabular figures (`.monospacedDigit()`).

## 3. Grid and Rules

- Margins 20pt; 4 columns inside, 12pt gutters. Every section is divided by a **full-width 1px hairline**, never wrapped in a card.
- Each section carries a Mono index `[01]` at top left and a Mono label at top right; this is "table-of-contents" reading.
- Intersections may carry a **registration cross `+`** (the printer's alignment mark) as decoration, at most 2 per screen.

## 4. Signature Components

1. **Inversion Masthead**: the app name is cut into one block per character — odd characters black on white, even characters white on black — with the blocks butted together seamlessly, 44pt tall. It appears exactly once, at the top of the home screen.
2. **Mono Kicker**: `[NN] / SOURCE / LABEL`, in the dim color; the selected or keyword segment becomes an inversion block.
3. **Signal Numeral**: `×489` in compressed heavy black at 96pt+; the multiplier takes signal red, everything else white.
4. **Data Strip**: the series is drawn as equal-width vertical bars, bar width = column width / n, 2pt gaps; ordinary bars dim gray, the peak bar signal red; a Mono scale `D-13 … D0` runs beneath.
5. **Index Row**: `index (compressed numeral, 28pt) | desaturated icon, 32 square | title + kicker | multiplier at right`, with hairlines between rows.
6. **Inverted CTA**: a solid white rectangle, black type, square corners, height 52, with `→` at the right.
7. **Tab Bar**: three Mono segments at the bottom; the selected segment is an inversion block; no icons.

## 5. Screens

- **boards**: masthead (a Mono line with date / weekday / day N + the Inversion Masthead) → segmented Mono row (selected segment inverted) → lead story: the item with the day's largest multiplier, as Signal Numeral + Data Strip → list of Index Rows (sorted by multiplier).
- **detail** (`feed[0]`): kicker row → large Chinese headline → the "3 → 31 ×10" data area + Data Strip → two sections, `[A] WHY IT ROSE` and `[B] WHAT IT IS` → release date in Mono → Inverted CTA at the bottom, "Ask AI: can I copy this playbook? →".
- **ask**: giant three-line headline (askHeadline) → askSub in dim → three numbered suggestions (Index Row syntax) → input bar at the bottom: hairline frame + blinking block cursor `▌` + inverted send square.
- **me**: large "Me" title → inverted sign-in block (the primary action) → settings as Index Rows → a colophon in the style of a copyright page (footer).

## 6. Don'ts

- No stacked rounded cards, no color gradients, no emoji, no color-filled SF Symbols.
- Do not use red on buttons or brand decoration — red is data, not decoration.
- Do not hard-code the official "WIRED" wordmark or any official imagery.

## 7. Revision Log

Revisions made after each round of on-device review are recorded from §8 onward; **rules from §8 onward take precedence over same-named clauses in §1–§6**.

## 8. Revisions After the First Device Review (v2)

Critique (first-round device screenshots):
- **The selected tab block leaks into the Home indicator**: the white block runs all the way to the bottom of the screen like a snapped white column — on iOS 26, `background(Color)` swallows the safe area by default. A fatal flaw.
- **Chinese text set in Mono is a disaster**: a Chinese-format date, a daily-installs label reading `6 → 2,935`, and a "phone number + verification code" label are all blown apart into full-width gaps by the monospace font. They look like garbled text, nothing like "machine-readable."
- **The Data Strip is flattened by its spike**: one list item shows 13 days of identical short gray lines followed by a single red bar — that is not data, it is an exclamation mark. On the detail page, the peak highlight lands on the first 31 rather than on D0.
- **The lower half of the ask and me screens is dead black**: a third of the screen is empty, like an unfinished settings page; nothing there makes anyone want to take a screenshot.
- **Red is over budget**: the ×489 on the home screen fills nearly 10% of the screen with red — striking, but it turns red from "signal" into "poster" and contradicts the ≤3% rule in §1.
- **The full-color, white-background icon on the detail page is the brightest block on screen**; it competes with the white CTA for primacy and breaks the single-color printing.
- The masthead blocks do not fill the column, leaving "6 SIGNALS" floating at the right and the composition slack; there is too much space between the lead story and the list, so the first screen shows only 2 rows.

Revised rules (v2):
1. **Mono sets ASCII only**: numerals, Latin, and symbols go in SF Mono; Chinese labels are always PingFang 11–12 Semibold + tracking 0.06em. For mixed strings, split them into two concatenated Text views.
2. **Inversion blocks stay out of the safe area**: every inverted background uses the form `background(Rectangle().fill(...))`; the Tab Bar is 48 tall, and the selected block stays inside the bar.
3. **Logarithmic Data Strip**: bar height = `log1p(v)/log1p(max)`, so flat stretches still show relief; highlight the **last** peak (D0 preferred); label the top of the peak bar with its value in Mono.
4. **The red budget becomes "one signal per screen"**: each screen is allowed a single red subject (lead multiplier / detail multiplier / input cursor / unread dot), plus the Data Strip peak. The lead multiplier on the home screen drops to 112pt.
5. **Full-column masthead**: 5 character blocks split the full width equally (each block = (W-40)/5), height 68, type 42 Heavy; a dateline mixing Mono and Chinese follows immediately beneath. This is the strongest brand moment in the entire app and appears only once, on the home screen.
6. **Numbers in body copy are signals**: numeric strings in the why/what body text (`11-22`, `432`, `₩4,400`) are automatically reset in SF Mono Semibold white, while the surrounding Chinese text drops one step in brightness (#D0D0D0) — experimental typesetting for "numbers as evidence."
7. **Icons printed as halftone**: list icons use `grayscale + contrast 1.5`, plus a 1px `#2E2E2E` stroke; the detail page's main icon is desaturated too, at 40pt, and no longer has the privilege of color.
8. **Empty space must be filled with data**: beneath the ask screen sits a giant compressed "3000+" as a layout anchor for the scale of the corpus; the bottom of the me screen carries a Colophon — a 2×2 hairline grid of publication data (VOL / signal count / product library / version).

## 9. Revisions After the Second Device Review (v3, Final Rules)

Critique (second-round device screenshots):
- **Desaturated white-background icons turn into "blank tiles"**: several list icons are nearly solid white squares, brighter on black than the inversion blocks themselves, stealing the meaning "inversion = key"; the main icon on the detail page looks like an image that failed to load.
- **The Colophon cells on the me screen are stretched into giant empty boxes**: the vertical hairlines are infinitely tall Rectangles that pull the 2×2 grid to 400pt high, with content filling only 1/4 — a layout bug that also turns the "copyright page" into an "empty room."
- **The "3000+" on the ask screen presses against the input field**: the two are jammed together with no breathing room, and there is still a meaningless gap above the giant numeral.
- **The ask headline lacks a brand moment**: three lines of white type carry weight, but anyone could do that; it leaves unused the strongest weapon this issue has — inversion.
- Home-screen lead Data Strip: 13 equal-height gray blocks on the flat stretch read as a progress bar, not as "13 days of silence."
- The spec calls for the registration cross `+`, yet not one appears on screen — use it or delete it.

Revised rules (v3):
1. **Negative Print icons**: `grayscale → colorInvert → contrast 1.3`, so white-background icons become white lines on black and dissolve into the page; plus a 1px `#2E2E2E` frame. No exceptions anywhere in the app. Negative print + inversion blocks = one positive, one negative, which is precisely the alternating logic of the WIRED wordmark.
2. **One inverted line**: each screen may set **one** entire headline line as an inversion block (the "Just ask." line on the ask screen, "Sign in" on the me screen). This is a higher order of emphasis than red — red is for data, inversion is for attitude.
3. **Draw flat stretches as tick marks**: days in the Data Strip below 10% of the peak are drawn as 2pt-high ticks (dim); only days with real movement grow into bars; the peak is a red bar + a Mono value on top. "Silence" and "eruption" must differ in form.
4. **Grids must have a fixed height**: any grid row with vertical hairlines uses `fixedSize(vertical)`, so the rule height follows the content.
5. **Signal Spectrum**: the top of the Colophon on the me screen carries a horizontal spectrum of "today's 6 signals" — one vertical bar per signal, height = log(multiplier), with the multiplier beneath in compressed numerals and the tallest in red. It turns the copyright page into the fingerprint of that day's issue.
6. **Registration crosses**: they appear only at the four corners of the data area on the detail page (dim, 9pt Mono `+`), marking "this is the measured region." Nowhere else.
7. Keep ≥ 16pt between a giant numeral and adjacent controls; the giant numeral (`3000+`) is a layout anchor only, in color `#292929`, and is not meant to be read.

## 10. Final Revisions After the Third Device Review (v3.1)

Critique (third-round first capture):
- Negative Print icons hold up: white-background icons become white lines on black and alternate positive/negative with the inversion blocks; only an icon that is dark to begin with inverts into a light gray block — an acceptable, genuine exception that gets no special case.
- The inverted "Just ask." line is the most WIRED moment in the entire app; the "3000+" and the input field finally have room to breathe.
- **The me screen overflows**: the Colophon + Signal Spectrum push the page out of the safe area, driving the kicker up against the status bar and leaving the Tab Bar about 20pt lower than on the other three screens — the Tab Bar must align across all four screens as strictly as a printed type area.

Revised rules (v3.1):
1. **Type-area budget**: on non-scrolling screens (ask / me), total content height ≤ available height − 16pt; when over, compress the "large title" and the "giant numeral" first, and never the body copy or touch rows. The "Me" title goes 56→48, Colophon numerals 40→32, Signal Spectrum height 100→84.
2. The Tab Bar's y-coordinate must be identical on all four screens — at acceptance, overlay the 4 screenshots and compare the bottom edge.
