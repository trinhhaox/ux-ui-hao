# Figma — Mobile Design Specification v2 (an independent design-language study, inspired by Figma)

> Version: Revision 3 · 2026-12-06 (revised twice after on-device screenshot critiques of Revisions 1 and 2; see §8)
> Evidence: the live HTML/CSS of the figma.com homepage (`--fig-*` variables, the `figmaSans` / `figmaMono` font stacks, fill colors of the logo and product-icon SVGs), the official Figma blog post "The story of creating Figma Sans" (2024-09), and the interface conventions of the Figma editor's UI3.
> Compliance: this is an independent design-language study. It names font families and their system / open-source substitutes only, and ships no commercial font files. It does not draw or reassemble the Figma logo or wordmark, and the string "Fig" never appears in the product.

## 0. In one sentence

**A white collaborative canvas: black type, a few flat blocks of candy color, and one thing that someone else is selecting right now.**

Cover the logo and Figma is still recognizable. These are the reasons:

1. **Canvas grammar.** A blue selection box with four white square handles, a blue dimension label beneath it (`1440 × 900`), and a small gray frame name at the frame's top-left corner. Designers around the world look at this for eight hours a day. It is Figma's strongest visual memory, stronger than the logo.
2. **Multiplayer cursors.** A colored arrow with a name tag of the same color hanging off its tail. It means "someone is here": Figma turned collaboration into a graphic.
3. **The colors of the five geometric primitives.** Red `#FF3737`, orange `#FF7237`, purple `#874FFF`, blue `#00B6FF`, green `#24CB71` (taken from the logo SVG on the official site). The five colors are used **side by side**, each occupying only a small area.
4. **Product tiles.** A light rounded square holding a saturated shape from the same hue family: blue `#E5F4FF / #0D99FF`, purple `#F1E5FF / #9747FF`, pink `#FFE0FC / #FF24BD`, green `#CFF7D3 / #14AE5C`, orange `#FFDFCC / #FF5C16`, indigo `#EBEBFF / #4D49FC`, slate `#E3ECF2 / #252D41`.
5. **Black pill button + black type on white.** The site's primary palette is black and white; color is only an accent.
6. **A contemporary grotesque, on the light side.** Body text on the site is wght 330, wdth 98; emphasis only reaches 540 / 550; large headlines sit at ≈ 400 with negative tracking. Figma does not speak in bold.

**Lesson from Revision 1**: canvas grammar only reads as Figma when it is applied **precisely** to a single object (a line of text, a number). Wrap a whole card in it and you get "a card with a blue stroke."

**Lesson from Revision 2**: Figma's structure is "**canvas + inspector**." The hero sits on the dotted canvas; explanatory material (fields, comments, settings) lives in white panels. Don't pad out a page that has little content. Let the canvas fill it: **an empty canvas already looks like Figma**, while an empty white page is just empty.

## 1. Color

| token | Value | Usage |
|---|---|---|
| `canvas` | `#FFFFFF` | Page background |
| `board` | `#F5F5F5` | Canvas band (§4.8), input fields, property-field background |
| `dot` | `#D4D4D4` | Canvas dot grid |
| `rule` | `#E6E6E6` | Hairlines (card strokes on the official site) |
| `ink` | `#000000` | Body text, large numerals, primary button |
| `ink-2` | `#5E5E5E` | Secondary text (contrast on white ≥ 6:1) |
| `ink-3` | `#9A9A9A` | Frame labels, tags |
| `select` | `#0D99FF` | Selection box, dimension label, current tool, selected anchor point |
| `select-tint` | `#E5F4FF` | Selected-row background |
| `measure` | `#FF3737` | Red measurement line (the difference between two values) |
| `lime` | `#E4FF97` | The site's focus color; the only bright color allowed as a large flat fill |
| Five primitives | Red `#FF3737` · Orange `#FF7237` · Purple `#874FFF` · Blue `#00B6FF` · Green `#24CB71` | Multiplayer cursors, name tags, ranking |

Rules:
- Black and white carry the design. Color appears only at **points**: cursors, name tags, the selection box, product tiles.
- Name-tag text: white on red and purple; black on orange, blue, and green (for contrast).
- **Ranking colors** follow the logo's primitives from top to bottom: red → orange → purple → blue → green. The colors have an order, which is what keeps them from being an arbitrary rainbow.
- No gradients, no glassmorphism, no colored shadows.

## 2. Typography

- Figma uses **Figma Sans** (custom-made by Grilli Type; a contemporary grotesque, variable in width and weight, in five families spanning Text / Display / Condensed / Mono). We do not use it or bundle it.
- iOS substitutes: **SF Pro** (Latin, numerals), **SF Mono** (dimension labels, values), **PingFang SC** (Chinese, automatic system fallback), with Apple SD Gothic Neo as the Korean fallback.
- Open-source substitutes (Web / Android): Inter Display + Inter, Geist Mono; Noto Sans SC / Source Han Sans for Chinese.
- Weights (revised in Revision 2):
  - **Chinese text ≥ 34pt is always Light.** At 40pt, PingFang Regular carries roughly the visual weight of Figma Sans at 550, which is too dark (in Revision 1, the ask headline and the me-page title both looked bold). Light is what matches the 400 display type on the official site.
  - Giant Latin numerals are Regular (SF Regular is close to Figma Sans Display 400).
  - Chinese body text is Regular; Medium is reserved for names and buttons at ≤ 17pt. **Nothing in the app goes above Medium; Semibold and heavier are never used.**
