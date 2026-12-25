# Cursor v2 — Design Language (v3 · Final)

> An independent design-language study, inspired by Cursor (Anysphere). It describes character, proportion, and component grammar only. It ships no commercial font files and uses no official logo, cube mark, official screenshots, or photography.

## 0. Soul (One Sentence)
**A warm-black editor canvas: quiet enough that only the text remains, and the only things that light up are the cursor and the line the AI just wrote.**

What makes Cursor recognizable with the logo covered is not "dark plus orange." It is three things:
1. **Warm black, not blue-black**: like toner, like scorched paper. Not the cool gray of VS Code, and not neon cyberpunk.
2. **Editor grammar**: the line-number gutter, file tabs, breadcrumbs, diff `+/−`, ghost-text completion with a `Tab` keycap, `⌘K`, and `@` context chips. This is the interface Cursor shows millions of people every day, and it is more Cursor than any illustration.
3. **Very low volume**: weights are Regular and Medium only, and even large headlines are never bold. Hierarchy comes from size, gray steps, and whitespace.

## 1. Color (Five Warm-Carbon Steps + One Beam of Light)
| Role | Hex | Usage |
|---|---|---|
| Base · carbon | `#14120B` | Full-screen background, warm black |
| Surface · panel | `#1C1A14` | Cards, panels, input fields; one step off the base, separated by a 0.5pt hairline |
| Text · paper | `#EDECE6` | Body text and large headlines (never pure white) |
| Secondary · graphite | `#87847A` | Captions, breadcrumbs, line numbers, units |
| Accent · ember | `#F54E00` | Cursor, active tab, primary button, the highest multiplier; ≤ 3 instances per screen |

Supporting colors (diff semantics only, low saturation): added `#3FA266` (`+` row background at 12% opacity), removed `#D2553F` (`−` row background at 10%). Hairline: `#EDECE6` @ 8%.

## 2. Typography
- CJK and body text: system PingFang SC / SF Pro (standing in for the squared restraint of Cursor Gothic; open-source option: Inter + Source Han Sans).
- Numerals, labels, code: SF Mono (open-source alternatives: JetBrains Mono / Geist Mono / IBM Plex Mono; Berkeley Mono is a commercial font and is not included).
- Weights are 400 / 500 only. Large headlines are 30–34pt Regular, tracking -0.5.
- Small labels are all-lowercase mono at 11pt, like filenames: `boards.md`, `// why`.

## 3. Proportion and Material
- 4pt grid; 20pt page margins; corner radius 6pt (panels) / 4pt (chips, keycaps); app icons 8pt.
- No shadows, no gradients, no frosted glass. Layering = base → surface → hairline.
- There is only one kind of light: the ember cursor (a 2×18pt vertical bar or a block ▍) and its 6% outer glow, shown only at the current focus.

## 4. Signature Components
- **TabStrip (file tabs)**: The top of the page reads as an editor tab bar. The active tab uses paper text with a 1.5pt ember line along its top; the rest are graphite. **v3**: Tabs size to their content and leave empty space on the right, like a real editor. Draw the ember top line as an overlay; never lay it out with a Rectangle that expands to full width, because a single tab stretched edge to edge reads as a navigation bar.
- **Gutter (line numbers)**: Each list row carries a mono line number on the left, `01 02 …`, in graphite at 40%.
- **DiffHunk**: Start → end is written as a two-line diff, `− 6` / `+ 2,935` (a solid 2pt red/green line on the left edge, plus line numbers). The annotation on the right says only `before` / `now`. **v3 correction**: Labeling the first line "previous day" is wrong. The `from` value in the data is a baseline, not yesterday (a series may already sit at 31 on its second-to-last day). Copy must never invent meaning for the data. Bottom row: an oversized mono multiplier (left) plus MiniBars with a `D-13 … today` scale (right), bottom edges aligned. The space to the right of the multiplier must never be left empty.
- **GhostText**: A gray italic completion suggestion plus a single `Tab` keycap. This is the only entry point to "the next step."
- **KeyCap**: `⌘K`, `⇥`, `↵` in small boxes with a 0.5pt stroke.
- **Composer**: The question input is Cursor's Agent input: `@` context chips on the top row; a mode selector and a circular send button on the bottom row.
- **MiniBars** (v2, replacing block-character sparklines): 14 vertical bars, 2.5pt wide with 1.5pt gaps, logarithmic height. The last bar is ember and the rest are paper at 28%. Height is 14pt, aligned to match the name row. **v3**: Bars stand on a 0.5pt hairline baseline, with a minimum height of 1pt, and low-value bars drop to 18% opacity. Without this, 1.5pt squares read in a list as dotted-line noise. **Never draw charts with block characters such as `▁▂▅█`**. SF Mono has no glyphs for them, and the fallback font renders them as broken underlines (verified on device).
- **EditorBlock** (new in v2): Long text sits in a panel with a line-number gutter: a 28pt gutter on the left (mono 11pt, graphite at 45%, numbered per paragraph), comment lines such as `// why it's rising` in diff green at 80%, and body text in paper at 90%. This is the main body of the detail screen. It turns "reading a briefing" into "reading a file."
- **AcceptBar** (new in v2, shipped in v3): The Accept / Reject row from Cursor's inline edit: a small solid ember button (primary action + `⌘↵`) and a hairline-outlined secondary button (secondary action + `⌘K`). In v3 it sits at the bottom of the lead card on boards (`View details ⌘↵` / `Ask AI ⌘K`). Sign-in on the me screen is a full-width ember bar with a single keycap; do not force a secondary button where none is needed.
- **StatusBar**: A 22pt status bar along the bottom in small mono type: branch, date, encoding, like an IDE footer. Tab navigation sits directly above it.

