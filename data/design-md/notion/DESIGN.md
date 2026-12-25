# Design System Inspiration of Notion · v2

> An independent design-language study, inspired by Notion. It ships no commercial font files and uses none of Notion's illustrated characters, official photography, or logo.
> Sampling: on 2026-12-06 the `notion.com` homepage was captured with headless Chromium (desktop 1440 / mobile 393) and the CSS variables of its `tatami` design system were parsed. In-product block colors, property rows, and database views come from long-term observation of the Notion app.

## 1. Soul: a blank sheet that grows its own structure

Cover the logo and Notion is still recognizable. What gives it away is not a color but **the grammar of the "page"**:

1. **Page anatomy**: (an optional cover strip) → one large page icon (an emoji or small image) → a single line of very large bold title → a run of gray "property rows" (icon + gray label + value) → body blocks. Everything in Notion takes this shape.
2. **Blocks**: paragraph, heading, `▸` toggle, gray-filled callout (with an emoji on the left), quote with a black vertical rule on the left, `•` list, `☐` to-do, divider. There are no card shadows, only blocks.
3. **Databases**: the same data can switch between "view tabs" (table / board / list / chart). Column headers carry small type icons (`Aa` text, `#` number, `◉` select). Select values are **pale-tinted, square-cornered tags** (3px radius, light fill, dark text), and the table ends with a "Count" summary row.
4. **Black and white first; color comes only from content**: the interface itself is warm white paper and near-black ink. Color appears only in the nine "Notion colors" a user assigns to blocks and tags, and always as a low-saturation tint.
5. **The restraint of a tool**: hairlines, small gray text, almost no shadows. The only "brand action" is the **pure black primary button** (on the marketing site, "Get Notion free" is a black pill).

In one sentence: **it should feel like a carefully organized document, not an app.**

## 2. Color

### 2.1 Paper and ink (from notion.com `--tatami-color-gray-*` and `alpha-black-*`)

| Token | Hex | Usage |
|---|---|---|
| `paper` | `#FFFFFF` | Page background. A Notion page is always white paper. |
| `paperWarm` | `#F6F5F4` | Sidebar, input fields, default callout fill, property hover fill (tatami gray-200) |
| `paperWarm2` | `#F9F9F8` | One step lighter; table header and summary row (gray-100) |
| `hairline` | `rgba(0,0,0,0.08)` | The only stroke (tatami `--border-color-regular: #00000014`) |
| `hairlineStrong` | `#DFDCD9` | When a solid line is required (gray-300) |
| `ink` | `#191918` | Titles, primary text (gray-900; ≈ alpha-black-900) |
| `ink2` | `#37352F` | Body text; the classic in-product Notion ink |
| `muted` | `#787774` | Property labels, descriptions, secondary information |
| `faint` | `#A39E98` | Timestamps, placeholders, table headers (gray-400) |

### 2.2 Brand actions

| Token | Hex | Usage |
|---|---|---|
| `black` | `#000000` | Primary button, send button, underline of the selected view tab |
| `blue` | `#2383E2` | Links, focus, the "AI is working" indicator (notion.com notetaker blue; in-product button blue). At most one instance per screen. |

### 2.3 The nine Notion colors (tags and callouts only; always "pale fill + dark text")

| Name | Text color | Tag fill | Block fill |
|---|---|---|---|
| Gray | `#787774` | `#E3E2E0` | `#F1F1EF` |
| Brown | `#9F6B53` | `#EEE0DA` | `#F4EEEE` |
| Orange | `#D9730D` | `#FADEC9` | `#FBECDD` |
| Yellow | `#CB912F` | `#FDECC8` | `#FBF3DB` |
| Green | `#448361` | `#DBEDDB` | `#EDF3EC` |
| Blue | `#337EA9` | `#D3E5EF` | `#E7F3F8` |
| Purple | `#9065B0` | `#E8DEEE` | `#F6F3F9` |
| Pink | `#C14C8A` | `#F5E0E9` | `#FAF1F5` |
| Red | `#D44C47` | `#FFE2DD` | `#FDEBEC` |

Tag text is always `#32302C`, not the text color. The left-hand text color is used only for colored text.

### 2.4 Proportions
White paper ≥ 75% · warm gray surfaces ≤ 12% · ink ~10% · nine colors + blue ≤ 3%. **No large areas of color.** Color is a sticky note, not wallpaper.

## 3. Typography

| Role | Notion uses | What we use on iOS |
|---|---|---|
| UI / heading sans-serif | NotionInter (a custom Inter) | SF Pro (system), with PingFang SC for Chinese. Inter is not embedded. |
| Serif page style | Lyon Text | New York (`.serif`), Latin only; skip it where no suitable CJK serif exists |
| Monospace | iA Writer Mono | SF Mono (`.monospaced`), for numbers, code, and counts |