- Negative tracking on large type: at ≥ 34pt, tracking is roughly -2% to -3%.
- **SF Mono is for numerals and Latin only** (dimension labels, measurement labels). Strings containing Chinese are never set in monospace: PingFang gets stretched wide and the gaps around punctuation look unnatural (seen in the me-page footer on the first Revision 3 capture).
- Type scale (pt): `11 frame label / tag · 13 caption · 15 body · 17 subheading · 22 heading · 34–40 page title · 80–96 giant numeral`.

## 3. Grid and shape

- 4pt grid, 20pt page margins.
- Corner radii (the site's `--fig-radius-*`): fields / dimension labels 4–5, segmented control 8, product tile = side length × 0.25, cards 16, floating panels 16–26, buttons full.
- Shadows: only for things that float on the canvas (toolbar, input field, comment card, frames on the canvas), `0 2 8 rgba(0,0,0,.08)` + `0 0 0.5 rgba(0,0,0,.2)`.
- Floating elements (toolbar, bottom CTA) must sit on a white fade so content never shows through beneath a button (in Revision 1, the detail-page CTA sat on top of body text).
- **No repeated copy**: a frame label, a title, and a button must never be the same word (in Revision 1, "Sign in" appeared three times on the me page).
- **Fixed-height cards get a hard-coded height**; never let a Spacer stretch them (in Revision 1, the suggestion cards on the ask page were stretched to 1100px tall).

## 4. Signature components

### 4.1 Selection — selecting one "layer"
The selection box **hugs** the selected object, usually the single most important number or line of text on the screen, exactly like clicking a text layer in Figma: a 1.5pt `select` stroke, offset outward by 6pt; 7pt white square handles at the four corners (1pt blue stroke); a dimension label hanging from the midpoint of the bottom edge: `select` fill, white 11pt SF Mono, radius 3, 5pt horizontal padding. The dimension label states the object's "dimensions," such as a start and end value: `6 → 2,935`. **One selection box per screen at most**, and it never frames a whole card.

### 4.2 Multiplayer cursor
An 18pt colored arrow (1.5pt white stroke) + a name tag at its tail (same-color fill, radius 4, 13pt Medium). **A cursor must touch the thing it is attending to**: the arrow tip lands on the object's edge or its end. A cursor floating in empty space is a sticker, not collaboration. One per screen at most.

### 4.3 Name tag
The cursor's name tag used on its own: multipliers in a list are shown as name tags, 13pt Medium SF, colored by ranking color.

### 4.4 Product tile
A light square + an SF Symbol from the same hue family, radius = side length × 0.25. Used for settings rows, suggestion cards, and category entry points.

### 4.5 Frame label
A single line of small 11pt `ink-3` text at the top-left corner of a section, just like a frame name on the Figma canvas. Sections don't need large headings.

### 4.6 Floating toolbar (UI3 Toolbar)
A white floating bar centered at the bottom, radius 16, with shadow; icon cells are 44×40, and the current item is a white icon on a `select` blue fill (radius 8). No text labels.

### 4.7 Black pill button
The primary action: white 15pt Medium text on black, height 48, radius full. One per screen.

### 4.8 Canvas band — added in Revision 2
A full-bleed `board` gray background + a grid of 1.2pt `dot` dots at 16pt spacing (the FigJam / editor canvas). White "frames" sit on top (no stroke, light shadow, radius 12), with the frame name written above the frame's top-left corner. **One canvas band per screen at most, holding only that screen's hero**; everything else lives on the white page. The gray canvas makes the white frames float, and it gives the blue selection box somewhere to land.

Added in Revision 3, the canvas band has two modes:
- **Band** (boards, detail): white page above and below, with the hero inside the band (the headline frame / the inspected number and chart). Band height ≤ 45% of screen height, otherwise the list can't show (in Revision 2, the boards screen revealed only 2 rows).
- **Full-bleed** (ask, me): on pages with little content, the canvas runs from below the title all the way to the bottom of the screen, and the toolbar and input field float directly on it. In this mode, **do not add the white fade**; the shadows of the floating elements are enough. The white fade is used only on white pages.
- If a full-bleed canvas holds a group of **parallel objects** (the stickies on ask), the group is **vertically centered** in the available area, as if you had pressed Shift+1 in Figma to "zoom to fit"; if it holds **sequential panels** (sign-in and settings on me), they stack from the top down.

### 4.9 Vector path chart — added in Revision 2
Curves are drawn the way Figma's pen tool draws them: a 1.5pt black line, each data point a 5pt white circular anchor (1pt black stroke), and the final anchor a solid `select` blue with an added white stroke, marking "the selected anchor point." When the data is flat and then spikes on the last day, this beats a bar chart: the flat stretch is a tidy row of anchors, followed by a single stroke straight up.

### 4.10 Redline
A red dashed baseline at the start value, a red dashed line at the end value, a solid red line between them, and a white-on-red SF Mono label at the line's midpoint. **The label states the difference between the two values** (`+28`); it does not repeat the multiplier, which is already the largest type on the page.

### 4.11 Facepile — added in Revision 2
The stack of online collaborators' avatars in the top-right corner of a Figma file. Here: the icons of the top 3 apps rising today, rendered as 28pt circles with a 2pt white stroke + an inner 0.5pt `rule` hairline (without the hairline, a white-background app icon dissolves into the page, as one did in Revision 2), overlapping each other by 8pt, followed by a `board` gray count circle (`24`, the number of entries that day). It answers the question "who is on this canvas today."

### 4.12 Segmented control (UI3 Segmented) — added in Revision 2
A `board` gray track (radius 8, padding 2); the selected item is a white block (radius 6, light shadow), 13pt; unselected items are `ink-2`. It replaces the gray pills of Revision 1, which were a generic template.
**Each segment's width is allotted by the length of its text, and text is never truncated** (Revision 2 cut "Chrome extension" down to "Chrome…").

### 4.13 Comment card
On the left, a comment pin (a white teardrop with three rounded corners and one square corner, holding a colored avatar); on the right, the author's name + a gray subtitle + body text. Used for sourced explanations, such as "why it's rising."

### 4.14 Sticky — added in Revision 3
The FigJam sticky note: a flat light fill (use the light product-tile colors from §0), **a corner radius of only 4**, shadow `0 1 3 rgba(0,0,0,.12)`, with a saturated-color icon at the top left and, below it, a 15pt Medium title + a 12pt caption. It may only be placed on the canvas. A big color card with radius 16 is a web template; radius 4 is what makes it a sticky.

### 4.15 Rhythm
- From the bottom edge of the dimension label to the next element: ≥ 28pt (the label must not collide with anything), ≤ 36pt (in Revision 2, the boards screen left 50pt here).
- Frame label to frame: 6pt. Frame to the next frame label: 24pt.

## 5. Screens

- **boards**: top bar (app name + facepile) → a date row styled as a frame label + a giant date (Light) → UI3 segmented control → **canvas band** (≤ 45% of screen height): a white frame holding the headline app, its giant multiplier selected (selection box + dimension label), a purple collaborator cursor pointing at it, and a vector path chart below → a list of name-tag multipliers on the white page → floating toolbar.
- **detail**: a breadcrumb styled as a file name → name → **canvas band**: the giant multiplier (selected; the label is the start and end values) + a bar chart with a redline (the label is the difference), with the metric name as the frame label → a white "inspector": two property fields (icon-prefixed), a comment card, "What is this" → a black pill CTA on a white fade.
- **ask**: a giant question (Light) + a subtitle on the white page → **full-bleed canvas**: three stickies (two in a row, the third at the bottom left), with an "AI" cursor parked in the empty bottom-right slot and pointing at a sticky → a floating input field directly on the canvas → toolbar.
- **me**: title (Light) → **full-bleed canvas**: a "Signed out" frame (dashed avatar + caption + black pill, pointed at by the "You" cursor) and a "Settings" frame (product-tile rows) → a footer printed at the bottom of the canvas.

## 6. Don't

- Don't import the Figma editor wholesale (layers panel + properties panel + rulers all at once). Canvas grammar is seasoning, not the main course.
- Don't use all five colors over large areas at once; no colored gradient backgrounds; no bold headlines.
- Don't put a selection box around a whole card; don't leave a cursor drifting in empty space.
- Don't leave large, purposeless blank areas on a white page (use the canvas instead); don't truncate segment text.
- Don't assemble the Figma logo (the five primitives in a 2×3 arrangement).

## 7. Checklist (after every render)

1. With the top bar covered, is it still recognizable as Figma? (Look for the selection box, cursor, dot grid, name tags.)
2. Is the selection box hugging an object, or a card?
3. Does any word appear twice?
4. Is there purposeless blank space in the middle of the screen?
5. Is large Chinese type too dark?

## 8. Evolution

- **Revision 3, same-round patch**: a self-review after the first capture wrote back two rules (§4.8: parallel objects on a full-bleed canvas are vertically centered; §2: monospace is never used for Chinese), and all 4 Revision 3 screens were re-captured.
- **Revision 2 → Revision 3**: established the "canvas + inspector" structure; split the canvas band into two modes, "band / full-bleed" (§4.8), moved ask and me to a full-bleed canvas, and moved detail's number and chart into the canvas band; added the sticky (§4.14) and rhythm rules (§4.15); segment widths now follow text length; the facepile gained an inner hairline.
- **Revision 1 → Revision 2**: the selection box moved from "the whole card" to "the giant numeral as a layer"; added the canvas band (§4.8), vector path chart (§4.9), facepile (§4.11), and UI3 segmented control (§4.12); the redline label now states the difference; large Chinese type switched to Light; floating elements gained a white fade; copy was de-duplicated; suggestion cards got a hard-coded height.
