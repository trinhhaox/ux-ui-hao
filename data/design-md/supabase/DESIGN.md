# Supabase-inspired · Mobile Design Specification v3

> An independent design-language study, inspired by Supabase. It does not use Supabase's lightning-bolt logo, trademarked font files, or official illustrations and photography. It borrows only the temperament: a deep charcoal console, a single stroke of emerald green, tables and logs, small monospaced labels, and hairlines.

## 0. Soul (in one sentence)

**In a late-night console, only the things that are running glow green.** Everything is a table, a row, a field, or a query. Green is not decoration; it is a state signal for "alive / rising / executable."

What makes Supabase recognizable with the logo covered is not the green itself (green is everywhere), but these things appearing together:
1. **A near-black neutral gray scale** (not blue-black, not warm black), with surfaces stepped only 2–4% apart in lightness and layered by 1px hairlines rather than shadows.
2. **Emerald green #3ECF8E, used with extreme restraint**: status dots, key numbers, executable buttons. Large areas of green appear only in the primary button, as a deep green fill with a bright green stroke.
3. **Small monospaced type as the skeleton of the interface**: column names, types, IDs, keyboard shortcuts, and breadcrumb separators are all set in mono. Body and headings use a clean sans-serif at lighter weights.
4. **Console grammar**: breadcrumbs (organization / project / branch badge), underlined tabs, tables whose headers carry types, a row inspector (key-value), code and query blocks, `⌘K` keycaps, and status lights.
5. **Two-tone display headings**: one line white, one line green (the structure of the marketing hero, "Build in a weekend / Scale to millions"), set in Regular/Medium, never hammered home in Bold.

## 1. Color

| Token | Hex | Usage |
|---|---|---|
| `bg` | `#121212` | Full-screen background |
| `bgAlt` | `#0F0F0F` | One step deeper: code blocks, input interiors |
| `surface` | `#171717` | Cards, tables, grouped lists |
| `surface2` | `#1F1F1F` | Table headers, hovered/selected rows, keycaps |
| `border` | `#2E2E2E` | Default 1px hairline |
| `borderStrong` | `#3E3E3E` | Input and secondary button strokes |
| `fg` | `#EDEDED` | Primary text |
| `fgLight` | `#A0A0A0` | Secondary text |
| `fgMuted` | `#6B6B6B` | Tertiary: mono column names, timestamps, separators |
| `brand` | `#3ECF8E` | Emerald green: status, key numbers, charts |
| `brandDeep` | `#006239` | Primary button fill (paired with a `brand` 50% stroke) |
| `brandWash` | `#3ECF8E` @ 8–12% | Badge backgrounds, selected states |

Rules: total green area per screen ≤ 5% (primary button excluded). No second accent color. Red and yellow appear only for genuine errors and warnings (this app has none).