### Type scale (pt)
| Name | Size / weight / tracking | Usage |
|---|---|---|
| `pageTitle` | 32 / bold / -0.6 | Page title (Notion H0) |
| `h1` | 24 / semibold | Block heading 1 |
| `h2` | 19 / semibold | Block heading 2 |
| `body` | 16 / regular / line height 1.5 | Body text |
| `row` | 15 / medium | Database row title |
| `prop` | 14 / regular / `muted` | Property label |
| `meta` | 12 / regular / `faint` | Table headers, counts, breadcrumbs |

Rule: **headings are bold and tight; body text is loose and gray.** Use only four weights: regular / medium / semibold / bold.

## 4. Shape and elevation
- Radii: tags 3, blocks/callouts 4, buttons 6, input fields/popovers 10. The pill shape is reserved for the primary CTA.
- Elevation = hairlines + warm gray fills, **no drop shadows**. The one exception: floating menus and input fields use Notion's three-layer soft shadow `0 0 0 1px rgba(15,15,15,.05), 0 3px 6px rgba(15,15,15,.1), 0 9px 24px rgba(15,15,15,.2)` (halved on mobile).
- Horizontal margins 20; block spacing 4–8; 12 between paragraphs; 12 between the page icon and the title.

## 5. Signature components
1. **Root page top bar = workspace switcher**: an 18pt black square (5pt radius) holding the workspace initial in white + the workspace name in semibold + `⌄`; on the right, `···` and the compose icon `square.and.pencil`. **The root page has no back arrow.** Only subpages use the `‹ Parent page / Current page` breadcrumb.
2. **Page icon = a Notion-style icon, not a realistic emoji**: use a monochrome line icon, tinted with one of the nine "text colors", at 34–36pt, **weight light**. Regular-weight strokes look like clip art at 40pt; Notion's own icons are thin-lined. Realistic Apple emoji carry too much detail above 50pt (the fine print on a newspaper, the blue silhouette) and look cheap once enlarged. Emoji are allowed only at ≤ 20pt, in callouts and inline.
3. **Page header**: icon → 32–34pt bold title (tracking -0.6) → **at most 2** property rows (30pt tall). Property row: a 16pt gray line icon + gray label on the left (column width 104), value on the right.
4. **First-screen rule**: on a page that contains a database, the database header must fall within the top 45% of the screen. The page header is the nameplate, not the content.
5. **View tabs**: the selected tab is black semibold text + a 2pt black underline; the rest are `muted`. A hairline runs the full width beneath.
6. **Database table**: 12pt `faint` header row, each column with a type icon (`Aa` name, `↗` number, `#` multiplier). 0.5pt hairlines between rows; vertical hairlines between columns are optional. The table ends with "Count N". Name cell = page icon (an app icon at 24pt, 5pt radius, with a **0.5pt hairline stroke**, since a white-background icon otherwise floats off the page) + name in medium + one line of gray description.
7. **Numbers shown as bars** (Notion number property "Show as: Bar"): do not express a multiplier with rainbow tags. Use a thin 4pt-tall bar + a monospaced number to its right. The bar is log-scaled, **single-color ink**, on a `#EFEEEC` track. The whole column varies only in length, never in color. Color is for categorizing, not for ranking magnitude. **The number sits tight against the end of the bar** (spacing 8); never leave a wide gap between the two. Inside a property row, the bar is a fixed 96pt wide.
8. **Cover**: a solid color (one of the nine block fills) or none, 72pt tall on phones (at 96pt it reads as an empty yellow wall). **No data in the cover**: a bar-chart cover collides with the page icon and has no axes. The page icon straddles the cover's bottom edge, half overlapping.
9. **Chart block** (Notion Charts): a hairline frame with radius 6, with a small caption line above it (icon + name · range). Inside, 3 very faint gridlines; bars have a 2pt top radius in warm gray `#DFDCD9`, and **the most recent bar is blue `#2383E2`** with its value labeled above. End labels along the bottom: "14 days ago … Today".
10. **Callout**: warm gray or a nine-color tint fill, 4pt radius, an 18pt emoji on the left, 15pt text. One sentence that **fits on one line**, never a paragraph.
10b. **Page mention (@mention)**: an inline 16pt page icon + name in medium + a 0.5pt gray underline (2pt below the text, `muted` at 40%). This is Notion's most intimate mark: one page named in the middle of a sentence. Use it wherever a callout or AI answer refers to a specific product. **A mention never wraps** (single line, no compression). When a line runs out of room, drop secondary numbers first (such as from → to) and keep only "name + multiplier"; otherwise a product name gets split across two lines mid-word.
11. **Quote block**: a 3pt black vertical rule on the left, 16pt text.
12. **Slash-menu popover** (suggestions on the Ask screen): white fill, 10pt radius + Notion's three-layer soft shadow, 12pt `faint` group header. Each item = a line icon in a 36pt warm-white square with a hairline stroke + a 15pt medium title + a 13pt gray description. It floats directly above the input field, as if `/` had just been typed.
13. **AI input field**: white fill, 12pt radius + hairline + soft shadow. An `@` context pill at bottom left; a 30pt black circular send button at bottom right.
14. **Sidebar-style list** (the Me screen): 12pt `faint` group headers (such as "Pages" and "Workspace"). Rows are 44pt = a 22pt hairline-stroked square icon + 15pt text + a gray value on the right. No dividers; groups are separated by whitespace.
14b. **Whitespace needs a center of gravity**: when content does not fill the screen, never let all the empty space pile up at the bottom. Choose one of two approaches: (a) center the main block vertically in the remaining space (the title block on the Ask screen); (b) pin the secondary group to the bottom (the "Workspace" group on the Me screen), so the whitespace falls in the middle and reads as breathing room rather than "unfinished".
15. **Default avatar**: a `muted` line-drawn figure inside a warm gray circle (`#F1F1EF`). No emoji silhouettes.
16. **Bottom toolbar**: 4 line icons (Home / Search / AI / Me). Selected is ink, unselected is `faint`. **Never use `.fill` solid variants.** A hairline runs along the top edge.