## 4.5 Cursor Rules (v2)
- The cursor must sit flush against the end of the text. Use text concatenation to attach the ember bar after the final character. The cursor is **not allowed** to drift outside the line because of multi-line layout (in one early build, the cursor on the ask headline drifted 90pt off to the right).
- Only one "live" cursor (with the 6% glow) appears per screen. Remove cursors everywhere else.

## 4.6 Layout Rhythm (v2)
- When content does not fill the screen, leave no gap larger than 80pt. Place closing components (Composer, About panel) in the content flow instead of pushing them to the bottom with a Spacer. Leftover space belongs at the very bottom, above the status bar, never in the middle.
- Delete purely decorative fake tabs (such as `why.md` or `series.csv` on the detail screen). Every visible element must map to real data or a real action.

## 4.7 Command Palette Hint (v3)
- Beneath list-style selections (the suggestions on ask), add one line of mono key hints, `↑↓ select · ↵ send · esc close`, in graphite at 60%. This is the signature footer of Cursor's command palette, and it also closes off the whitespace at the bottom.

## 5. The Four Screens
- **boards**: Breadcrumb → 34pt "Today's Boards" headline (the cursor goes here; it is the only live cursor on this screen) → file-tab segments → lead DiffHunk for the top-ranked item: a header row with icon + name + `// today's top`, two diff lines with a line-number gutter, a bottom row with an oversized ×489 sharing a baseline with scaled MiniBars, and an AcceptBar at the foot of the card (`View details ⌘↵` / `Ask AI ⌘K`) → list = line number + icon + name/secondary name + MiniBars + mono multiplier (ember at ≥×100).
- **detail** (feed[0]): Back link `‹ Boards` + a single file tab carrying the item's name → breadcrumb → icon + title → DiffHunk (the 14-day bars are drawn directly to the right of ×10; there is no separate bar chart, since a large standalone chart and the empty space inside the card waste each other) → EditorBlock (why it's rising / what it is / release) → a GhostText bar pinned above the bottom safe area: "Ask AI: is this worth building" + cursor + `Tab` keycap.
- **ask**: askHeadline at 34pt (the cursor follows "Just ask.") → subtitle → **Composer immediately after** (no longer pushed to the bottom) → `// start here` label → three suggestions as command-palette rows (ember `>`, title, description, keycaps 1/2/3) → command-palette footer.
- **me**: A settings-style screen: account block (signed out + sign-in AcceptBar) → settings rows → **About panel** (styled like an editor's About dialog: the app title set large, the developer name, and the key–value pairs `Version 1.0.1` / `Day 24` / `Date Nov 25`, all drawn from the data source) to close the screen. No Spacer-made gaps.

## 6. Don't
- Purple-blue gradients, neon strokes, glassmorphism, emoji icons, bold headlines.
- Fake data or fabricated metrics. Every number comes from the data source.
- Replicas of the official cube logo.

## 7. Verified Signatures (Confirmed on Device)
- boards: an oversized `×489` in ember mono + the red/green `− 6 / + 2,935` diff + 14-day bars on the right (13 hugging the baseline, today's single ember bar reaching the top) + the `Ask AI ⌘K / View details ⌘↵` AcceptBar. This card is the calling card of the whole system.
- detail: the EditorBlock's line-number gutter + green `//` comments + vertical gutter rule make a passage of prose read like an opened file. The GhostText + `Tab ⇥` at the bottom is Cursor's most distinctive interaction metaphor.
- ask: the cursor flush against "Just ask."; the Composer's `@` chips + `∞ Agent ⌄` + `⌘↵` + round ember button; the command-palette footer closing the screen.
- me: a cursor avatar + full-width ember sign-in bar + About dialog (Version / Day / Date all taken from the data source).

## 8. Open Issues and Next Steps
- Series that stay flat for a long stretch and spike on the final day read in MiniBars as a dotted line plus one bar. Consider a "fold" marker for the flat stretch: `··· 12d ···`.
- The left half of the AcceptBar on the boards lead card is empty. The `@@ daily installs @@` source info could move to the left side of that row.
- The bottom Tab row and the status bar together total roughly 72pt, which is slightly heavy. For a quieter result, merge `⌘1/2/3` into the status bar and drop the separate Tab row.
- CJK date strings set in the mono font track too loosely. CJK values in key–value pairs should use PingFang instead.