**Green budget (added in v2; the lesson of the first build: green everywhere is the same as green nowhere)**: each screen allows only one class of thing to be green.
- boards: only the multiplier column is green (it is this table's primary key). Sparklines move to `fgMuted` with a single green dot at the end; the DAY badge and row numbers become neutral gray.
- detail: only today's bar, the multiplier badge, and the primary button.
- ask: only the last line of the heading and the send button. Numbering moves to `fgMuted`.
- me: only the primary button.
- The StatusDot does not count against the budget (6pt), but there is at most one per screen.

## 2. Typography

- Body and CJK text: system SF Pro / PingFang SC. Headings are Regular–Medium, large in size and tight in leading (lineSpacing 2–4). **Heavy/Black are prohibited.**
- Long-form body copy uses `fgLight` (v2: in the first build, white `fg` body text looked muddy and competed with headings). Only headings, names, and key numbers use `fg`.
- Monospace: SF Mono (`.monospaced`), used for eyebrows, column names, types, numbers, IDs, and keycaps. Uppercase Latin with 0.5–1pt tracking.
- The brand's original typeface is a commercial Circular-style geometric sans-serif. Open-source alternatives: Inter / Manrope / Geist. Monospace alternatives: Source Code Pro / JetBrains Mono / Geist Mono. Name them only; do not bundle font files.
- Type scale: 34 / 24 / 17 / 15 / 13 / 11 (mono 11 is the most frequently used label size).

## 3. Shape and Material

- Corner radius: cards 8, buttons 6, badges 4, icons 10 (app icons at 40–64pt, plus a 1px `border` stroke).
- Layering relies solely on lightness difference plus a 1px hairline. **Zero drop shadows, zero frosted glass, zero gradient fills.**
- The only atmosphere permitted: a very faint dot grid (`fg` 4–6%) and a green radial glow beneath a key area (`brand` ≤ 10%), at most one instance per screen.

## 4. Signature Components

1. **TopBar breadcrumb**: `[square app mark] App Name / Boards [DAY 24 badge]`, with the `/` separator in `fgMuted`.
2. **StatusDot**: a 6pt green dot with a 3pt outer halo of green at 20%, used for "rising / synced."
3. **Tabs**: text tabs. The selected item is `fg` with a 1.5pt `fg` underline (not green), above a full-width `border` line along the bottom edge.
4. **DataTable**: header in `surface2`; column names in mono 11 `fgMuted` uppercase with a small type annotation (`text` / `int8`); 1px dividers between rows; right-column numbers in mono, right-aligned.
5. **RowInspector**: a two-column key-value layout with the key in mono `fgMuted` and the value in body type, used on the detail page.
6. **QueryBlock**: `bgAlt` background with a stroke, mono 12, keywords in `brand`, strings in `fgLight`. It writes the current filter as a single readable query.
7. **PrimaryButton**: `brandDeep` fill + `brand` 50% stroke + white text. **SecondaryButton**: `surface2` fill + `borderStrong` stroke.
8. **Kbd keycap**: `surface2` + `border`, mono 11, e.g. `⌘K`, `↵`.
9. **BarChart**: in the style of a usage bar chart: thin bars, a dashed `border` grid, mono tick labels. Historical bars are `fgMuted`/`surface2` gray; only the "today" bar is `brand` (v2).
10. **StatStrip** (v2, from the metric cards on a project overview page): a single stroked container divided horizontally into 3 cells, each with a mono eyebrow, a large mono number, and one line of small annotation. Show only numbers that can be computed directly from the app's data (row count, highest multiplier, largest single-day volume).
11. **Callout** (v2, from documentation admonitions): `surface` background + stroke + a 16pt icon cell on the left, used for conclusion statements such as "Why it's rising."
12. **AuthForm** (v2, from the sign-in page): title + subtitle → input fields (`bgAlt` + `borderStrong`, mono placeholder) → primary button → divider + secondary link. Draw "phone number + verification code" as two real fields.
13. **SidebarTab** (v2): the selected state of a bottom tab is a `surface2` block with radius 6 and a `border` stroke (the selected row of a console sidebar), not a recolored icon.
14. **Composer** (v2): the AI panel's input field with suggestion chips or rows sitting directly above it. Empty space is handed to the dot grid and the glow, never to a void.
15. **QueryResult** (v3, replacing the separate QueryBlock + DataTable on boards): a SQL editor's "query above, results below" is one object. Within a single stroked container, the upper half is a `bgAlt` code area (line numbers, plus `N rows` at top right), followed by one hairline, then the table header and result rows. Three stroked boxes stacked on top of each other, as in the second build, read as "box soup"; once merged, the hierarchy is immediately clear.
16. **ActiveCell** (v3, the selected cell of a table editor): the multiplier cell in the first result row is wrapped in a 1px `brand` stroke with radius 4. This is the only focal point on the screen, and it feels more like a console than enlarging the type would.
17. **ContextCard** (v3, the AI panel's "what it can see"): a stroked container of mono keys and values, such as `products 3000+ researched` and `feed N rows`, plus a row of today's app icons.
    - The final v3 drops the date. It already appears in the boards heading, and this row cannot hold key + value + date + 6 icons; forcing it in pushes the whole column past the screen margins.
    - Icons are 18pt, radius 5, spacing 3, each with a 1px `border` stroke, and **never overlapping**.
    - Key column width is 56; values are mono 14.
    - Inline text is always a single line and never wraps. In one revision, "6 rows / Nov 25" was squeezed onto two lines; a row of console data must never break.
    - Overlapping the icons at -8pt and -6pt was tried and rejected: white-background app icons blurred into a single strip, and the count of 6 became unreadable. Avatar stacking in a console suits circular portraits only, not square app icons.
    - Fill the middle of the screen with real context rather than leaning on the dot grid to hold it up.
18. **ConnectCard** (v3, the console's Connect card): lifts "Connect to my agent / Install skill" out of the settings list. A 32pt terminal icon cell on the left, then a title and a mono subtitle, with a secondary button on the right. The settings list keeps only the remaining rows.

## 5. The Four Screens

- **boards**: breadcrumb TopBar (neutral DAY badge) → two-tone heading (date in white / "N products rising" in green, 30pt) → Tabs → **QueryResult** (query and results as one object, with the first row's multiplier as the ActiveCell). v3 removes the StatStrip: the row count is already in the heading and ×489 is already in the first row, and a number repeated on the same screen is noise. **The QueryBlock must be true**: if it says `order by growth desc`, the table really is sorted by multiplier in descending order. (The first build wrote desc but sorted ascending, a flaw any programmer would mock at a glance.)
- **detail**: breadcrumb → icon + name + source badge + launch badge (do not invent labels such as RISING) → secondary name → metric card (`from → to` on the left; the multiplier in mono 26 green, right-aligned on the same baseline, which in v3 replaces the undersized badge of the second build; gray bars plus a green today bar) → "Why it's rising" Callout → "What it is" paragraph (`fgLight`) → RowInspector (the id row carries a copy icon on the right) → bottom buttons. Primary button copy does not use an ASCII colon.
- **ask**: an AI Assistant panel: eyebrow → two-tone, three-line heading → subtitle → **ContextCard** (v3: in the second build, the 250pt middle section held only a nearly invisible dot grid and was still a void) → suggestion rows → Composer. The dot grid covers only the heading area; the bottom glow is retained.
- **me**: an AuthForm-style sign-in page (a large "Sign in" title + two fields for phone number and verification code + primary button) → **ConnectCard** (Connect to my agent) → SETTINGS list (Conversation history / About) → mono footer. Redundant states such as "Not signed in yet / Signed out" no longer appear; the placeholder never shows a fake phone number.

## 6. Don'ts

- Do not draw the Supabase lightning-bolt logo, and do not write the word "Supabase" anywhere in the interface.
- Do not use neon-green glowing text, large green background blocks, or gradient buttons.
- Do not use the default iOS List grouped style with its gray background; do not use system blue.
- Do not fabricate data: every number comes from the app's real data (derived values such as counts and maximums are fine).
- Leave no voids: any vertical gap > 80pt must be carried by structure (Composer, form) or by very faint atmosphere (dot grid / glow). (v2)
- Console grammar must be true: queries, types, and key names must match the data shown on screen. (v2)
- Never repeat the same number on one screen. A screen shows ≤ 3 independent stroked containers, and related ones (a query and its results) must be merged. (v3)

## 7. Revision History

- v1: set the tone: neutral near-black, hairlines, a mono skeleton, two-tone headings, QueryBlock / DataTable / RowInspector.
- v2 (after reviewing the first build): the green budget (one class of green per screen); the QueryBlock must be true (table sorted by multiplier, descending); added StatStrip / Callout / AuthForm / SidebarTab / Composer; long body copy lowered to `fgLight`; voids and invented labels prohibited.
- v3 (after reviewing the second build): QueryResult merges query and results; the ActiveCell's green ring becomes the sole focal point; StatStrip removed (same-screen repetition); ContextCard fills the middle of ask with real context; ConnectCard promotes "Connect to my agent"; the detail multiplier becomes large green type and the id gains a copy icon; added two Don'ts: "≤ 3 boxes" and "no repeated numbers."
- v3 final (three revisions of the third build): ContextCard icons changed from stacked to a non-overlapping row; inline text may not wrap; the date that did not fit was removed. Each time, this file was changed first, then the code, then the screens were re-rendered.

## 8. Open Issues and Next Steps

- me: roughly 120pt of empty space remains between the settings list and the footer. A next step is to turn the footer into a console-style bottom status bar (version + date, mono, hairline above) that sits flush against the tab bar.
- boards: the result table shows only through row 5, and the last row is cut in half by the tab bar. A pagination footer reading `showing 6 of 6 rows` at the bottom of the table would give the clipped row a clean close.
- ask: the heading-area dot grid starts immediately below the TopBar and clashes slightly with the breadcrumb. It could begin 8pt below the eyebrow instead.
- The brand app mark is a green square on all four screens, which conflicts slightly with "one class of green per screen." Consider a `surface2` background with a green glyph.
