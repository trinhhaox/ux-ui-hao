# Wise · DESIGN.md (v3)

> An independent design-language study inspired by Wise (cross-border money transfer; the system introduced with the 2023 rebrand). It names font families and system substitutes only and ships no font files. It does not use the Wise flag logo, official photography, or official illustration.

## 0. Soul

Wise does not sell "money transfer." It sells **transparency**: where every cent comes from, what was deducted, at what rate, and how much arrives, laid out line by line.
Cover the logo and you can still recognize Wise by four things:

1. **Forest green and bright lime, and nothing else.** The background is white and the text is deep forest green. The only thing that "glows" is lime: the primary button, one brand panel, one positive number. Lime always carries forest green text, never white.
2. **The converter.** Two large gray input fields, "You send → Recipient gets," with a circular swap button between them and a circular flag plus currency code on the right. The numbers are huge, heavy, and tight.
3. **The fee breakdown line.** A thin vertical line strings together circular operators (− × =). Each row has a number on the left and an explanation on the right. This is Wise's most irreplaceable component: transparency drawn as a line.
4. **Circles.** Flags are round, avatars are round, buttons are pills, and icons sit in round gray wells. There are no square corners, no shadows, and no outlined cards.

### Translating it to your app

The reference app in this study tracks daily installs, and its data is naturally a "transfer": **daily installs from → to, where the ×N multiplier is the exchange rate and the triggering event is the fee breakdown.**
- Product icon = circular flag (circle-cropped, with a small badge at the bottom right).
- "3 → 31 · ×10" reads the way "1 GBP = 1.17 EUR" reads as a rate.
- why / what / born = the three rows on the breakdown line.

> **Lessons from v1** (first round of screenshots):
> - **The breakdown line was misused.** Hanging whole why/what paragraphs on the line turned it into an ordinary timeline. Wise's breakdown is **one number per row**: a number with its operator on the left, a short label on the right. Explanatory text goes in its own section.
> - **The top half of the lime surface on the ask screen sat empty for about 250pt.** A single headline cannot hold that space. The Wise homepage hero is a lime surface carrying a giant headline plus a white converter card. The input field should be that white card, overlapping the bottom edge of the lime surface.
> - **The bottom half of the me screen was empty, like a settings template.** The most recognizable Wise object in the real world is the **lime physical card**, so the me screen should carry a membership card for the app.
> - **A lime pill for the selected tab is a Material 3 pattern.** Wise tabs rely only on bold forest green plus a small dot.
> - A white-background app icon has no edge on a white page. Every circular icon gets a 1pt hairline ring.
> - The detail title wrapped and left a short orphaned fragment on its last line. Titles start at 26pt, are held to two lines, and are balanced as evenly as possible.
> - The converter pill on the detail screen held a squashed wide icon, which looked bad. Pills hold a text code only, like Wise's currency selector "GBP ⌄". Here they read "Before ⌄" and "Today ⌄".
> - The trend chart pushed the bottom buttons off the detail screen. Wise's primary button is **pinned to the bottom**, with white beneath it and a hairline above it.
> - The right column of the leaderboard read "3 → ×10," which makes no sense. Use `+31` on the top line and `×10` in a mint pill on the bottom line. Sort the leaderboard by multiplier, largest first.

> **Lessons from v2** (second round of screenshots): The direction is right. A converter wrapped around the breakdown line, a lime physical card, and a white input card on a lime surface are recognizably Wise with the logo covered. These problems remained:
> - **The giant headline on the ask screen was truncated to "How do you get users, …" and the third line, "Just ask.", disappeared.** Display type always uses `fixedSize(vertical)` and never truncates. The lime surface takes its height from its content and is never hard-coded. Empty lime above the headline is held to ≤ 40pt.
> - **The detail title still ended in an orphaned fragment.** Rule: cap the title column at about 280pt (roughly 11 CJK characters) so the two lines are close in length. The white space on the right is Wise-style breathing room, not waste.
> - **"Log in" appeared three times on the me screen** (on the card, in the row title, and on the button). The card face shows cardholder information only ("Cardholder · Guest"). The login row title states the status, "Not logged in," and only the button says "Log in."
> - The card number set in monospace as `•••• 0024` looked heavy and terminal-like. Use SF dots plus monospaced digits, with wider tracking, at size 18.
> - **A lime dot for the selected tab is invisible on white.** Lime may only sit on forest green or act as a large surface. It cannot be a small dot, thin line, or text on white. The selected dot becomes forest green.
> - The brand panel on the boards screen had about 30pt of empty space between the giant number and the divider. Vertical rhythm inside the panel follows 16 / 8 / 16.
> - The detail header was too plain. Add a lime `×10` pill at the right of the name row. It is the only small piece of lime on the screen, and it echoes the pinned button.

> **v3 self-review** (written back here after the first capture of the third round, then rebuilt and recaptured, so the final screenshots match the final code):
> - The hairline on the pinned bar of the detail screen cut straight through the "14-day trend" heading and left half the letterforms showing, like a rendering error. Remove the hairline from the pinned bar and use a white fade instead: the 32pt above the bar goes from transparent to white, so covered content fades out and is not cut off.
> - The other three screens pass: titles are complete, lime appears only as surfaces, each screen has one large lime surface, and "Log in" appears only on the button.