## 6. Four-screen mapping for a sample app

The example below maps the system onto a daily app-ranking product with four screens.

- **boards**: the root page. Workspace-switcher top bar → an orange thin-line "newspaper" icon + the title "November 25" → 2 properties (date / today's item count) → a one-line callout "Today's biggest mover: @mention ×N" (computed from the data) → view tabs (driven by the app's segment data) → a three-column table (name / daily installs from→to / multiplier bar) → count.
- **detail**: `‹ Daily Ranking / Name`. A solid yellow cover → the app icon straddling the cover → the name as the large title + a gray one-line purpose → properties (source tag / metric / multiplier / release date) → **the chart block immediately after the properties** (data comes before explanation and must be visible on the first screen; placed last, it gets pushed off-screen) → H2 "Why it rose" + callout → H2 "What it is" + quote block.
- **ask**: a ✦ icon + a large headline + a gray subtitle, vertically centered in the remaining space above; the slash-menu popover (3 suggestions) + the AI input field anchored to the bottom.
- **me**: the default avatar + the "Me" title + a gray "Phone number + verification code" line + a black sign-in button; a sidebar-style "Pages" group (the profile rows); a "Workspace" group (the black square with the workspace initial + a footer line) pinned to the bottom.

## 7. CJK typography
- Interface strings written for a Chinese-language UI always use full-width punctuation (the full-width colon and comma in place of ASCII `:` and `,`). Source content is left unchanged.
- Never apply negative tracking tighter than -0.6 to CJK headings; bold characters will smear together.

## 8. Don't
- Don't use walls of shadowed cards, gradient backgrounds, or glassmorphism.
- Don't use large colored buttons; the primary button can only be black.
- Don't use "app cards" with a radius of 16+; Notion is a document, not a card feed.
- Don't use Notion's illustrated characters, official logo, or the Notion AI face.
- Don't use rainbow-colored tags to express magnitude (use number bars).
- Don't use large realistic emoji as page icons.

## 9. Evolution log
- **Revision 1 → Revision 2**: the first pass read as Notion at a glance, but felt like an "editor screenshot template". Changes: page icons switched to line icons; the first-screen rule (database within the top 45%); multipliers became number bars; table layout + icon strokes; data removed from the cover, with the chart block standing on its own; the root page top bar became the workspace switcher; suggestions became a slash-menu popover; the Me screen moved to sidebar grouping + the default avatar; the toolbar dropped solid icons.
- **Revision 2 → Revision 3**: the second pass already "was Notion"; the table and number bars made the home screen look like a carefully maintained database for the first time. Harsh critique: the chart block was pushed off-screen; the 96pt cover was an empty yellow wall; a wide gap separated bar and number in the property rows; the Ask screen had a 500px void in its middle and the bottom 1/3 of the Me screen was empty; the newspaper icon's strokes were too heavy; the callout wrapped onto two lines. Changes: the chart block follows the properties directly, the cover is 72pt, the number sits tight against the bar end, whitespace gets a center of gravity (centered / pinned to bottom), icons use light weight, callouts stay on one line, and the new "page mention" component was added.
- **Revision 3 touch-up**: review of the rendered screens showed the mention inside the callout being squeezed into a line break → "a mention never wraps" was written into §5-10b first → the from → to figures were removed from the callout and the mention was fixed to a single line → the screens were re-captured.
