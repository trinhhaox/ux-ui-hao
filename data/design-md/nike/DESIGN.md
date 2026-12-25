# Nike v2 · Mobile Design Language (Final)

> An independent design language study, inspired by Nike. It uses no Nike trademarks (the Swoosh, the wordmark, the slogan verbatim), bundles no commercial fonts, and uses no official photography.
> Intended for: apps with no promotional imagery, only text and numbers (leaderboards, growth data, AI Q&A).

## 0 In One Sentence

**Publish every data point as if it were a race result**: a black field, condensed bold numerals that fill the full line, one Volt poster, one shoebox label. Everything else gives way.

## 1 What Stays Recognizable with the Logo Covered (The Soul List)

1. **Numerals fill the full line (fit-to-width).** On Nike posters and on the results screen of its running app, a single number or word pushes out to both edges of the content area. The hero numeral's font size is computed from "text width = content width", not picked as an arbitrary pt value. It is always shown in full: never truncated, never overlapping other text.
2. **Only one full-bleed Volt block in the entire app.** On the leaderboard's first screen, the first-place entry becomes a full-bleed Volt (fluorescent yellow-green) poster block set entirely in black type. On every other screen, Volt touches exactly one spot (today's bar, the send button, a single arrow). This is the feel of a Nike running campaign poster, not neon decoration.
3. **The shoebox label.** Key specs are set on light label stock: thin black rules divide the cells, small bilingual captions sit beside large condensed numerals, and the bottom carries a barcode plus the real id string (the barcode is computed from the id and is decorative). This is the most recognizable graphic object in Nike's physical packaging.
4. **Shoebox orange appears only on the shoebox.** The sign-in block on the profile screen is one end of a shoebox: a lid strip, a box body, and a label. It is not an orange card.
5. **Splits.** A time series is drawn as 14 vertical bars side by side (total height ≤ 120pt), each with a condensed value above and `D1…D14` below; the last bar is Volt. The earlier horizontal version, one row per bar, ran too long and pushed the body copy off the first screen. It has been retired.
6. **One hero numeral per screen, and it must be real data.** Leaderboard = the first-place multiplier; detail = start → today; ask = the number of products researched (the 3000 from `askSub`); profile = no numeral, the hero is the shoebox.
7. **Pill buttons, one word.** Solid, fully rounded, height 52.
8. **Square means square.** App icons have zero corner radius, like the square product images on the brand's website; only buttons and the input bar are pills.

## 2 Color

| token | Value | Usage |
|---|---|---|
| canvas | `#000000` | Global background |
| surface | `#161616` | Input bar |
| line | `#2A2A2A` | Dividers, 0.5pt |
| ink | `#FFFFFF` | Primary text, hero numerals |
| ink-2 | `#9E9EA0` | Secondary text |
| ink-3 | `#6B6B6E` | Captions, ranks other than first place |
| volt | `#D4FF00` | Full-bleed leaderboard poster block; one spot per screen elsewhere |
| box-orange | `#F26B1D` / lid `#E25C12` | Shoebox only |
| label | `#F4F4F2` | Label stock |

Dark-first (`preferredColorScheme(.dark)`).

## 3 Typography

- **Hero numerals**: Futura Condensed ExtraBold (ships with iOS; open-source alternatives are Barlow Condensed ExtraBold / Oswald Bold). Font size is computed fit-to-width; use UIFont's ascender / capHeight / descender to trim the empty space above and below the line box, so the top and bottom of the numerals are the visual bounds.
- **Small Latin labels**: Helvetica Neue Bold 11pt, uppercase, tracking +1.2, short codes only: `DAY 24`, `NO.01`, `D1–D14`, `FROM / TO`. No English sentences.
- **CJK text**: PingFang SC. Large titles request heavy (which actually resolves to Semibold); body is Regular. Large titles are 44–50pt, line spacing -2, left-aligned and stacked.

## 4 Shape and Proportion

- Page margin 20pt; the Volt poster block bleeds left and right (flush to the screen edges).
- Module spacing 32–40pt; 12pt within a group.
- Corner radius: buttons / input bar = pill; everything else 0.
- Rules: 0.5pt `line`; 1pt black rules inside the label stock. No shadows, gradients, or frosted glass.

## 5 Components

