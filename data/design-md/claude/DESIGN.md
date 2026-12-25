---
version: alpha
name: Claude (v2)
revision: 3
description: "Claude on a phone: a warm ivory page that reads like a thoughtful answer written to you. Serif for anything Claude 'says', a quiet sans for chrome, near-black for every action, and one clay spark that marks the single thing worth your attention."
colors:
  light:
    canvas: "#FAF9F5"
    surface: "#FFFFFF"
    surface-sunk: "#F0EEE6"
    ink: "#141413"
    secondary: "#5E5D59"
    tertiary: "#8A8880"
    hairline: "#E6E3DA"
    clay: "#D97757"
    cta: "#141413"
    cta-ink: "#FAF9F5"
typography:
  display: { fontFamily: STSongti-SC-Regular, fontSize: 34px, lineHeight: 44px }
  title: { fontFamily: STSongti-SC-Bold, fontSize: 25px, lineHeight: 34px }
  voice: { fontFamily: STSongti-SC-Regular, fontSize: 17px, lineHeight: 27px }
  figure: { fontFamily: New York, fontSize: 64px, fontWeight: 400, letterSpacing: -1.5px }
  row-title: { fontFamily: PingFang SC, fontSize: 16px, fontWeight: 600, lineHeight: 22px }
  body: { fontFamily: PingFang SC, fontSize: 15px, fontWeight: 400, lineHeight: 22px }
  meta: { fontFamily: PingFang SC, fontSize: 13px, fontWeight: 400 }
rounded: { icon: 10px, card: 18px, composer: 28px, chip: 9999px }
spacing: { margin: 20px, section-gap: 32px, row-gap: 22px }
---

# Claude (v2) · Mobile Design Specification

> Third revision (final). Every problem exposed by on-device screenshots in earlier rounds has been written back into the body of this spec, along with the reasoning behind each correction.

## 1. Soul (read this first)

Claude's product is not a dashboard. It is **an answer written to you**. The real interface after the November 2026 iOS redesign is extremely restrained: a near-white canvas, answers set directly on the page with no bubble, only the user's words placed in a pale bubble, a white capsule composer at the bottom (+, microphone, and one **black** circular primary button), and a row of icon-only tabs. The brand color (clay, a terracotta orange) almost never appears on actions; it belongs only to the starburst spark. The brand site is warm ivory, with large serif headlines and sans-serif body text.

So in an app with **no marketing imagery, made entirely of Chinese text and numbers**, the Claude character comes from five things:

1. **Serif = Claude is speaking.** Anything that is interpretation, judgment, or a headline is set in Songti; anything that is interface, button, label, or data unit is set in PingFang. The reader can tell at a glance where someone is talking to them and where the tool is.
   **This is the load-bearing wall of the entire spec: if Songti fails to render, the whole screen degrades into a generic iOS template.** iOS does not load `Supplemental/Songti.ttc` automatically; the app must register it at launch with `CTFontManagerRegisterFontsForURL`, and the production build must bundle a Chinese serif (Source Han Serif / Noto Serif SC). Before capturing screenshots, confirm that the date line is rendering in Songti.
