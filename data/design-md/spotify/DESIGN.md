---
version: v2
name: Spotify
slug: spotify-v2
description: "Black gives way to content: the interface itself is nearly colorless. Color is sampled from the content, snapped to Spotify's editorial palette, and bled down into black from the top. When no high-resolution cover exists, a code-drawn typographic poster (in the manner of Wrapped cards and editorial playlist covers) stands in as the cover, and the number itself becomes the artwork."
---

# Spotify · Mobile Design Specification (v2)

## 0. Soul (read this first)

What makes Spotify striking on a phone is not "black plus green." It is four things:

1. **Color comes from content, not from the interface.** The interface is #121212 black. Each page takes its color from its content; the color bleeds down from the top and returns to black as it descends. Change the content and the whole page changes climate.
2. **The cover is the protagonist.** Every screen has one square-edged, saturated, full-width "cover." Beyond real album art, Spotify's own editorial playlist covers and Wrapped cards are all **typographic posters**: a block of color, enormous heavy type, and one small logo. An app without large imagery takes this route.
3. **Type sizes are polarized.** Poster numerals and page titles are huge, heavy, and tightly set (tracking -2 to -4). Everything else is white or gray text at 13–16. The middle of the scale barely exists.
4. **Green is the color of "play."** At most one large green circular button per screen, plus a very small number of "happening now" states. Green is never decoration, never a chart color, never a large surface. A screen with no green at all is perfectly fine.

## 1. Color

| token | value | usage |
|---|---|---|
| base | #121212 | Page background |
| elevated | #1F1F1F | About card, input field |
| highlight | #2A2A2A | Unselected chip, pressed state |
| text | #FFFFFF | Titles, primary text |
| subdued | #B3B3B3 | Secondary text (≈ 9:1 against #121212) |
| muted | #7A7A7A | Non-reading text only: rank numbers, separator dots |
| green | #1ED760 | Play button, selected chip, send |
| art(x) | see below | Header gradient, poster, lyrics card, browse cards |

**Editorial palette** (the set Spotify actually uses on its Browse page and editorial covers):
`#E13300 red-orange` `#BA5D07 burnt orange` `#E8115B rose` `#DC148C magenta` `#AF2896 red-violet` `#8D67AB purple` `#1E3264 deep blue` `#477D95 steel blue` `#0D73EC bright blue` `#27856A teal green` `#148A08 grass green` `#8C1932 burgundy`

**Color extraction rule**: extract the dominant hue from the icon (16×16 sampling, 12 buckets, weighted by saturation × brightness), **then snap it to the palette swatch with the nearest hue**. Never use the extracted color directly.
- Rationale: darkening a yellow icon's color directly yields a muddy yellow or olive that reads instantly as an "algorithm color," not a Spotify color. The editorial palette is always saturated and always able to carry white text.
- When an icon is almost entirely white or gray (for example, a blue wordmark on a white background), take its "stroke color" instead. If there is truly nothing to take, use #477D95.

