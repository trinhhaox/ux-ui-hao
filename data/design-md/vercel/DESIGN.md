# Vercel — Mobile Design Language

> An independent design-language study inspired by Vercel (vercel.com, the Vercel Dashboard, v0, and the Geist design system).
> This is not an official specification and ships no font files. Geist Sans and Geist Mono are open-source typefaces under SIL OFL 1.1 and can be installed separately; iOS rendering falls back to the system fonts by default.

## 0. In One Sentence

**A white blueprint in a black void.** Structure is the ornament: 1px grid lines frame the content, and `+` crosshairs mark the intersections.
Type is white, tight, and geometric; all metadata is monospaced; color means status and nothing else. Each screen is allowed exactly one "light".

## 1. Soul (Five Things You Would Recognize with the Logo Covered)

1. **True black, white type**: canvas `#000`, body text `#EDEDED`. Not dark gray, not midnight blue. Black is the stage with the house lights down; white is the only light source.
2. **A visible grid**: content blocks do not float in cards. They are pinned to the grid by 1px lines; the lines often run to the screen edge, with `+` crosshairs at the intersections. This is the signature of the vercel.com homepage.
3. **Geist typography**: headings at weight 600 with visibly tightened tracking (on the order of -0.04em); metadata, numbers, timestamps, and sources are always small Mono.
4. **Status dots**: the `● Ready` pattern, a small dot plus a monospaced status word, is the grammar of the Dashboard. This is the only place color appears.
5. **▲**: Vercel's triangle simply means "up". In an app that tracks growth, ▲ is the natural symbol for a gain. Use it to mark multipliers rather than scattering the logo everywhere.

## 2. Color (Dark Lead)

| Token | Hex | Usage |
|---|---|---|
| bg-100 | `#000000` | Canvas |
| bg-200 | `#0A0A0A` | Input fields, the fill of framed regions |
| gray-100 | `#111111` | Raised surfaces, pressed state |
| gray-400 | `#2E2E2E` | 1px borders, grid lines |
| gray-300 | `#1F1F1F` | Secondary dividers |
| gray-700 | `#878787` | Tertiary text, icons |
| gray-900 | `#A1A1A1` | Secondary text |
| gray-1000 | `#EDEDED` | Primary text |
| blue | `#0A72EF` / text `#52A8FF` | Links, selection, focus ring |
| green | `#45DEC4` (Ready teal) | Rising, ×<20 |
| blue | `#52A8FF` | Surging, ×20–99 |
| prism | blue `#0070F3` → purple `#7928CA` → pink `#FF0080` → orange `#F5A623` | Off the charts, ×≥100; also the single "light" on each screen |

> **Lesson learned: in a Vercel context, red means Error.** A red ▲ reads as a build-failure warning triangle.
> Every data point in this app is a gain and there is no failure state, so **use no red and no amber**.
> Three tiers: Ready teal → blue → prism gradient. The more extreme the number, the closer it gets to "that light from the Ship conference".

- Primary button = white fill, black text; secondary button = transparent fill + gray-400 border.
- Light: Vercel's prism gradient (blue → purple → pink → orange) may appear in only one place per screen, and it **must be a sharp light**:
  a 1px gradient beam running along a grid line, or a 1px gradient ring; outer glow radius ≤ 16, hugging the light source.

> **Lesson learned: a large blurred glow on pure black turns into a dirty purple haze.** A conic blur with radius 80 over `#000` leaves only a murky purple-brown smudge, as if the screen were dirty.
> It also pushed the layout apart: the glow took up layout size and opened a 200pt gap between the title and the input field. Vercel's light is never fog. It is a **laser**: thin, bright, and directional.
> Always place light in `.background` / `.overlay` so it never participates in layout.

## 3. Typography

- Latin / numerals: Geist Sans → SF Pro on iOS; Mono: Geist Mono → SF Mono; Chinese text: PingFang SC.
- Headings: 28–34pt / 600 / tracking -0.8 ~ -1.2; subheadings 17 / 600 / -0.3.
- Body: 15 / 400 / line height 1.5; secondary 13.
- Labels: Latin text and numerals in Mono 11–12 / 500, uppercase; Chinese labels in PingFang 12 / 500; all in gray-700.
- Numbers: monospacedDigit; large figures at 600 with tightened tracking.

> **Lesson learned: SF Mono has no Chinese glyphs.** Chinese text set in Mono falls back to full-width glyphs with scattered spacing, so a short date-and-issue label ends up with a visible gap between every character.
> Rule: **Mono sets ASCII only** (numbers, Latin source names, IDs, version numbers); Chinese labels are always PingFang 12 / medium / gray-700.
> Mixed strings must be split into two runs: `Text("Daily installs")` in sans + `Text("6 → 2,935")` in mono.

## 4. Shape and Material

- Corner radius: controls 6, panels 12, full-screen sheets 16; icons 8 (32px).
- Borders: 1px gray-400. **Draw each line only once**; adjacent blocks share an edge.
- No decorative shadows. Hierarchy comes from borders and differences in lightness, not from drop shadows.

## 5. Signature Components

