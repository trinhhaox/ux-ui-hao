# Ramp-v2 · DESIGN.md (v3)

> An independent design-language study, inspired by Ramp. It describes the design language only: no commercial font files are bundled, and no Ramp logo, official photography, or illustration is used.

## 0. Evidence
- Design tokens captured from the live ramp.com CSS on 2026-12-06: `--solar:#e4f222` (bright lime yellow), `--text-primary:#0c0a08` (warm black ink),
  `--text-hushed:#0c0a0899` (60% ink), background `#f4f2f0` (warm sand white), `--border-primary:#d2cecb`, `--black:#1a1919`,
  radii `4 / 6 / 8 / 12px`, typefaces `Lausanne` (TWK Lausanne, Weltkern) + `IBM Plex Mono`.
- Observation: Ramp makes finance software, and its visual soul is not the yellow itself but **the statement**: warm white paper, black ink, monospaced figures,
  and dense, quiet tables. The yellow behaves like the highlighter in an accountant's hand, drawn across the one number that says how much was saved.

## 1. The Soul in One Sentence
**An opportunity statement written on warm sand-white paper: black ink, hairlines, monospaced figures, and exactly one number per screen struck through with a lime highlighter.**

## 2. Color
| token | hex | usage |
|---|---|---|
| sand | `#F4F2F0` | Page background; never use pure white as the page background |
| paper | `#FFFFFF` | Table cards / white surfaces, floating on sand |
| ink | `#0C0A08` | Headings, figures, the black card |
| hushed | ink 60% | Secondary text, table headers, units |
| rule | `#D2CECB` | 1px hairlines, card strokes |
| solar | `#E4F222` | Highlighter, primary button, figures on the black card; **at most 2 instances per screen** |

- solar is never a text color on a light background (it is invisible there). It may only be a **surface** (marker stroke, button) or **text on black**.

## 3. Typography
- Latin text and numerals: the system substitute for Lausanne is SF Pro (open-source substitute: Inter). Numerals are always monospaced: SF Mono (open-source substitute: IBM Plex Mono).
- CJK text: PingFang SC. Headings are semibold, never heavy; tracking tightened to −0.02em.
- Metadata labels: Mono 11pt, hushed. **Tracking applies to Latin letters and numerals only** (`NO.24 · 2026.11.25`); CJK labels get no added tracking and use PingFang 12pt medium.
- **Large numerals do not use Mono** (v2): SF Mono's slashed zero makes "×10" look like terminal output. Any numeral ≥ 20pt uses SF Pro with monospaced digits (`monospacedDigit`),
  weight medium, tracking −0.03em. That is the composed financial grotesk Lausanne delivers. Mono is reserved for table figures ≤ 13pt and metadata.

## 4. Signature Components
1. **Highlight** (final in v3): the solar bar is 30% of the line height, running from the midline of the glyphs down to the **baseline** and no further (50%–80% of the line box). It never drops below the baseline.
   **Its left end aligns with the text's left edge, and it overshoots by 3pt on the right only.** The left edge is the spine of the whole page, and the highlighter must not break it.
   Lesson from v1: a 55% yellow block looks like a sticky note. Lesson from v2: 38% with overshoot on both sides still reads as heavy, and it pokes past the left edge.
2. **Ledger** (rebuilt in v2): the first row inside the white table is a header (`#` · Product · Daily installs · Growth, 12pt hushed, 1px rule along the bottom).
   Each row = Mono index column (20pt wide) | icon 32 | product name + **a one-line memo (the why, truncated at 2 lines)** | a fixed 76pt-wide figure column on the right:
   `×489` on top (SF Pro 17 medium, monospaced digits), `6 → 2,935` below (Mono 11 hushed). The figure column is right-aligned, like a bank statement.
   Multipliers inside the table are always ink, never solar. The board page's two solar instances are already spent on the masthead highlighter and the black card.
   Header text must correspond exactly to the column content: the right column header reads "Growth", not "Daily installs".
   **Status pill** (v3): the product name is followed by a Ramp-style status tag: sand fill, 1px rule border, 6pt dot + 11pt text. Its content comes only from what the data contains
   (days since listing, e.g. "Listed 8 days"; if there is no value, draw nothing). This is the most recognizable small part of a Ramp table.
