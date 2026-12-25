# Stripe · Mobile Design Specification

> In one line: **reconcile every data point as if it were a transaction.** White paper, gray type, one purple. Numbers take the lead and labels step back. Every object carries an identity (a monospaced ID), a stamp of status (a badge), and a history (a timeline).

## 0. First principle: Stripe's soul lives in the product, not the website

The fluid mesh gradients, the Söhne typeface, and the deep navy of stripe.com belong to the **marketing site**. The Stripe Dashboard and the iOS app (the Sail design system), which millions of people look at every day, are something else entirely:

- **System fonts** (SF Pro / PingFang), with no custom typeface;
- **White backgrounds + very light gray containers**, divided by 1px hairlines, with almost no shadow;
- **One purple**, `#625AFA`, used only for interaction (links, selection, buttons) and for "the current data line";
- **Numbers are larger than words**: a KPI block is always "small gray label on top + large tabular number below + one change badge";
- **Objects are auditable**: monospaced IDs, key-value tables, and event timelines are where Stripe's feel of "serious financial software" comes from;
- **Restraint that borders on cold**: the delight comes from alignment, numeric typography, and one beautiful curve, never from decoration.

That makes Stripe the best fit for an app with **no hero imagery, only plain text and a stream of data**. Read "daily installs rose from 3 to 31" as a "transaction", and present it the way the Dashboard would.

## 1. Tokens

### Color (light mode first)
| Role | Value | Usage |
|---|---|---|
| page | `#FFFFFF` | **The page background is white paper** |
| sunken | `#F6F8FA` | Only for things that are "recessed": input fills, code/ID fills, selected rows |
| hairline | `#EBEEF1` | Dividers, card strokes |
| border | `#D5DBE1` | Input and secondary button strokes |
| ink | `#1A1B25` | Titles, key numbers |
| ink-2 | `#414552` | Body text |
| ink-3 | `#687385` | Labels, secondary information |
| ink-4 | `#A3ACBA` | Placeholders, axis ticks |
| accent | `#625AFA` | Links, selection, primary buttons, the current data line |
| accent-tint | `#F2EBFF` | Selected fills, icon fills |
| success | text `#05690D` / fill `#D7F7C2` | Growth badges |
| info | text `#0570DE` / fill `#CFF5F6` | Neutral notices |
| attention | text `#C84801` / fill `#FCEDB9` | Uncertain states (e.g. "trigger not found") |

Rule: **purple appears in no more than 3 places per screen**; green belongs only to the meaning "up".

### Typography
- Text and numerals: SF Pro / PingFang (system). **All numerals use `monospacedDigit()`.**
- Monospace: SF Mono, **ASCII only** (IDs, axis ticks). Never set CJK text in it.
- Type scale: 11 / 12 / 13 / 15 / 17 / 20 / 28 / 44.
  - KPI number: 44 semibold, tracking -1;
  - Page title: 28 bold;
  - Section title: 17 semibold;
  - Body: 15 regular, line height +4;
  - Label: 13 regular `ink-3`, **a small sentence-case label, never all caps, never bold**.

### Shape and space
- Spacing: 4 / 8 / 12 / 16 / 24 / 32; horizontal page margin 20.
- Corner radius: badge 4, icon 8 (22%), input 10, button 8; **no pill-like, heavily rounded cards**.
- Shadow: only "floating" elements (the bottom action bar, inputs, chart callouts) get a single layer of `rgba(64,68,82,.08) 0 2 5`; everything else relies on hairlines.
- **Structure comes from hairlines and whitespace, not cards**: on white paper, 1px `hairline` rules cut the page into "sections", with 28–32pt between sections. Gray background + white rounded cards = the iOS Settings page, not Stripe.

## 2. Signature moments

