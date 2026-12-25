# Arc · Mobile Design Language (arc-v2)

> An independent design language study, **inspired by Arc** (the browser from The Browser Company). This is not an official specification. It ships no commercial font files and uses none of Arc's logo, official illustrations, employee signature artwork, or photography. Fonts are referenced by family name only, alongside system and open-source substitutes.
>
> Version: v3 · 2026-12-06 (see §10 for the evolution log)

## 0. Evidence (where this spec comes from)

- arc.net's own stylesheet (captured 2026-12, when the page had already become the "A farewell to Arc" page):
  `--colors-brandBlue:#3139FB`, `--colors-brandRed:#FB3A4D`, `--colors-brandOffwhite:#FFFCEC`,
  `--colors-brandDarkBlue:#000354`, `--colors-brandDeepBlue:#2404AA`, `--colors-focusOutline:#96C4FF`;
  `theme-color` = `#3139FB`.
- Font declarations: `--fonts-sans: Marlin` (a custom, quirky grotesk for headings), `--fonts-softSans: Marlin Soft SQ` (soft squared corners),
  `--fonts-body: InterVariable / Inter`, `--fonts-mono: ABC Favorit Mono`.
- Style variables the farewell page uses to recreate the product: the pink Space `--arc-bg:#ff8a91`, and folder colors purple `#8d7bff` / orange `#fa3…` / blue `#09c9fc` / green `#1deeb7`.
- The product itself (from long-term use): the vertical sidebar, the Favorites tiles, the Pinned / Today divider, Spaces with one color each that swipe left and right, the theme dial with its gradient and grain, web content set as a rounded card inside a colored window frame, and the command bar that floats up on ⌘T.

## 1. Soul: what makes it Arc with the logo covered

1. **The Frame — the first law.** Every screen is built the same way: one saturated Space color fills the whole screen as a grainy gradient, and an off-white paper card sits inside it. The left, right, and bottom edges each reveal **8pt** of color. The paper card runs all the way to the bottom of the screen, and its bottom corners are **concentric** with the device corners.
   That thin colored edge plus rounded paper is the silhouette in every Arc screenshot. A screen without the Frame is not Arc.
2. **Sidebar above, web page below.** The exposed top of the Frame (above the paper card) is Arc's sidebar, transplanted: the Space name, the command field, and the Spaces switcher. Inside the paper card is the "web page" — the actual content.
3. **Spaces = categories.** Each category has one color; switching categories changes the color of the room. The current Space is a white pill; the others are "color dot + white text".
4. **The command bar.** Input is always a white rounded panel with a heavy shadow and a blue cursor, with suggestions below and one highlighted row.
5. **Friendly, quirky typography.** Large headings are tightly tracked and unafraid of size. Multipliers use soft-squared numerals. Machine information such as URLs, package names, and version numbers is set in monospace.
6. **What is selected is a lifted white.** In Arc's sidebar the current tab is a floating block of white. On off-white paper that becomes **pure white + a 1pt-scale shadow + a hairline stroke**, like a smaller, whiter slip of paper resting on the page. Never use a low-opacity brand color as the selected background — on off-white it turns muddy gray.
7. **A human sign-off.** Arc's farewell page closes with handwritten signatures from the whole team. An app is allowed exactly one handwritten signature (the footer of the Me screen). It spells the product name in Latin letters, never in Chinese characters, and never imitates any real person's signature.
8. **Warm, not childish.** Color is bold; components are restrained. Rows have no background boxes. No stacked frosted glass, no glow.

## 2. Color