3. **StatementCard** (the black card): ink fill, radius 12, small sand text, large solar figure + trend bars. Only one per screen.
   **Trend bars use a logarithmic scale** (v2): growth data often runs "flat → one bar through the roof", and linear bars flatten the first 13 days into a row of dashes. Use a log scale and label it "log" in the corner.
4. **Table** (the white table): paper fill + 1px rule stroke + radius 12; row height ≥ 52.
5. **Card** (the membership card, v3): ink fill, proportions strictly 1.586:1 (credit card), like a laser-engraved matte black card. Wordmark at top left, Mono issue number at top right,
   a 1px "signature strip" hairline in white at 8% across the middle, identity at bottom left, the app name in Mono capitals at bottom right. **No solar on the card.**
   The yellow triangle in v2 was both crude and too close to imitating a brand logo, so it was removed. On this page, solar goes to the sign-in button alone.
6. **Stat strip** (v2): a 3-column white table with a Mono label on top and an SF Pro 26 medium figure below, with 1px vertical rules between columns. Used on the profile page and for page-top summaries.
7. **Chart**: inside a white card, with a 1px ink baseline at the bottom + two date ticks (Mono 10) and a single dashed gridline. The last bar is solar.
8. **Giant figure + ledger line** (v3): on the detail page, the multiplier no longer sits side by side with the start and end figures (they float and misalign). Stack them in two tiers instead:
   tier one is the 72pt multiplier (highlighted); tier two is a single ledger line: `Daily installs  3 → 31`, with the label hushed, the start value hushed, the end value ink, all on one baseline.
9. **Tab bar** (v3): the indicator bar that sat on top of the hairline is removed. Selected = filled icon + ink label; unselected = outline icon + hushed.
10. **Buttons**: the primary button is solar fill + ink text, radius 8, height 52. The secondary button has a 1px ink stroke.

## 5. Pages
- boards: top row (wordmark + Mono `NO.24 · 2026.11.25`) → a 34pt two-line masthead, "Today, / 6 directions are rising." (the highlighter strikes "6 directions")
  → category text tabs (selected: 2pt ink underline) → black card (the entry with the day's largest multiplier, solar 60pt multiplier + log trend) → ledger (with header, index, memo, status pill).
- detail: reads like a transaction detail. Navigation (back · "Opportunity details" · share) → icon + name + source → a 24pt one-line positioning statement → 76pt multiplier (highlighted)
  → a ledger line held between hairlines above and below → trend white card (light-ink bars + a solid-ink bar for today, dashed maximum line, date ticks) → why it is rising / what it is → detail field table → bottom bar with an outlined save button + solar primary button.
- ask (v3): a 44pt large title at the top (the highlighter strikes only "Just ask."), letting type size alone carry the page. Six feed icons at 22pt sit **side by side, never overlapping**, with spacing 6,
  like a row of merchant logos on a statement, serving as proof of the products that have been reviewed.
  The suggestions white table **drops to sit directly above the input field** (thumb zone, conversational grammar). The whitespace in between is deliberate "paper", not emptiness.
- me (v2): 1.586 black card → solar sign-in button → stat strip (issue number / today's directions / largest gain, all computed from the underlying data) → settings white table → footer.

## 5.5 Pre-Ship Self-Check (new in v2)
- No more than 2 solar instances per screen? Has tracking been added to any CJK text? Do any large numerals show a slashed zero? Is there a row of invisible dashed bars?
- (v3) Does the highlighter poke past the left edge or drop below the baseline? Does any element sit on top of a hairline? Have icons been overlapped or cropped just to fit more elements in?

## 5.6 Known Trade-offs (v3)
- Mid-page whitespace on the ask page: on a 6.3-inch screen, roughly 120pt sits empty between the title area and the suggestions area. The decision is to keep it. Ramp's paper has always dared to be empty, and content is never invented just to fill space.
- `×489` appears on both the black card and the profile stat strip. This is the same fact of the day appearing in two contexts, not repeated decoration.

## 6. Don'ts
- No gradients, glass, or stacked shadows. No emoji. No colored icons.
- The Ramp name and logo never appear.
