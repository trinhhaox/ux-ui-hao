---
name: airbnb-v2
version: "3"
source: "The Airbnb iOS product itself (summer 2025 redesign: dimensional 3D icons, the return of shadows and gradients; listing page, wishlists, Profile, price histogram), not the marketing site"
appearance: light-only
colors:
  canvas: "#FFFFFF"
  ink: "#222222"           # Airbnb's "black" has never been pure black
  ink-2: "#6A6A6A"
  ink-3: "#929292"
  hairline: "#EBEBEB"
  border: "#DDDDDD"
  wash: "#F7F7F7"          # Only for: the backdrop of "modal" surfaces such as search/ask, input fields, chart tracks
  rausch: "#FF385C"
  reserve-gradient: ["#E61E4D", "#E31C5F", "#D70466"]   # Only for the primary button, one per screen
type:
  display: "PingFang/SF 30 · semibold · tracking -0.6"
  section: "22 · semibold · tracking -0.3"
  title: "16 · semibold"
  body: "15 · regular · line spacing +5"
  meta: "14 · regular · ink-2"
  micro: "12 · semibold"
radius: { photo: 20, card: 16, pill: 999, button: 10 }
shadow:
  float: "0 6 16 · black 12%"     # Search pill, floating cards
  pill: "0 2 8 · black 18%"       # Small white badges and round buttons on photos
spacing: { gutter: 24, card-gap: 16, section-gap: 36 }
---

# Airbnb · Mobile Design Specification

## 1. Soul

Airbnb's sense of quality comes from three things: **expanses of pure white, rounded-corner photos one after another, and Rausch pink appearing in exactly one place**.
Text is always the soft black of #222, set in semibold, and rarely spans more than 3 type sizes. Shadows are soft and large, so cards read as physical objects resting on a table.
The 2025 redesign added one more layer: **dimensionality**. Small 3D icons, gradient buttons, and little white pills floating on photos.

Our app has no photos, only a 132px app icon and a string of numbers. The rule:
**Treat each product's icon as that home's "photo."** Enlarge it and set it in a color field diffused from the icon's own colors,
so it reads like the photo that fills the top half of a listing card.

## 2. Structural Rules

1. Home = search pill + category tabs with 3D icons + **several horizontally scrolling listing sections, each with a different theme** (section titles end with ›).
   **A given product may appear only once per screen.** (Lesson learned: pairing a "fastest rising" horizontal row with a vertical "all 24 items" list showed the same 6 items twice, which reads instantly as lazy.)
   Divide sections by **theme**, the way Airbnb does with "Popular homes in Seoul / Available next month in Tokyo": for example, "Taking off at launch" (listed ≤30 days ago) and "Back in the spotlight."
2. Card = a "photo" on the top half + three lines of text: name (semibold) / a one-line description of what it is (ink-2, 1 line) / a numbers row. Card width ≈ 0.42 of the screen width, leaving the edge of a third card exposed.
   A horizontal row must visibly signal that it scrolls further.