Light appearance: Spotify is dark-only. Force `.preferredColorScheme(.dark)` on the root view. Light tokens exist solely as a fallback for system controls (base #FFFFFF / text #121212).

## 2. Typography

- Latin and numerals: SF Pro (standing in for Spotify Mix). Titles use `.heavy`/`.black`, with tracking from -0.5 to -4 (the larger the type, the tighter).
- Chinese: PingFang SC (system fallback). Semibold is already its heaviest weight; do not apply faux bold. Large Chinese titles take -0.5 tracking.
- **No letter-spaced, all-caps small labels** (`GOOGLE PLAY`, `T O D A Y  # 1`). That is the Spotify of 2016. Today's small labels are 13/bold, sentence case, zero tracking. CJK text never takes positive tracking.
- Scale (use only these):
  - poster 96–120/black: hero numerals on posters (multipliers)
  - display 30/heavy: page titles
  - title 22/bold: section titles / lyrics-card body
  - row 16/semibold: primary list text
  - body 15/regular: body copy
  - meta 13/regular: secondary text (subdued)
  - micro 11/bold: badges, tab labels, small labels on posters

## 3. Shape

- **Icon resolution is a hard constraint.** Source icons are only 132px, which is 44pt @3x. **Maximum display size is 64pt**; anything larger goes soft. Scaled to 240pt as an album cover, an icon dissolves into a white blur. Any large "cover" must be a code-drawn typographic poster, with the icon as a small emblem on it.
- Icons are square with a 4–6pt corner radius. Only people and accounts are full circles.
- Chip: height 32, capsule. Unselected: white at 14% opacity with white text (the glass chip of 2026). Selected: green fill with black text.
- Primary button: green circle, 52–56pt, with a solid black glyph. Secondary actions: a white-outlined capsule or outlined circle.
- List rows have no dividers and no card backgrounds. They rely solely on a 60pt row height and 12pt spacing between image and text.
- Poster / card corner radius: 8 (small) / 12 (large). No nesting, no strokes.

## 4. Making data look like Spotify

- **One number as the cover.** The single most important figure (×489) fills a colored poster the way a Wrapped card does. The number is the body of the poster; units and before/after values are small type at 11–15pt.
- **A chart must actually rank.** Each row leads with its rank (16/bold/subdued), sorted by multiplier from highest to lowest. Rank 1 does not appear in the list; it is the first-screen poster itself.
- Keep only one data point per row: the multiplier on the right (16/bold/white). Before/after values and the curve belong on the detail page.
- **Draw time series as an "audio track," not a line chart.** One round-capped vertical bar (capsule) per day. The last bar (today) is pure white; earlier bars are white at 45%. The shortest bar is still 4pt, so flat days read as rhythm instead of a dead line. As a line chart, a ×489 series hugs the baseline for 13 days and ends in a single vertical stroke, which looks like a broken chart. As bars, 13 short bars plus 1 that hits the ceiling look exactly like a sudden takeoff. They also look like sound, which is Spotify's own language.
- Bar width ≤18pt. With fewer days the bars get wider, and the gaps widen with them. Label the two ends "N days ago" and "Today." The audio track appears only on posters, never in lists.
- Do not invent units for numbers (no "per day" unless the data provides it). Use the `label` supplied by the data source.

## 4.5 One fully saturated block per screen

When a detail page's background, poster, and lyrics card are all the same fully saturated blue, the three layers compete and the page looks like a blue slide deck. The rules:
- Only **one** block per screen uses a fully saturated editorial color: the poster (the cover).
- The page gradient uses a "deep" version of the same hue (brightness ×0.45–0.75), the lyrics card uses a mid value (brightness ×0.6–0.65), and the about card uses elevated gray.
- Color then has three tiers, "cover → ambience → content," instead of three blocks at the same volume.

## 4.6 No dead bands on the first screen

- The first screen (down to the bottom bar) must not contain a horizontal band of empty space >120pt. A gap of roughly 300pt between the cards and the input field on an ask page is a failure. When content is sparse, scale it up: enlarge the title and make the cards taller, and never leave a black hole.
- Do not let a fixed width break text inside a card (a two-character word split across two lines, for example). Subtitles in small cards flow to the card's available width, with no artificially narrow width.
- When the top of the page is colorful content (a collage or gradient), apply a 100pt black scrim beneath the status bar so the time and signal indicators stay legible.

## 5. Page skeletons

- **Chart = top of Home + a ranked playlist.** Chips at the top. The first screen holds one full-width "No. 1 poster": editorial color, enormous multiplier, icon emblem plus name, white curve, and a large green circular button in the bottom-right corner, which is the only green on the screen. Below the poster sit the chart title and one line of real meta, followed by the ranked rows for #2–#6.
- **Detail = the Now Playing page.** Two centered lines of small type at the top ("From the chart" / the chart title), plus a back control. The whole page fades from the icon's color to black. One poster serves as the cover (multiplier, before/after values, curve). Below the poster is a name in "track title / artist" style, a one-line description, and an outlined plus on the right. Further down come the **lyrics card** (large bold type on a color block, holding "Why it's rising") and the **about card** (a dark card holding "What it is" plus the release date). The lyrics card must peek into the first screen.
- **Ask = the Browse page.** The page title uses `askHeadline` directly as poster type (44/heavy, with an extra 40pt of breathing room at the top), and `askSub` is set in gray. The three suggestions become "Browse all"-style colored category cards: two side by side at 150pt tall, plus one full-width card at 116pt tall. Each uses the editorial palette and a bold white title, with a real icon tilted in the corner that is **semantically related** to the suggestion. A "Find playbooks to copy" card, for example, pairs with the app that took off from a single post. One input field per page: a white capsule at the bottom (Spotify's search field is black text on white) with a green circular send button on the right.
- **Me = the welcome page.** This is Spotify's logged-out welcome page. The top half of the screen is a tilted cover collage (6 real icons from the data source, at 64pt, fading down into black). In the middle sit a large title, a green "Log in" capsule, and an outlined capsule with a phone glyph reading "Phone number + verification code." Below are the settings rows (white text / gray subtitle / chevron) and a footer.

## 6. Bottom bar

Spotify has never adopted the system tab bar; even when it adapted to Liquid Glass in 2026, it kept its own. Use a custom-drawn bottom bar here: a gradient from transparent to black, 24pt icons with 10pt labels, white when selected and subdued when unselected. Content may slide beneath the gradient, as it does in Spotify. On a resting first screen, though, key text must not land squarely inside the bottom bar.

## 7. Copy

- Do not fabricate facts. Claiming "sorted by single-day install growth" above a list that is not actually sorted is the most trust-damaging mistake there is. Explanatory copy may be assembled only from data the source actually provides.
- Interface labels (the chart title, "Why it's rising," "What it is," "From the chart") may be added. Keep them to 2–5 words.

## 8. Don'ts

- Large green surfaces, green gradients, green charts.
- Scaling a 132px icon beyond 64pt.
- Using an extracted color directly (it must be snapped to the palette).
- Two input fields on one page.
- A colored icon block on every row, cards inside cards, gray text below 4.5:1.

## 9. Signature moves: quick reference

1. **Number poster**: a full-width editorial color block with a 12 corner radius. The "No. 1 today" label sits top-left and the source top-right. In the center is the multiplier at 116–140/black (tracking -5). Below it runs "label from → to," then the audio-track bars. At the bottom are the icon emblem, the name, and the green circular play button.
2. **Now Playing top bar**: `chevron.down` on the left, two centered lines ("From the chart" / the chart title), `ellipsis` on the right.
3. **Lyrics card**: on an editorial color block one step deeper, white type at 22/bold with line spacing 7 explains "Why it's rising."
4. **Browse card**: an editorial palette block, a bold white title, and a real icon in the bottom-right corner tilted 25° (72pt, half exposed).
5. **White search capsule**: white fill, dark icon and placeholder text, green circular send button at the right end.
6. **Cover-collage welcome page**: real icons at 64pt, tilted -14° and staggered across the top half of the screen, running up under the status bar and fading down into black. Below: a large title, a green capsule, and an outlined capsule.
7. **"New" badge**: the same construction as Spotify's "E" tag, with 9pt black text on a small #B3B3B3 square. Only for items released ≤30 days ago.

## 10. Open issues

- When the detail page is scrolled to the bottom, the last line of text shows faintly through the bottom-bar gradient. Spotify itself behaves this way, but it is not clean enough in a static screenshot.
- Chart rows after #5 are covered by the bottom bar on the first screen, with only half a row showing. Fitting 6 entries on one screen would require compressing the poster to ~340pt.
- Light-colored icons in the list (beige or white ones, for example) jump out against the black background. Spotify does not treat album covers either, and this spec leaves icons untreated as well. If they prove too bright on a real device, consider a 1pt inner stroke of white at 8%.
- The detail page has been built only for the first feed item. A white-background icon resolves to bright blue via "stroke color → palette snap"; palette-snapping results for other icons have been verified only indirectly, on the chart and ask pages.