- **Volt poster block**: full-bleed, padding 20; a small black label at the top; a fit-to-width `×489` in the middle, where the `×` is set at only 55% of the numeral's font size and top-aligned with the numerals (at full numeral size, the `×` stole the layout); icon + name + one line of data at the bottom.
- **Hero result (detail)**: two numerals, `START → TODAY`, plus one heavy Volt arrow; the three together fill the content width.
- **Ranking row**: rank (condensed 26, ink-3, `fixedSize` to prevent wrapping), square icon 48, name + short tagline, multiplier on the right (condensed 30). First place is already in the poster, so the list starts at 02 with no repetition.
- **Shoebox label**: see §1.3. The header is black type on the label stock with a 2pt heavy black rule, and states only the data category (`DAILY INSTALLS` + `D1 – D14`). It does not carry the app name, which the page header already shows, and it does not use a black header bar, whose edges disappear on a black field. The cells hold information the hero numerals **do not** show (multiplier / launch date / source); they do not repeat start and today.
- **Splits**: see §1.5.
- **Shoebox**: lid band (48pt, one step darker orange, 6pt wider than the body on each side) + box body + label stock at the bottom right. Label = model code (the product name in uppercase) + localized name + sign-in method + barcode. This is where `meFooter` lands; no separate footer is written at the bottom of the page. The version number appears once only, in the "About" row. The button sits outside the box.
- **Bottom tab bar**: black background, SF Symbols + 10pt labels; selected is white, the rest ink-3.

## 6 The Four Screens

- **boards**: large app title + date; text segmented control (underline); Volt poster block (first place); rankings 02–06.
- **detail**: icon + title; hero `3 → 31` (the small label above reads only `START → TODAY`; "DAILY INSTALLS / D1 – D14" is left to the label stock header rather than written in two places); the "why" follows the hero directly at 20pt, treated as the news headline for this result; shoebox label (multiplier / launch date / source / barcode + id); vertical-bar splits; what it is.
- **ask**: oversized title; hero numeral `3000+` (fit-to-width, with `askSub` as its caption); suggestions and the input bar at the bottom. Leaving roughly 500pt of empty black in the middle reads as unfinished, not as whitespace.
- **me**: large title; shoebox (the label carries the model-style uppercase product name + localized name + sign-in method); a white "Sign In" pill outside the box; settings rows (no separate footer).

## 7 Off-Limits

- Do not draw the Swoosh or anything resembling a checkmark; do not write "Just Do It" verbatim.
- Hero numerals must not be truncated and must not overlap other elements.
- The same information never appears twice on one screen (first place, "Sign In", start / today / multiplier, version number, brand name).
- A large block of empty black ≠ whitespace: any empty area larger than half a screen must be occupied by a hero element.
- Do not fabricate data; use only the supplied data (the barcode is merely a graphic rendering of the id).

## 8 Evolution

- **First pass**: the direction (black + Volt + condensed type) was right, but the hero numeral was truncated to "4…" and sat on top of its label; the detail screen's "31" filled only half the width; the splits ran too long and pushed the body copy off the first screen; the profile screen's orange block was empty and "Sign In" appeared three times. → The second pass added fit-to-width, the Volt poster block, the shoebox label and shoebox structure, compact splits, and the no-repetition rule.
- **Second pass**: the Volt poster block (×489) and the shoebox evoked Nike at a glance for the first time; the detail screen's `3 → 31` + Volt arrow held up. Problems: the `×` was too large; the rank "02" wrapped onto two lines; on the detail screen, 3 / 31 / ×10 / "DAILY INSTALLS" each repeated 2–3 times; the label stock's black header looked like it was floating on the black field; the 14-row splits still pushed the body copy off the first screen; the ask screen had half a screen of empty black in the middle; the profile screen repeated 1.0.1 and the brand name. → The third pass shrank the `×` to 55%, switched the splits to vertical bars, limited the label to information the hero numerals lack, gave the ask screen the hero numeral 3000+, and let the shoebox label absorb the footer.
- **Third pass**: each of the four screens has one real-data hero (×489 / 3 → 31 / 3000+ / the shoebox), and the vertical-bar splits let the detail screen's first view hold the hero, the "why", the label, and 14 days of data. Two small corrections within the pass (spec first, then code): the label stock header carried the app name, duplicating the page header, so it became the data category; that in turn duplicated the small label above the hero, "DAILY INSTALLS · D1 → D14", so the small label became "START → TODAY".

## 9 Still Unresolved (Left for the Next Version)

- CJK has no true condensed ultra-bold: PingFang tops out at Semibold, so large CJK titles cannot match the force of the Futura numerals. Source Han Sans Heavy is an open-source option worth trying, but do not fake condensed by squeezing glyphs horizontally.
- Third-party app icons come in mixed colors (white backgrounds, beige, green) and jump out on the black field; the square icons are intentional, but there is no unified treatment.
- The profile screen still has empty areas at the shoebox's upper left and below the list; no content was invented to fill them.
- Only dark mode was built; the light version (the Nike website's white background + #111 + gray #F5F5F5 squares) has not been validated.
- The arrow in the horizontal "6 → 2,935" comes from the system fallback font, and its stroke is thinner than the condensed face.