2. **Warm ivory paper and hairlines, not stacked cards.** Hierarchy comes from type size, typeface switching, and whitespace. White surfaces are reserved for things you can interact with (the composer, artifacts, settings groups).
3. **One spark, one touch of clay.** Clay appears only on the spark and on the one thing the spark points to (today's top-ranked multiplier, the last bar in the chart). Everything else is ink black and warm gray.
4. **The conversation is the layout.** The detail screen is not a table of fields. It is you asking Claude two questions and Claude answering in two passages: a pale user bubble on the right (the question), and beneath it a bubble-less answer in Songti. This is Claude's most recognizable moment, even when the product itself is not a chat app.
5. **An answer should read like an answer, not a field.** Claude's answers end with sources (citation chips) and a row of gray action icons (copy / share / thumbs up / thumbs down / retry). Move the source chips to the end of the "why it's rising" answer as citations, and place the action row beneath the final answer. These two details read as Claude more than any color choice does.

## 2. Color

- Canvas `#FAF9F5`, warm ivory; surface `#FFFFFF`; sunk surface `#F0EEE6` (user bubbles, selected chips, icon-button backgrounds).
- Text: ink `#141413` / secondary `#5E5D59` / tertiary `#8A8880`; hairline `#E6E3DA`.
- Clay `#D97757`: the spark, plus the one number or the one bar it points to. Never a button fill, never a link color, never a category color.
- Primary action = solid ink black, but **only one solid ink-black block is allowed per screen** (the composer's send button, or the sign-in button). The selected segment does not use a black fill; a black selected capsule is too heavy and immediately reads as a template.
- Do not use blue, green, or red to indicate rises and falls.

## 3. Typography

| Role | Typeface | Size/Line height | Usage |
|---|---|---|---|
| Display | Songti Regular | 34/44 | The opening line of a screen: the date, the large question on the Ask screen, the Profile title |
| Title | Songti Bold | 25/34 | Product name on the detail screen |
| Voice | Songti Regular | 17/29 | Claude's interpretation: the lede, why it's rising, what it is, the one-line rationale in lists |
| Figure | New York Regular | 56–80 | The single large number, such as a multiplier; tracking −1.5 |
| Num | New York Regular | 17–22 | Inline multipliers, start and end values |
| Row title | PingFang Semibold | 16/22 | List row titles |
| Body/Meta | PingFang Regular | 15 / 13 / 12 | Labels, units, sources |

Use Songti in Regular and Bold only (Songti SC has no Medium or Semibold).

**Separate the name from the one-liner.** Item titles take the form "Proper name: one-line description". The proper name is data and is set in PingFang Semibold; the sentence after the colon is description and is set in Songti. Setting the whole title in a single typeface fails in two ways. In lists, a full line of bold PingFang overpowers the Songti rationale beneath it and inverts the hierarchy. On the detail screen, Songti Bold falls back to a heavy sans-serif when it meets non-Chinese scripts such as Korean, leaving a line that is half sans and half serif.

**Tighten the line spacing.** A `lineSpacing` of 10–11 on Songti paragraphs looks double-spaced, loose, and like a typesetting accident. Body text is 17pt with a line height of 27 (about 1.6); large headlines at 34–38pt use a line height of ≈ 1.25.

**Answers are set in ink, not secondary gray.** The lede is Claude stating today's conclusion, so it uses ink `#141413`; secondary gray is reserved for supporting information. All numerals use New York. **A large multiplier set in New York (for example, ×489) is the strongest single stroke in the system. Keep it and make it bigger.**

## 4. Components

- **Spark**: a starburst of 12 round-capped spokes, in clay; 16–30pt. One per screen.
- **Composer**: a white capsule 56 high, with a hairline border and a very faint warm shadow; `+` and the microphone sit in sunk-surface circles, with a circular ink-black send button. When it floats over scrolling content, back it with a solid canvas-colored block of ≥ 90pt plus a 40pt fade, so that half-cut lines of body text never show through.
- **Artifact card**: white fill, r18, hairline border, no shadow. A "type label" runs across the top (PingFang 12, tertiary gray, for example "Daily installs · Last 14 days").
- **Bar sparkline**: the standard graphic for a data series is 14 thin bars (width = pitch × 0.55, r2), with historical bars in a recessed warm gray `#E6E3DA` and today's bar in clay. Draw no axes; write the value only above the tallest bar.
  Rationale: on data that is flat for a long time and spikes on the last day, a line chart collapses into a flat line hugging the baseline plus one diagonal stroke, leaving two-thirds of the artifact card empty. Bars make "sudden" legible at a glance.
  **Use the bar chart only where the width is ≥ 200pt.** A small chart 64pt wide in a list row shrinks to a string of faint dots and one dark vertical line, and looks like a rendering bug. List rows carry no chart; instead they use a right-hand column of New York multipliers (right-aligned, ledger-style). Graphics are reserved for artifacts.
- **User bubble**: sunk surface `#F0EEE6`, r18, right-aligned, PingFang 16 in ink, maximum width 75%.
- **Citation chip**: a sunk-surface capsule 22 high, PingFang 12 in secondary gray, with a 5pt dot on the left.
- **Segmented control**: text only. Selected = sunk-surface capsule + ink Semibold; unselected = tertiary gray Regular; no stroke.
- **Tab bar**: icons only; a solid canvas-colored background with a 1pt hairline on top and a 24pt fade above it. A fade alone is not enough: content passes through the icons and looks untidy.
  The selected state does not switch to a filled icon (filled glyphs are too heavy). Change only the color from tertiary gray to ink and the weight from Regular to Semibold.
- **Answer action row**: 5 SF Symbols (copy, share, thumbs up, thumbs down, retry), 15pt, tertiary gray, spacing 22, placed 14pt below the final answer.
- **Ledger-style multiplier column**: a New York 24pt multiplier in ink on the right of each list row, top-aligned with the row title; start and end values sit on a line below the rationale in PingFang 12, tertiary gray.
- **List row**: no card; separated by hairlines; icon 40pt, r10, with a 0.5pt hairline stroke (a white-background app icon would otherwise "disappear" on ivory paper).
- **Settings group**: a white r18 rounded group, with internal hairlines inset 16 and a row height of 54. Each row leads with a 17pt tertiary-gray line icon, and the hairline inset aligns with the text.
- **Colophon**: centered at the bottom of the Profile screen: a 24pt spark, the app title in Songti 15, and a publisher-and-version line in PingFang 12, tertiary gray (for example, "Publisher · 1.0.1"). It replaces a lone footer line and fills the empty lower half of the screen.

## 5. Layout

- Side margins 20; section gap 32; row gap 22.
- Every screen opens with a sentence (Songti Display), and only then presents data.
- **No generic navigation bar.** An app title plus a magnifying glass across the top looks like any other app. Instead, use a small spark and the app title in PingFang 13, tertiary gray, as a kicker, followed immediately by the large Songti date.
- **Vertical balance:** on the Ask screen, avoid crowding the header into the top half, leaving a large void in the middle, and pinning the suggestion rows to the bottom. Place the large question slightly above the optical center, group the suggestions with the composer at the bottom, and keep the whitespace between them within 15% of the screen.

## 6. The Four Screens

- **Rankings**: kicker → Songti date + weekday → spark lede (Songti in ink, one sentence summarizing today and naming the top entry) → text segmented control → top-entry artifact card (icon + proper name + one-liner, large clay New York multiplier, start and end values, 14-bar chart) → the remaining entries as a hairline-separated list in descending order of multiplier: icon on the left; in the middle, "proper name (PingFang Semibold) / one-liner (Songti 15, secondary gray) / rationale (Songti 15, ink, 2 lines) / start and end values (PingFang 12)"; New York multiplier column on the right.
- **Detail**: circular glass back and share buttons → icon + proper name (PingFang Semibold) + release date → the one-liner as a large Songti Bold headline (28/36) → artifact card (large multiplier + bar chart) → **conversation**: user bubble "Why did it suddenly take off?" → Songti answer (the why) + citation chips (sources) → user bubble "What does it do?" → Songti answer (the what) → action row → bottom composer with the placeholder "Ask a follow-up about this product…".
- **Ask**: spark + large Songti question + PingFang subline (slightly above center) → three suggestions (styled as a white settings group) → composer → tab bar.
- **Profile**: Songti screen title → sign-in card (white, r18: "Sign in" in Songti, a subline, and a circular ink-black button on the right) → settings group (with line icons) → colophon at the optical center of the remaining space.
- **Ask, refinements**: the large question is 38pt with a line height of 1.25 (looser spacing makes three lines read as three unrelated sentences); the suggestion group stays a white settings group, with a 16pt line icon leading each row.

## 7. Don'ts

- No gradients, colored cards, or saturated backgrounds; no system blue.
- No clay anywhere other than the spark and the thing it points to.
- No two solid ink-black blocks on the same screen.
- Don't wrap every item in a card; don't use a generic navigation bar.
- Don't capture or ship screens while Songti has not loaded.
- Don't set the proper name and the description in the same typeface; don't draw charts in spaces narrower than 200pt; don't let body text show through beneath floating layers.

## 8. Open Issues (for the next revision)

- On the detail screen, the second answer and the action row fall below the first viewport (covered by the composer). If the first viewport must show an "end of answer" signal, the artifact card can be compressed to ~150pt high.
- On the Ask screen, about 15% of empty space remains above the spark. Move the large question further down, or move the suggestion group up so that it groups with the question.
- The tab icons are SF Symbols line icons, not Claude's own custom-drawn set; the person-silhouette avatar placeholder on the sign-in card is also rather generic.
- Production build: Songti is a simulator / supplemental system font. Shipping requires a bundled Chinese serif (Source Han Serif / Noto Serif SC) and a fresh pass on line heights.
- Dark appearance has been neither defined nor captured (this spec treats light ivory as canonical).