3. The small white pill badge at the photo's top-left goes **only to cards that have earned it** (highest multiplier of the day = "Today's Top Mover"; listed ≤30 days ago = "New"). An outlined heart sits at the top-right.
4. Detail page = top photo + centered title + laurel badge bar + **a histogram directly beneath the badge bar** (data is this app's "listing photo" and must appear above the fold)
   + "Why it's rising" and "What it is" + a fixed reserve bar at the bottom.
5. Bottom tab bar: white background, hairline on top, gray outlined icons, with the selected item in solid Rausch.

## 2.1 How to Make the "Photo" (lessons learned)

- The app icon is only 132px: **never enlarge it beyond 96pt**, and use high-quality interpolation. At 128pt it blurs.
- Photo = a color field made by enlarging and blurring the icon itself (saturation ~1.3, with a ~20% white overlay) + the icon + **an elliptical contact shadow beneath the icon**.
  The icon should read as a physical object "standing on a tabletop," like Airbnb's 3D icons, not a sticker pasted on a color block.
- Light-colored icons produce very pale color fields. Accept this, but the contact shadow and the icon's drop shadow must carry the sense of objecthood.
- Lesson learned: at saturation 1.7, the color fields of green and red icons shout like candy-colored blocks, and a row of cards becomes nothing but color. Airbnb's photos are lit by **natural light**.
  The color field should feel like "the ambient light of a photo" and must never be more vivid than the icon itself.

## 3. Color

- The page is white, and only white. The gray wash is reserved for input fields and chart tracks.
- **Rausch appears at most twice per screen**: the selected tab + one primary button (using the reserve gradient).
- Numbers are never colored. The magnitude of a gain is expressed through weight and size, not red and green.

## 4. Typography

- PingFang for Chinese text, SF Pro for numerals. Headings are semibold, never bold/heavy.
- Price-style notation: write the key figure as "**2,935** daily installs," with the number in semibold and the unit in regular.

## 5. Signature Moments

- **Laurel badge bar (Guest favorite)**: an outlined, rounded bar. On the left, two laurel leaves flank a short label. On the right, vertical dividers set off two columns of "large number + small caption"
  (Airbnb's is "4.92 ★ | 120 reviews"; ours is "×10 growth | 31 daily installs").
  Laurel leaves ≥ 40pt with fine strokes, and the label between them at 15 semibold. The laurel is the visual anchor of this bar and must not be smaller than the numbers beside it.
  **The label must be truthful**: unless an item is first for the day, it may not be called a "Dark Horse." Use "Charting Today" throughout. No long sentences inside the bar (an earlier version put the "why" copy here, duplicating the body text below).
- **Price histogram + map price tags**: the price-distribution bar chart from Airbnb's filters (thin bars, rounded corners, a slider track beneath + two white round knobs).
  For the 14-day install curve, only today's bar is Rausch. The rest are #DDDDDD (bars in 30% pink looked washed out, as if they had not finished loading).
  **Float Airbnb's map price tags above the bars**: a white pill with black text at the starting point (the previous day's value), and a black pill with white text for today (the selected state).
  The chart itself says "3 → 31" and no longer depends on text below to explain it. This is the most "Airbnb" data moment in the entire app.
- **Reserve gradient button**: only one per screen.
- **Dimensional 3D icons**: symbol + light-to-dark top-down gradient + top highlight + tinted drop shadow + elliptical ground shadow. Solid-color squares (such as a plain blue "App" square) are prohibited.
  Each icon must be a recognizable object (phone, cube, puzzle piece, globe, flame).

## 6. Screens

- boards: search pill → 5 category 3D icons, with a 2pt black line under the selected item → small date text → section "Taking off at launch ›" → section "Back in the spotlight ›", each scrolling horizontally, with each of the 6 items appearing once.
- detail: photo (≈320pt) → centered title / one-line description / source · listing date → laurel bar → install-trend histogram → Why it's rising → What it is → reserve bar
  (the reserve bar occupies only ~76pt above the safe area, with no further blank strip left beneath it).
- ask: **replicate Airbnb's search modal; do not build an AI chat template**. Gray wash background, with one large-radius white card (askHeadline serves as the "Where to?" title,
  with one outlined input field inside the card and a "Suggestions" list below: each row is a 56pt light-colored rounded square holding a 3D icon + title + subtitle,
  exactly the look of Airbnb's "Suggested destinations" list). **The expanded card wraps its content only and must not stretch to fill empty space** (an earlier version left a large void inside the card).
  Below the expanded card sit two **collapsed white cards** (Airbnb's "When / Add dates" and "Who / Add guests"): a small gray label on the left and a semibold value on the right,
  with values drawn from the app's data (categories to watch = 5 categories; include today = 24 items). The bottom row sits directly on the gray background: an underlined "Chat history" on the left and a Reserve gradient "Ask" button on the right.
  Lesson learned: this screen's content fills the space exactly, and SwiftUI compresses multi-line titles first, so a headline such as "Just ask." gets truncated to "…". **Multi-line large titles are always locked against compression.**
  When space runs short, shrink the suggestion squares (48pt), the collapsed card height (52pt), and the spacing first. Never touch the title.
- me: **when logged out, follow Airbnb's logged-out Profile; do not pretend to have an identity** (a first draft used the logged-in "identity card + two small cards" layout,
  which left 180pt empty on the lower half of the screen, and the "Log in" text inside the card read like a name). Structure: large "Me" title → full-width identity card (dark circular avatar +
  one full-width Reserve gradient "Log in" button + gray text "Phone number + verification code" beneath the button) → two small side-by-side cards (Chat history / About 1.0.1,
  with 3D object icons: speech bubble, book) → a "Connect to my agent" promo card (like "Become a host," with a 60pt 3D chip) → footer pinned above the tab bar.
  Rausch appears only twice on this screen: the Log in button + the selected tab. The avatar no longer carries a pink "+" corner badge.

## 7. Prohibited

- No dark colors, no gradient backgrounds, no large-area frosted-glass backdrops.
- No borders other than row dividers. Cards are separated by shadow or whitespace, not by strokes.
- No Rausch on large areas of text other than text links.
- No piece of data may appear twice on one screen (duplicated lists, the badge bar repeating the body text, a promo card repeating a settings row).
- No honorific labels that are not truthful.

## 8. Still Unresolved (for the next round)

- For light-colored icons (such as a white-background app icon), the "photo" color field is very pale and the detail page's hero image feels empty. Consider giving near-white icons a warm-gray wash color field + a heavier contact shadow.
- The heart on the photo renders as solid gray on light color fields and looks slightly muddy. Airbnb's original behaves the same way, but our color fields are brighter than real photos, so it could change to a pure white outline + a 20% black backing.
- Only the light appearance is built. Airbnb has a dark mode, but the brand's memorable traits (white, pink, soft shadows) all live in light, so a dark version needs a separate specification.
- Category tabs have only a selected state. The empty state when switching to App / GitHub (GitHub repositories with no icon) has not been designed.
