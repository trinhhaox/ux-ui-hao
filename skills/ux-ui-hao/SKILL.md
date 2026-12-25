---
name: ux-ui-hao
description: >-
  Browse 13,500+ real UI designs, a 62-entry interactive UI dictionary,
  44 visual styles, 300 brand DESIGN.md systems, 2,475+ Open UI real-app interactions,
  local design resources, and an aesthetic quiz; search design tokens/prompts via MCP
  and send Vibe Coding replication briefs directly into the Antigravity chat.
---

# UX UI Hao (`ux-ui-hao`)

Use this skill when the user wants UI design references, component anatomy, visual style signals, iconic brand `DESIGN.md` systems (Linear, Apple, Stripe, Teenage Engineering, Leica, Arc, Wise…), anti-AI-slop craft guardrails, aesthetic training, or Vibe Coding replication prompts.

## Available MCP Tools

- `open_ux_ui_hao({ tab?, query? })`: Opens the interactive **UX UI Hao** MCP App in the side pane (`gallery` | `dictionary` | `styles` | `brands` | `interactions` | `resources` | `quiz`) with an optional search query.
- `ux_ui_hao_search({ query, scope?, limit? })`: Searches across `all`, `gallery`, `dictionary`, `styles`, `brands`, `interactions` (2,475+ real-app motion & interaction recordings from `21ar/open-ui`), and `resources`, returning structured design specs, API cheat sheets, style recognition signals, full `DESIGN.md` specs (when `scope: "brands"` or `scope: "interactions"` matches ≤ 3 items), and Vibe Coding prompts.
- `ux_ui_hao_notes({ action, folder?, path?, text?, etag? })`: Lists, reads, or writes Markdown study notes in `${PLUGIN_DATA}/notes`.

## Mobile & UI Craft Floor (Anti-AI-Slop)

Apply silently when designing or polishing interfaces (the user's explicit brief and chosen `DESIGN.md` override defaults, except Hard bans):

- **Hard bans (never ship):**
  - Nested cards (cards inside cards).
  - White text smaller than 17pt on bright/saturated fills.
  - Decorative crown / diamond / sparkle clichés to signal "Pro / Premium".
  - Fake urgency countdowns, invented ratings/user counts, or hidden pricing on paywalls.
  - Using emoji as UI icons (use one consistent vector icon family instead).
- **Mechanical checks:**
  - Respect safe areas, keyboard avoidance, and touch targets ≥ 44×44pt (iOS) / ≥ 48×48dp (Android).
  - Body/secondary text ≥ 4.5:1 contrast; large text & icons ≥ 3:1.
  - Pull every color, surface, radius, and type style from centralized tokens — avoid generic blue→purple decorative gradients or identical SaaS card grids.
