# Raycast v2 — Mobile Design Language (inspired by Raycast)

> An independent design language study, not an official Raycast specification. It names font families and their system or open-source substitutes only, and ships no font files. It does not use the Raycast logo, mascot, or any official imagery.
> Version: revision 3 (2026-12-06) — see "Evolution" at the end

## 0. In One Sentence

**A command window floating in a dark red afterglow: a large search bar on top, a column of single-line results in the middle, and an action bar with keycaps at the bottom.** Every piece of information should feel like a result that was just typed into existence, not a magazine page that was laid out.

## 1. Six Things You'd Recognize With the Logo Covered

1. **The Window**: Content is not spread flat across the screen. It sits inside a dark, rounded window — `#111217`, a 0.75pt `#8E8C90` stroke at 20%, and a 1px inner highlight of white at 10% along the top edge. Outside the window is the darker `#07080A`. **The window must float: when content is short, the window hugs it and reveals the afterglow beneath; only long content fills the screen. No empty area larger than 1/4 of the screen is allowed inside the window.**
2. **The search bar is the title**: The first band of the window (56pt) is a large, borderless input row with a gray placeholder and a dropdown accessory (filter) on the right. There is no conventional large title.
3. **Single-line result list + detail split**: Icon + title + a gray subtitle on the same line (truncated, never wrapped) + a trailing accessory. The selected row is a rounded highlight of white at 7%, and **the selected item's detail expands directly below the list (List + Detail split)**. This is Raycast's true information density, and it conveniently fills a phone's vertical space.
4. **Action Bar + keycaps**: A 44pt bar at the bottom of the window, with context on the left and "Primary Action ↵ | Actions ⌘K" on the right. Keycaps are this brand's alphabet.
5. **Dark red afterglow**: The screen background fades at 135° from `#422629` in the top-left corner into `#111217` and then to near black. A diagonal band of red light must be **genuinely visible** (an earlier revision pushed it off-screen), cutting in from the top-right corner and passing behind the window, catching the window's edge slightly. Red is light, not paint.
6. **The ⌘K action panel**: An overlay one step brighter than the window (`#1B1C1E`), with "Search actions…" at the top and action rows with icons and keycap shortcuts below. It is Raycast's most screenshotted moment, and the detail screen shows it open by default.

## 2. Tokens (observed from raycast.com's public CSS, then adjusted for mobile)

| Role | Value | Notes |
|---|---|---|
| canvas | `#07080A` | Outside the window; near pure black with a slight cool cast |
| wallpaper | 135° `#422629 → #111217 → #07080A` | Covers the top half of the screen only |
| window | `#111217` | Window body |
| surface-2 | `#18191A` | Secondary blocks and input fields inside the window |
| surface-3 | `#313133` | Pressed state / separator blocks |
| hairline | `#242728` or white 6% | Dividers inside the window |
| window-stroke | `#8E8C90` @ 20% | Outer window stroke, 0.75pt |
| top-highlight | White 10%, 1px, top edge only | Applied to every elevated element |
| ink | `#F4F4F6` | Titles |
| ink-2 | `#C2C7CA` | Body text |
| ink-3 | `#78787C` | Subtitles, placeholders, section headers |
| ink-4 | `#5E6366` | Keycap text, disabled |
| red | `#FF6363` | Brand red: selection emphasis, strongest signal, light band |
| yellow | `#FFC533` | Tag |
| green | `#59D499` | Tag / rising |
| blue | `#57C1FF` | Tag / link |
| purple | `#D3B2FF` | Tag |
| tag-bg | Same hue at 15% | Tag background |
| primary-button | White 82% fill + `#18191A` text | Raycast's primary button is light, not red |

Corner radii: window 24, selected row 10, row icon 7, tag 6, keycap 5.

## 3. Typography