| token | Value | Usage |
|---|---|---|
| `space.blue` | `#3D45FF` → `#3139FB` → `#2404AA` + a top-right `#8D7BFF` halo (40%) + a bottom-left `#FB3A4D` afterglow (18%) | The default Space (for example, "Feed"). Arc's themes are multi-color gradients; a single corporate blue degrades into a "blue template" |
| `brand.red` | `#FB3A4D` | The only hot-spot color: the top multiplier, the series peak |
| `paper` | `#FFFCEC` | The paper card (Arc's off-white, not pure white) |
| `ink` | `#000354` | Body text and headings on paper (deep navy, not black) |
| `ink.2` / `ink.3` | `#000354` 60% / 38% | Secondary text / annotations |
| `ink.hair` | `#000354` 8% | Dividers on paper |
| `select` | `#FFFFFF` + shadow y1 blur3 `#000354` 10% + 0.5pt `#000354` 8% stroke | The "selected tab" on paper (lifted white) |
| `tint` | `#3139FB` 8% | **Used on white only** (the avatar base inside a white slip). On off-white paper, place `space.blue` line icons directly with no base — 8% blue over off-white turns gray in the same way |
| `on.space` | `#FFFFFF` / 72% / 50% | Three levels of text on the Frame |
| `pill` | `#FFFFFF` 18% (resting) / 100% (selected) | Pills on the Frame |
| Other Spaces | Red `#FB3A4D`, purple `#8D7BFF`, green `#1DEEB7`, orange `#FFAA33` | Category color dots |

## 3. Typography (family names only)

- Headings / large numerals: Marlin → on iOS use **SF Pro Display Semibold / Bold, tracking -2%**; open-source substitutes are Inter Display and Geist.
- Soft-squared numerals (multipliers, counts): Marlin Soft SQ → **SF Pro Rounded Bold**; open-source substitutes are Nunito and Varela Round.
- Body: Inter → SF Pro Text. Chinese text always uses **PingFang SC** (Semibold for headings, Regular for body, Light is prohibited).
- Machine information: ABC Favorit Mono → **SF Mono**; open-source substitutes are Space Mono and JetBrains Mono.
  **Monospace is for pure ASCII strings only** (URLs, package names, version numbers, `14 DAYS`). CJK text set in monospace is forced into one cell per character and looks poor.

## 4. Shape and proportion

- Frame inset 8pt. Paper card top corners 24pt; bottom corners = device corner radius − 8 ≈ **54pt** (iPhone 17 Pro). The paper card ignores the bottom safe area.
- Paper card shadow: y2 blur10 `#000354` 25%.
- Favorites / small tiles: 12pt radius. Tab rows: 12pt radius. Command bar panel: 16pt radius, shadow y14 blur30 `#000354` 30%.
- App icons (the favicon slot) are clipped to a 22% continuous corner radius, **plus a 0.5pt `#000354` 10% stroke** (a white-background icon would otherwise disappear on off-white paper).
  Icons are a fixed size inside cards; never let card height grow without limit to follow content or a Spacer.
- Series bars: low-value bars have a minimum height of 3pt (a thin line). **Never use "minimum height = bar width"** — that turns a run of low values into dots, which read as a page indicator.
  The peak (the bar with the maximum value) uses `brand.red`; all others use `space.blue` 20%.
- A list row's secondary text carries only the one sentence that **fits on a single line** (the tagline). Longer sentences that do not fit (such as the explanation of why an item is rising) appear only in the expanded state or on the detail screen.
  A column of ellipses is unacceptable.

## 5. Material

- The Frame = a three-stop linear gradient + grain (1px noise, half white and half black, total opacity ≈ 6%).
- The paper card has no texture. Elements on the Frame (pills, the command field) carry a single layer of 18% white; never stack a second layer.

## 6. Signature components

- **Space header**: one row at the top of the Frame. On the left, the Space name (white, bold) + the date; on the right, two circular 18% white buttons ("+" for Ask, an avatar for Me).
- **Command field**: a long 18% white pill on the Frame, with a magnifying glass + placeholder text.
- **Spaces switcher**: a row of "color dot + name". The current item is an off-white pill and its text becomes `ink`. All five items must fit within one screen width (13pt, compact padding) and must never be clipped by the screen edge.
- **Tab row (on paper)**: icon + name + tagline + a multiplier on the right (soft-squared), with a `from → to` line beneath it (small, ink.3). No background.
  The selected row = a lifted white `select` slip, which expands to show a large red multiplier, the series bars, and the explanation of why the item is rising.
- **URL capsule**: on the Frame of the detail screen, showing the source domain and package name in monospace.
- **Command bar**: a floating white panel on paper, with an input row + suggestion rows, the first row highlighted, and a blue cursor.

## 7. Skeletons of the four screens

- **Ranking**: top of the Frame = Space header + command field + Spaces switcher. Paper card = the "Today" list, sorted by multiplier in descending order: 01 is the expanded tab
  (a large red multiplier + the explanation of why it is rising), and 02–06 are ordinary tab rows.
- **Detail**: top of the Frame = back + URL capsule + share. Inside the paper card: icon + title, the multiplier, the series bars (peak in red, the rest in 20% blue, with the labels `14 DAYS` / `TODAY` beneath),
  the explanation of why it is rising (set in a white `select` slip, which is this screen's "current tab"), a description of what the item is, and finally a three-row information table (source / release / metrics) to close.
- **Ask**: the top of the Frame carries a large title (48pt scale) and a subtitle (white), so the paper card begins only at the middle of the screen. Inside the paper card is the command bar: an input row + suggestions,
  where the first row is a white `select` slip + a blue return key.
- **Me**: top of the Frame = a large title. Inside the paper card: sign-in is a white `select` slip (avatar + "Sign in" + "Phone number + verification code" + a blue circular arrow on the right;
  the same word never appears twice, and no copy is invented just to fill out the structure); settings tab rows; and a footer with the product name as a handwritten signature (blue ink, slightly slanted) + the product name in small type.

## 8. Off-limits

- Do not draw Arc's logo or any variation of it; do not use official illustrations or signature artwork.
- Do not use pure black text; do not use system blue; do not make gradient buttons.
- Do not introduce a second saturated color on paper (the `brand.red` hot spot and the `space.blue` cursor / selection are the exceptions).
- Do not let a full screen be color with no paper (that is a "blue theme template", not Arc).

## 9. Open issues

- Roughly the lower 1/3 of the Ask paper card is empty. This is where the keyboard rises; do not invent content to fill it. In a real app, the keyboard occupies this area.
- The empty middle of the Me screen is held up by the footer signature. If more settings are added later, the signature still sits at the very bottom.
- Light-Frame Spaces (pink `#FF8A91` and others) and the color change after switching Spaces have not been built; this spec has validated only the default blue.
- Chinese has no quirky grotesk equivalent to Marlin; it can only be approximated with PingFang at a bold weight + tight tracking.

- Grain makes PNG exports large (2–5MB each) and is visible on a real device only at close range. Keep it, but do not strengthen it further.

## 10. Evolution

- **v1 → v2**: In v1, the Ranking and Me screens were full-screen blue + translucent white boxes, which read as a frosted-glass template; only the detail screen's "Frame + paper" looked like Arc at a glance.
  The Frame was therefore promoted to the first law and unified across all four screens. The paper card was extended to the bottom edge with concentric corners; background boxes were removed from rows; monospace was restricted to ASCII;
  and the bottom Spaces bar was moved to the top (the bottom edge is reserved for paper).
- **v2 → v3**: The Frame held up, but "brand blue at 7%" as the selected background turned muddy gray on off-white. It was replaced with "lifted white" and written in as item 6 of the Soul section.
  The minimum series-bar height changed from "= bar width" to 3pt (curing the dot problem); list secondary text now uses the tagline only, and a column of ellipses is prohibited; icons gained a hairline stroke;
  the Frame gradient gained a purple halo and a red afterglow; the Me screen gained its single handwritten signature as a sign-off; and the Ask title was enlarged, pushing the paper card to the middle of the screen.
- **Minor fix within v3**: Reviewing the renders showed that the `tint` icon base also turned gray on off-white, from the same root cause. The rule became "no base on off-white; use tint only inside white slips", and the screens were re-rendered.