## 1. Color

| Role | Hex | Usage |
|---|---|---|
| Background | `#FFFFFF` | Page background, generous white space |
| Surface (neutral) | `#EDEFEB` | Forest green at 8% over white; input fields, cards, circular icon wells |
| Forest green (primary text) | `#163300` | Large titles, primary numbers, text on lime, selected states |
| Body | `#0E0F0C` | Body text |
| Secondary | `#454745` / tertiary `#6A6C6A` | Descriptions, timestamps, labels |
| Lime (accent) | `#9FE870` | Primary button, brand panel, positive highlights |
| Mint (light lime) | `#E2F6D5` | Positive badge backgrounds, chart fills |
| Divider | `#0E0F0C` 12% | Hairlines, used very sparingly |

- At most 1 large lime surface per screen.
- On white, lime may only be a surface (button, panel, pill). It is never a thin line, a small dot, or text. For fine detail on white, use forest green.
- No gradients, no shadows, no outlined cards. Hierarchy comes only from white versus gray surface and from font weight.

## 2. Typography

- Display (the role of Wise Sans: an ultra-heavy, tight, slightly rounded geometric grotesque) → substitute: SF Pro `.black`, tracking -0.5 to -1.5, line height tightened to 0.9. For Chinese text, use the system `.black` weight (on iOS 26, PingFang renders a true black weight; verified in the first round), which holds its own next to SF numerals.
- Body (the role of Inter) → SF Pro / PingFang SC Regular, Medium, Semibold.
- Numerals: SF Pro `.heavy`/`.black` with monospaced digits. At the largest size they carry the feel of the amount in the converter.
- Type scale: display 44/34; large title 28; title 20; body 16; caption 14; label 12.

## 3. Shape

- Corner radius: cards and input surfaces 20 (continuous); buttons are full pills; icons are full circles.
- Spacing on a base of 8: page margin 20; between blocks 24–32; list row height 72.
- Product icon: 48pt circle, with an 18pt badge at the bottom right (forest green fill + lime ↗).

## 4. Signature Components

1. **Converter = two gray surfaces around a breakdown line** (top of the detail screen, following the real structure of the Wise calculator): the upper block reads "Before · daily installs 3" and the lower block "Today · daily installs 31". Between the two blocks is the breakdown line, not a gap. On the right is a white pill selector holding text only ("Before ⌄"), with no icon.
2. **Breakdown line**: 24pt circular operators (gray surface circle, forest green symbol) strung on a 1.5pt vertical line. **One number per row**: operator and number on the left (heavy, monospaced), a short label on the right (secondary, ≤ 12 characters). Only numbers and dates hang on the line; paragraphs get their own section.
3. **Rate row**: `1 → 489` reads as "every 1 = 489". The multiplier is a mint pill in lists and large forest green type in the brand panel.
4. **Membership card** (me): a lime card in the proportions of the Wise physical card (1.586:1, corner radius 20) with forest green text. The issue number sits at the top right; the "•••• 0024" issue-number string sits in the middle (SF monospaced digits); "Cardholder / Guest" sits at the bottom left; a round forest green badge sits at the bottom right (lime ↗, the same mark as the icon badge). This card is the only large lime surface on the me screen. Draw no chip and no card-network mark.
5. **Pill segmented control**: selected = forest green fill with white text; unselected = gray surface with forest green text.
6. **Primary button**: lime pill, height 52, forest green Semibold label, pinned to the bottom. The top edge of the pinned bar uses a 32pt white fade, not a hairline. Secondary button: gray surface pill.
7. **Tab bar**: white background + top hairline; selected = forest green icon + bold label + a 5pt forest green dot below; unselected = tertiary gray.

## 5. The Four Screens

- **boards**: date and a round button at the top; a giant headline that opens with a number ("6 products / taking off today"); one lime brand panel for today's largest multiplier (with a forest green trend line); a pill segmented control; a leaderboard styled like the Wise transaction list, sorted by multiplier.
- **detail**: back button (gray surface circle); round icon + name + source; 26pt title; converter card; numeric breakdown line + a launch-date row; two body sections, "Why it's growing" and "What it is"; a 14-day trend chart; pinned primary and secondary buttons.
- **ask**: a lime surface fills roughly the top 45%, with a giant forest green headline set against the lower part of the panel; a white input card (corner radius 24, 1pt hairline border) overlaps the bottom edge of the lime surface and holds the input row and send button; below the card are three suggestions styled as Wise list rows.
- **me**: a left-aligned large title, "Me"; the lime membership card; a login row ("Not logged in / Phone number + verification code" + a forest green "Log in" pill); a settings list; a footer.

## 6. Don'ts

- White text on lime; lime as a body text color; more than one large lime surface.
- Shadows, gradients, glassmorphism, outlined cards.
- Square icons, square buttons.
- Copying the layout of an earlier version wholesale.
- Hanging paragraphs on the breakdown line (the line carries numbers only).
- Material-style pill selection on tabs.
- Small lime dots, thin lime lines, or lime text on white.
- Writing the same action more than once on a single screen ("Log in" ×3).
- Display type that is truncated or shows an ellipsis.