- Latin: Inter (the primary typeface on the official site) → on iOS use **SF Pro** (system), which is close enough. Do not bundle Inter.
- Monospace: JetBrains Mono / Geist Mono → on iOS use **SF Mono** (`.monospaced`), reserved for keycaps, numbers, and multipliers.
- Chinese: PingFang SC (system).
- Monospace is for ASCII only (keycaps, numbers, × multipliers). **Never set CJK text or English proper nouns in monospace** (an earlier revision's monospaced `Google Play` tag looked ugly).
- Sizes: search bar 18 regular; section header 12 semibold; row title 15 semibold; subtitle 13 regular; tag 12 semibold mono; keycap 11 medium mono.
- There is no oversized display type. The largest text appears only on the first screen of Ask AI (28 semibold).

## 4. Material and Light

- Window: solid `#111217` (no system Material, because system blur turns gray in dark mode) + outer stroke + inner top-edge highlight + a very faint cool outer glow (`#9AAAFF` at 5%, radius 40).
- Keycap: radial gradient `#0C0D0F → #111214`, 1px top edge of white at 5%, corner radius 5, height 20, text `#9C9C9D`.
- Selected row: white 7% fill, no stroke.
- Light band: 3–5 parallel red bars at 45°, `#FF6363` at 10–18%, Gaussian blur 20, appearing only outside the window in the top-right corner.

## 5. Signature Components

- `RCWindow`: The window container, in three segments (search band / content / action bar).
- `RCSearchBar`: Borderless input + a trailing dropdown accessory (`Activity ⌄`) or an `Ask AI ⇥` keycap.
- `RCSection`: 12pt gray section header with a count on the right.
- `RCRow`: Single-line result. Use the two-line variant only when body text requires it (second line 13pt ink-3).
- Source tags (Google Play and the like) are always neutral: white 8% fill + ink-2 text. Color is reserved for things that carry meaning.
- `RCTag`: Colored 15% fill + text in the same hue. **Multipliers carry exactly one meaning — heat**: ×100 and above gets a solid red fill with dark text; ×20 and above gets a red 15% fill with red text; everything else gets a white 8% fill with gray-white text. Do not use red, yellow, and green (an earlier revision read as a "good/bad" traffic light).
- `RCKey`: Keycap.
- `RCActionBar`: Context on the left, "Primary Action ↵ | Actions ⌘K" on the right.
- `RCMetadata`: Written the way Raycast's detail sidebar is — a small gray label above, a white value below, in a two-column grid with hairlines between groups. Do not use 38pt-tall settings-style rows.
- `RCActionPanel`: The ⌘K overlay. Width ~260, corner radius 14, `#1B1C1E`, outer stroke + top highlight + deep shadow. The first row is highlighted as selected, and each row is icon + text + trailing keycap. **At most 4 actions. It may only cover metadata or empty space, and must never cut through a sentence of body text** (an earlier revision sliced the "What it is" paragraph in half, which looked like a bug). Dim the content behind the panel by 35% so the hierarchy reads at a glance.
- `RCDock`: A capsule outside the window (same material as the window), with three "icon + label" items in a row. The selected item gets a white 8% fill. It is not an iOS tab bar.
- ~~`RCSpark`, a mini bar chart at the end of a row~~ (removed in revision 3): the sample app's series are mostly "flat for a long time, then a spike on the last day". Shrunk to 34pt wide, they collapse into a row of dots and one red line, and read as noise. **A row's trailing accessory holds only two things: monospaced gray text `3→31` + a heat tag.** Raycast's accessories have always been "text + tag".
- `RCChart`: Appears only in the preview area and on the detail screen. Thin bars (bar width ≤ 1.4 times the bar gap), white 14%, minimum height 2pt. **Today's bar is red with a 6pt red outer glow.** A 1px hairline baseline runs along the bottom, with 10pt gray labels "14 days ago / Today" at either end. No chunky blocks, and no equal-height stub bars that read as a dashed line.
- `RCKeycap3D`: A large keycap still life (dark face + an 8pt side skirt along the bottom edge + a top-edge highlight; the red key uses a brand-red gradient + a red cast light). It appears only on ask (a single ⇥) and me (three keys: esc / ⌘ / K). It is the only "object" outside the window, and it carries the brand memory of physical keycap merchandise onto the phone.

## 6. Page Recipes (sample app: a product-trends tracker)

- **boards**: One full-height window. Search bar "Search today's 24 movers…" + `Activity ⌄`. Section "Today · Wednesday, November 25". Six **single-line** results (icon 24, name, gray subtitle, `from→to`, heat tag), with the first row selected. Below a hairline sits the **selected item preview**, which must fill the space down to the action bar: a "Preview" subsection header, a one-sentence title, the × multiplier in large type + `RCChart`, "Why it's rising", "What it is", and a four-cell metadata grid. Action bar: "View Details ↵ | Actions ⌘K".
- **detail**: Back button + icon + name + source. The body reads like markdown: title, large multiplier + bar chart, "Why it's rising", "What it is", and two-column metadata. **The ⌘K action panel is open**, floating at the bottom right (Open Store Page / Copy Link / Ask AI About This Product / Add to Watchlist).
- **ask**: The structure of Raycast AI Chat. The top bar holds the conversation title "New Chat" + `⌘N`. At the top of the content sits a red 3D `⇥` keycap, paired with a line of small text along the lines of "Press ⇥ anywhere to ask" (taken from the app's subtitle copy). Below that is the headline (26, not the 30 of a generic AI landing page). The three suggestions are result rows. **The input sits at the bottom of the window** (a composer, with an "App name · 3000+ products" context chip), and below it the action bar reads "Send ↵".
- **me**: The window hugs its content (a primary sign-in row + 3 preference rows). The afterglow shows outside the window, and a larger set of 3D keycaps (`esc` / `⌘` / a red `K`) sits centered in the lower half of the screen. The red key casts its light onto the ground, with gray footer text tucked directly beneath. The visual center of the keycap group lands at 55% of the distance between the bottom of the window and the top of the dock; it must not hang in mid-air above a large hole. The background no longer adds a red radial light in the bottom-left corner (an earlier revision left an unexplained red haze in the empty space).
- Page switching: the `RCDock` capsule below the window.

## 7. Don'ts

- Don't flood large areas with red. Red may only be light, a dot, or a tag.
- Don't use a feed of stacked cards. Everything is a list row.
- Don't use the system default blue, the default List style, or the default large title.
- Don't draw the Raycast logo or imitate its diagonal-stripe mark. The light band may only be abstract, blurred parallel light.
- Don't allow large empty areas inside the window. Don't use two-line App Store–style lists. Don't use red, yellow, and green to express degree.

## 8. Evolution

- **Revision 1 → Revision 2**: All four screens in revision 1 were "correct but flat". The full-screen window left the lower half hollow, the afterglow was invisible, the two-line list looked like an app store, the multiplier tags became a traffic light, and the dock was an ordinary tab bar. Changes: window hugs content / list + detail split / single-line results / single-hue heat tags / ⌘K panel on the detail screen / composer anchored to the bottom / capsule dock / light band brought into frame / keycap still life.
- **Revision 2 → Revision 3**: The skeleton was right; the problems were all in the honesty of the details.
  - The mini bar charts at the end of rows turned to noise (removed, replaced with `from→to`).
  - The chart's chunky blocks and stub bars looked like a dashed line (changed to thin bars + a glowing red bar for today + a baseline).
  - The ⌘K panel cut through body text (limited to 4 items, covering metadata only, with the content behind dimmed).
  - Source tags used green indiscriminately (changed to neutral).
  - The area below the boards preview was still empty (added "What it is" + a four-cell metadata grid).
  - The large type on ask looked too much like an AI template (added the red ⇥ keycap, reduced the headline to 26).
  - The keycaps on me hung in mid-air amid a red haze (moved down and enlarged, bottom-left radial light removed).
- **Revision 3 retrospective (final)**: All four screens are recognizable with the logo covered — window + search bar + single-line results + keycap action bar + ⌘K panel + red keycap still life. The two worth keeping as references are detail (the ⌘K panel resting on the metadata, today's red bar glowing) and me (three 3D keycaps + the red key's cast light).
- **Known issues (to fix in the next round)**:
  1. On detail, the "Listed" label is half covered by the ⌘K panel. Either let the panel cover an entire metadata row, or switch metadata to a single column so the panel covers only empty space.
  2. On me, the light band outside the window is too wide and reads as a red haze. Narrow it to 8–12pt and raise the opacity contrast so it reads as "a beam of light" rather than "a cloud of fog".
  3. The boards preview still has ~80pt of slack at the bottom, enough for one more result row: "Ask AI About This Product ⌘J".
  4. The ⌘1/⌘2/⌘3 keycaps have no real shortcut meaning on a phone and are purely brand symbols. For a production release, they can be replaced with plain 1/2/3 number keycaps.
