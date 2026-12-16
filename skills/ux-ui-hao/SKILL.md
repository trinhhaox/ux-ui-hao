---
name: ux-ui-hao
description: >-
  Browse 13,500+ real UI designs, a 62-entry interactive UI dictionary,
  44 visual styles, and an aesthetic quiz; search design tokens/prompts via MCP
  and send Vibe Coding replication briefs directly into the Antigravity chat.
---

# UX UI Hao (`ux-ui-hao`)

Use this skill when the user wants UI design references, component anatomy, visual style signals, aesthetic training, or Vibe Coding replication prompts.

## Available MCP Tools

- `open_ux_ui_hao({ tab?, query? })`: Opens the interactive **UX UI Hao** MCP App in the side pane (`gallery` | `dictionary` | `styles` | `quiz`) with an optional search query.
- `ux_ui_hao_search({ query, scope?, limit? })`: Searches across `all`, `gallery`, `dictionary`, and `styles`, returning structured design specs, API cheat sheets, style recognition signals, and Vibe Coding prompts.
- `ux_ui_hao_notes({ action, folder?, path?, text?, etag? })`: Lists, reads, or writes Markdown study notes in `${PLUGIN_DATA}/notes`.