1. **Today chart**: a large number + a gray "previous value" + one purple curve with a fading light-purple area fill, and a gray dashed line as the comparison baseline. This is the high point of every data page. **The chart must read like an instrument**: 2–3 horizontal gridlines with tick labels (SF Mono 10 `ink-4`); **the ticks sit in a dedicated 36pt gutter to the right of the plot area and never overlap the curve**; the x-axis shows the first and last dates `11/12 … 11/25` (ASCII, monospaced); the final point gets a "callout readout" (a small floating white label, `11/25 · 2,935`) + a vertical dashed cursor. A curve without ticks is just decoration.
2. **Status badge**: a small square stamp with a 4pt radius, dark green text on a light green fill, with a small arrow, `↑ ×489` (no space between × and the number).
3. **Filter tabs with counts**: a small count chip with a 4pt radius (`accent-tint` fill + accent text) next to the current tab, `Activity 24`. It is the mobile version of "All 24 / Succeeded …" on Stripe's Payments page. (The earlier KPI strip has been removed; see section 6.)
4. **One fact, one place**: the same fact appears only once per screen. The legend (`--- Previous 6`) sits directly under the large number instead of floating in the top-right corner; a unit shared by the whole list goes in the list title (`Top movers · Daily installs`) and is not repeated in the rows.
5. **Monospaced ID + copy**: `googleplay-example.app` appears on the detail page in SF Mono 12, with a copy icon beside it.
6. **Horizontal metadata strip**: a row of small "label/value" columns beneath the amount, separated by vertical hairlines (the hallmark of Stripe's payment detail page).
7. **Event timeline**: a vertical line on the left + small dots, running from "Listed" to "Triggered" to "Today".
8. **Purple text link with an arrow**: `View all →`.

## 3. Components

- **Metric card**: gray label → large number → badge + comparison value → sparkline (purple, 1.5pt).
- **Table row = a Stripe payments list row, number first**: icon 36 | line one "`2,935` in 17 semibold tabular numerals + badge" (the unit appears only in the list title) | line two "**name** in `ink-2` medium · subtitle in `ink-3`", truncated to a single line. Row height ≥ 68, full-bleed (20 padding on each side), with the hairline starting where the text starts. **Do not put the name on the first line and squeeze the number to the right**. That is a generic list; a Stripe list reads the amount first.
- **Tabs**: text tabs + a 2pt purple underline (page level); the current item is purple, the rest `ink-3`.
- **Key-value table**: gray label at 13 on the left, value at 15 `ink` on the right, a hairline under each row.
- **Primary button**: white text on a purple fill, radius 8, height 44; the secondary button is a white fill + border stroke.
- **Input**: white fill, 1px border, radius 8, light shadow; the send button is a purple circle.
- **Tab bar**: the system TabView (iOS 26 glass), with accent as the selected color. **Detail pages hide the tab bar** and replace it with a glass bottom action bar (an "Ask anything…" input + a purple send button), matching the action bar at the bottom of Stripe's iOS detail pages.
- **Metadata strip**: held between a hairline above and a hairline below, with vertical hairlines between columns; label 12 `ink-3` / value 14 medium.

## 4. Recipes for the app's four screens

- **boards (leaderboard = the Dashboard home)**: account switcher row (app icon + name + `⌄`) → the title "Today" + a line of gray date text below it → underline tabs (the current item carries a count chip, `24`) → Today chart (the top mover, no card; large number + badge, the legend `--- Previous 6` beneath, ticks in the right gutter) → the full-bleed "Top movers · Daily installs" table (number first) → `View all →`. White background throughout.
- **detail (= the payment detail page)**: back bar → **horizontal header**: icon 52 + (small source text / product name at 26) → subtitle (full width) → **large number row** "31 daily installs ↑×10" → metadata strip → curve (no card, with ticks) → "Timeline" (the "why" is the event body; the event date extracted from it, `11-22`, is shown in monospace as `11/22` → today, `11/25`, with a purple dot; **the listing date already lives in the metadata strip and no longer enters the timeline**) → the "Details" key-value table (description = the "what", monospaced ID + copy). **The "why" appears once, in the timeline, and no longer gets its own section.** Tab bar hidden; bottom action bar.
- **ask (= Stripe Assistant)**: **top-aligned composition**: a two-color title (first half ink, second half accent) starting ~40pt from the top; the number "3000" in the subtitle is lit up in `ink` semibold tabular numerals (the habit of making numbers the lead, carried into a single sentence; do not invent separate KPI copy); the suggestion list sits **32pt directly below the subtitle** (no longer sunk to the bottom), full-bleed, with a purple `→`; the input rests just above the tab bar. The whitespace between the two is "where the conversation will appear", so it is meaningful emptiness.
- **me (= account settings)**: white background; account area (avatar + signed-out state + "phone number + verification code" + purple primary button); **developer panel**: a block with a `sunken` fill and radius 10, containing an icon + "Connect my agent" + a secondary button "Install skill →" (white fill, border); **the panel's title row no longer carries a small monospaced `skill` tag** (the button already says "skill"; one fact, one place). It has the engineering flavor of the "Developers" entry in the Stripe Dashboard; a small "Settings" heading + full-bleed rows (Conversation history, About `1.0.1`); the footer is anchored above the tab bar.

## 5. Don'ts
- Don't use the marketing site's mesh gradient as a background;
- Don't let CJK text into SF Mono;
- Don't use large blocks of purple;
- Don't nest cards inside cards;
- Don't use emoji or colorful illustrations.

## 6. Iteration findings

### First pass → second pass (a hard critique of the screens)
- **The biggest problem: it looked like the iOS Settings page recolored purple.** Gray background + white rounded cards appeared on all four screens and read at a glance as a "grouped table template", whereas Stripe is white paper + hairlines. → Page background changed to white; card grouping banned.
- **The Today chart was 75% empty**: the sample data was a flat line for 13 days + a single spike, with no ticks and no dates, so it read as a decorative line. → Added gridline ticks, first and last dates, and a callout readout and cursor on the final point; height reduced to ~110.
- **The list was the generic "name on the left, number on the right"**, with 6 green badges crowded on the right into a column of green dots. → Changed to the two-line, "number first" structure of Stripe's payments list.
- On the detail page, the "why" appeared twice, in the body and in the timeline; the tab bar covered the timeline. → The "why" goes only in the timeline; the detail page hides the tab bar and gains a bottom action bar.
- On the ask screen, the middle 40% was hollow, and the suggestion card + input + tab bar stacked three layers deep at the bottom, which felt heavy. → Title moved down, suggestions changed to a full-bleed list, subtitle number lit up.
- On the me screen, the lower half was empty and the footer floated in mid-air.
- The badge `↑ × 489` had an extra space in the middle, inconsistent with the inline `×489`.

### Second pass → third pass (a hard critique of the screens)
- **A confirmed leap**: white paper + hairlines + the number-first list + the curve with ticks and a callout read as "Stripe at a glance" for the first time; the detail page's metadata strip and callout readout are the most Dashboard-like parts of the whole set.
- **Ticks overlapped the curve**: `1,500` and `20` were pierced by the spike, and `40` collided with the "Previous" legend, which is the worst thing that can happen to an instrument chart. → Ticks moved to a dedicated gutter on the right.
- **×489 appeared three times on one screen** (the KPI strip, the Today chart badge, the first list row), and `Daily installs` repeated 6 times in the list. → KPI strip removed; the unit appears only in the list title; the "one fact, one place" principle added. The count 24 now hangs on the current tab.
- "Previous 6" floated on the right and bunched up with the ticks. → Legend placed directly under the large number.
- The detail page header stacked four left-aligned layers (icon / source / name / subtitle), and a white-background app icon looked like a blank tile. → Icon and name set side by side; the listing date was duplicated in the metadata strip and the timeline → the timeline keeps only the "why" and today.
- Ask screen: the middle 25% was dead white, and the suggestion list sank to the bottom and stuck to the input. → Top-aligned composition, with the whitespace moved between the list and the input.
- Me screen: the lower half was still empty, the three settings rows carried equal weight, and "Connect my agent", the entry with the most character, was buried. → Promoted to a developer panel.

### Third-pass conclusions and open issues
- **What holds up**: white paper + hairlines; the number-first payments list row; the "instrument chart" with right-gutter ticks, first and last dates, a final-point cursor, and a callout readout; the metadata strip under the amount; monospaced IDs; filter tabs with counts; the `sunken` developer panel. These form the skeleton of this specification and transfer directly to any "plain text + data stream" app.
- **A small fix within the third pass**: the monospaced `skill` tag in the developer panel's title row duplicated the "Install skill" button; it was removed and the screen recaptured.
- **Still unresolved (left for the next version)**:
  1. The ask screen still has roughly 20% whitespace between the suggestion list and the input, currently treated as the "conversation area"; a real product should place a summary of the most recent conversation there.
  2. The lower half of the me screen is empty, since the signed-out state has little information to begin with; after sign-in, the account ID (monospaced) and usage should appear.
  3. Data shaped like "a flat line for 13 days + a single spike" still leaves large empty areas on a linear axis. Stripe does not use a logarithmic axis, and neither do we; consider showing only the most recent 7 days.
  4. Only light mode has been built. Stripe's own product is primarily light, and dark mode needs a separate round of validation.
  5. White-background app icons look washed out on white paper, and for now only a 0.5pt stroke holds them in place.