- **Grid Frame**: 1px lines on all four sides of a content block, extended to the screen edge; `+` crosshairs at the four corners (10px, gray-700).
- **Breadcrumb navigation**: `▲ / App Name / Boards`, with slashes in gray-400 and the current page in white.
- **Tabs**: text tabs; the current tab is white with a 2px white underline, the rest gray-900; a full-width hairline runs beneath.
- **Status badge (Geist Badge)**: `▲ ×489`, with text in the status color on a 12% fill of the same color, radius 6, height 22. **Never show a dot and a triangle together** (`● ▲ ×48` is redundant).
- **KV grid (Deployment Summary)**: a 2×2 grid of cells sharing 1px lines; sans label on top, mono value below. The signature of Vercel's deployment detail page.
  **Include only information that appears nowhere else on the page** (repeating "Multiplier ×10" or "Metric Daily installs" is pure redundancy).
  Derived figures computed from the series are welcome: 14-day peak, 14-day daily average. Values do not repeat the label ("Released / July 2026", not "Released July 2026").
- **Usage Meter**: the segmented horizontal bar from Vercel's Usage page; height 8, radius 2, 2pt gaps between segments; mono legend below.
  On the Me screen, it shows the tier breakdown of today's signals (how many are Rising / Surging / Off the charts).
- **Prism Beam**: a 1px gradient segment on a horizontal grid line (fading at both ends, brightest in the middle), with a faint glow of the same colors, height ≤ 24, attached beneath it.
  The top edge of the Boards hero is the beam; a ▲ at ×≥100 is filled with the same gradient.
- **Prism Ring**: a 1px angular gradient stroke around the input field plus an outer glow of radius 12. This is the "powered on" state of a v0 / AI entry point.
- **Theme switcher pill**: three footer cells, `monitor / sun / moon`, with a 1px border on the current cell. The signature of the vercel.com footer.
- **Bottom bar**: not the default iOS tab bar. A 1px line along the top, with a 2px white bar sitting **on** the line above the current item (the same language as the top Tabs underline); icons 17 / text 10.
- **Analytics chart**: a 1.5px white line with a top-to-bottom gradient fill fading to transparent; dashed horizontal gridlines; Mono tick labels.
- **⌘K pill**: the search entry point drawn as an input field with a kbd keycap.
- **Gradient avatar**: the default avatar is a **linear** gradient circle (two colors, soft), not a rainbow conic color wheel (the color wheel is too loud and looks like a palette picker).

## 6. Grid Rules

- Vertical rails sit at x=12 / W-12 and run the full height of the screen (including the status bar area), in gray-300.
- Horizontal lines (Rules) extend to the screen edge, with a `+` wherever they cross a vertical rail.
- **List row dividers run from the content's leading edge to the right rail and must not cross it** (dividers drawn all the way to the screen edge fight the grid).
- Vertical dividers (such as in a two-column stat block) must meet both Rules, top and bottom, with no gaps.

## 7. Organizing the Four Screens

- **Density**: the home screen shows at least the hero + 3 full rows in one viewport. Total hero height ≤ 340pt (a hero with a light haze added ran close to 560pt and exposed only 2.5 rows).
- **Boards**: breadcrumb + large date title + tabs. The first-place entry goes in a Grid Frame (large multiplier + chart). The multiplier is white, and the ▲ and the light take the tier color: ×489 is in the prism tier, so prism light sits behind the number.
  The rest are rows in the style of the Dashboard deployment list: mono rank, icon, name + "metric in sans + from→to in mono", and a Geist Badge on the right.
- **Detail**: breadcrumb back navigation. Header: icon + **product name on its own line (28/600)** + subtitle on a separate line (a single combined 24pt title wraps awkwardly mid-phrase).
  One line of meta below the header: `Google Play` in mono + release date in sans. **The Badge goes on the right of the number row**; do not give it a line of its own in the header, where it looks stranded.
  The Grid Frame holds "from → to" and the 14-day chart (with mono tick labels); **a 2×2 KV grid** (Source / Released / Peak / Daily avg); two sections, Why and What; a white primary button at the bottom.
- **Ask**: v0 style. **The title, input field, and suggestions form one unit, vertically centered.** Do not put the title at the top and the input field at the bottom with a large void between them.
  Prism light sits behind the input field, and it is the only light on this screen. Suggestions use a v0-style row of small pills.
- **Me**: a 48px linear gradient avatar + sign-in; a two-column stat block; the **Usage Meter** (today's signal breakdown); a settings-style row list.
  Footer = ▲ signature + theme switcher pill, **pinned above the bottom bar**. The empty grid cells in between are intentional whitespace (a footer floating mid-screen leaves 40% dead black below it).

## 8. Don't

- Don't use card shadows, and don't stack pill cards with a corner radius greater than 16.
- Don't use status colors for decoration.
- Don't show a large logo, and don't write "Vercel".
- Don't use red, and don't use a colored ▲ that reads as a warning triangle.
- Don't set Chinese text in Mono.

## 9. Review Notes and Open Items

- What works: the prism beam along the top edge of the Boards hero + the gradient ▲ + the white ×489 read as Vercel even with the logo covered; the prism-ring input field on Ask = the v0 "powered on" state;
  the KV grid + Analytics chart on Detail = the deployment detail page; the Usage Meter on Me = the Usage page.
- What still needs work:
  1. The "6 / 6" at the top right of the Usage Meter is a meaningless fraction. Show only the total there (`6 signals`), or nothing at all.
  2. On Me, "phone number + verification code" is drawn as a bordered button and reads as a second action. Do not box explanatory text; only tappable elements get a border.
  3. About 300pt of empty space remains above the Ask title. Shift the whole unit up by 1/8 of the screen so the input field lands on the midline of the thumb zone.
  4. The Boards subtitle (Wednesday · Issue 24) can sit 2pt closer to the date; the gradient "Off the charts" label in the hero is slightly small and can go up to 17.
- An added principle: **one light per screen, but commit to it.** A timid light becomes fog; a 1px laser is both brighter and more restrained.
