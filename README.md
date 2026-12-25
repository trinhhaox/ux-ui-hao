# UX UI Hao

**Tiếng Việt** | [English](#english)

> Bộ công cụ UI/UX & Vibe Coding cho **Antigravity** (MCP App + MCP Server + Skill) và **Claude Code** (MCP Server): **13.561+ thiết kế tham khảo, 62 từ điển component tương tác, 44 phong cách thị giác, 300 hệ thiết kế thương hiệu (`DESIGN.md`), 20 tài nguyên/Design System tích hợp sẵn (gồm `Stringers`, `@uiarc`, `PersonalCRM`, `TRIG`, `Feel`, `Transitions.dev`...) và Trắc nghiệm thẩm mỹ** — hỗ trợ song ngữ **Tiếng Việt (`VI`) / Tiếng Anh (`EN`)**.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Antigravity Plugin](https://img.shields.io/badge/Antigravity-MCP%20App%20Plugin-black)](plugin.json)

---

## Tính năng chính

| Tab / Khả năng | Nội dung |
|---|---|
| **Thư viện mẫu (Gallery)** | 13.561+ thiết kế thuộc 184 danh mục (*Pages / Sections / Animations / Systems*), hỗ trợ lọc mật độ `S / M / L`, bộ sưu tập, lịch sử xem và copy prompt + HTML nguồn |
| **Từ điển UI (62 component)** | Giải phẫu thành phần, API theo framework, AI Prompt, Debug Prompt và **specimen tương tác trực tiếp** |
| **Phong cách (44 styles)** | Dấu hiệu nhận biết, dễ nhầm lẫn, accessibility, công thức code và prompt tạo phong cách |
| **300 Brands (`DESIGN.md`)** | 300 đặc tả hệ thiết kế thương hiệu (Linear, Apple, Stripe, Teenage Engineering, Leica, Arc, Wise…) lọc theo Light/Dark và 8 ngành, xem toàn văn `DESIGN.md` offline, copy hoặc gửi trực tiếp cho Agent |
| **Tài nguyên (20 mục)** | Tập hợp các Design System, thư viện UI & motion (`Stringers`, `PersonalCRM`, `TRIG`, `Feel`, `Transitions.dev`, `StageShow`, `Lucian UX/UI`, `Diagram Design`, `Arc Library @uiarc`, `Arc OKLCH Foundation`, `Arc Motion Tokens`, `UI/UX Pro Max`, `Oil UI`, `shadcn/ui`) kèm nút **Copy Prompt** / **Gửi cho Agent** |
| **Trắc nghiệm (Quiz)** | Luyện nhận diện component & phong cách bằng 106 specimen sống, theo dõi chuỗi đúng và độ thành thạo |
| **Đa ngôn ngữ VI / EN** | Chuyển đổi trực tiếp giữa **Tiếng Việt (`VI`)** và **Tiếng Anh (`EN`)**, lưu tùy chọn vào `${PLUGIN_DATA}/state.json` |
| **Ghi chú & MCP Tools** | Lưu ghi chú học tập Markdown tại `${PLUGIN_DATA}/notes` và tra cứu qua MCP (`open_ux_ui_hao`, `ux_ui_hao_search`, `ux_ui_hao_notes`) |

---

## Cài đặt nhanh

Yêu cầu **Node.js ≥ 22**. Nhờ đã đóng gói sẵn `dist/mcp-server.mjs` và `dist/app.html` (zero-runtime dependencies), bạn có thể cài trực tiếp mà không cần chạy `npm install`.

### 1. Dùng trên Antigravity (Đầy đủ giao diện + MCP Tools + Skill)

```bash
agy plugin install https://github.com/trinhhaox/ux-ui-hao
```

Sau khi cài xong, mở **UX UI Hao** từ menu **`+`** ở bảng bên phải (`aux_pane`) hoặc thanh bên trái (`global`), hoặc nhắn trong chat:

> *"Mở bảng UX UI Hao, giúp tôi chọn một mẫu tham khảo cho SaaS Dashboard"*

*(Lưu ý: Nút **Gửi cho Agent** hoạt động trực tiếp khi mở ở bảng bên phải `aux_pane`; ở chế độ toàn trang `global`, thao tác này tự động copy prompt vào clipboard qua fallback hệ điều hành.)*

### 2. Dùng trên Claude Code CLI (MCP Search & Notes)

Claude Code chạy trong terminal nên không render iframe UI (`ui://`), nhưng sử dụng được đầy đủ kho tìm kiếm `ux_ui_hao_search` và ghi chú `ux_ui_hao_notes`:

```bash
claude mcp add -s user ux-ui-hao -- node ~/.gemini/config/plugins/ux-ui-hao/dist/mcp-server.mjs --data-dir=$HOME/.ux-ui-hao
```

*(Tùy chọn: tạo symlink `~/.claude/skills/ux-ui-hao` tới `skills/ux-ui-hao` để Claude Code tự động nạp hướng dẫn sử dụng.)*

---

## Danh sách MCP Tools

| Tool | Phạm vi | Mô tả |
|---|---|---|
| `open_ux_ui_hao` | Antigravity UI | Mở bảng **UX UI Hao** tại tab `gallery` / `dictionary` / `styles` / `brands` / `resources` / `quiz` với từ khóa lọc tùy chọn |
| `ux_ui_hao_search` | Model / Agent | Tìm kiếm có cấu trúc theo `scope` (`all`, `gallery`, `dictionary`, `styles`, `brands`, `resources`); trả về toàn văn `DESIGN.md` khi `scope="brands"` khớp ≤ 3 thương hiệu |
| `ux_ui_hao_notes` | Model / Agent | Liệt kê, đọc, ghi ghi chú học tập Markdown trong `${PLUGIN_DATA}/notes` |
| `host_rpc` | Chỉ nội bộ App | Cầu nối đọc/ghi `state.json`, ghi chú, tải HTML tham chiếu và ghi clipboard hệ điều hành |

---

## Phát triển & Kiểm thử

```bash
npm install
npm run check
agy plugin validate . --strict
```

---

## Nguồn gốc & Giấy phép

- **Giấy phép:** [MIT](LICENSE)
- **Nền tảng chuyển thể:** Xây dựng trên nền [qiaomu-ui-learn-agy](https://github.com/joeseesun/qiaomu-ui-learn-agy) (MIT) cùng kho dữ liệu thiết kế & motion từ [kuratlielia/uiarc](https://github.com/kuratlielia/uiarc) (MIT) và 300 Brand `DESIGN.md` + Mobile Craft Floor từ [komako-workshop/stringers](https://github.com/komako-workshop/stringers) (MIT). Xem chi tiết các thông báo bên thứ ba tại [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

<a name="english"></a>
# English

> **UX UI Hao** — A UI/UX reference & Vibe Coding toolkit for **Antigravity** (MCP App + MCP Server + Skill) and **Claude Code** (MCP Server): **13,561+ real UI designs, 62 interactive component dictionary entries, 44 visual style systems, 15 curated design systems & UI resources (including `@uiarc`, `PersonalCRM`, `TRIG`, `Feel`, `Transitions.dev`), and an interactive aesthetic quiz** — with full **Vietnamese (`VI`) / English (`EN`)** support.

## Core Capabilities

- **Design Gallery (13,561+ designs):** Covers 184 categories (*Pages / Sections / Animations / Systems*) with `S / M / L` card density, collections, recents, and prompt + HTML source replication.
- **UI Dictionary (62 components):** Component anatomy, framework API cheat sheets, AI/Debug prompts, and **live interactive specimens** inside sandboxed frames.
- **Visual Style Atlas (44 styles):** Recognition signals, commonly confused styles, accessibility notes, code recipes, and generation prompts.
- **Resources Hub (15 curated systems & skills):** Quick-access prompts for `PersonalCRM Design System`, `TRIG Design System`, `Feel Physics Motion`, `Transitions.dev`, `StageShow`, `Lucian UX/UI`, `Diagram Design`, `Arc Library (@uiarc)`, `Arc OKLCH Foundation`, `Arc Motion Tokens`, `UI/UX Pro Max`, `Oil UI`, and `shadcn/ui`.
- **Aesthetic Quiz:** Practice recognizing components and visual styles with keyboard shortcuts (`1–4`, `Enter`), streak tracking, and mastery progress.
- **Bilingual VI / EN:** Switch seamlessly between **Vietnamese (`VI`)** and **English (`EN`)**, persisted in `${PLUGIN_DATA}/state.json`.

## Quick Start

Requires **Node.js ≥ 22**. Prebuilt zero-runtime bundles (`dist/mcp-server.mjs` and single-file `dist/app.html`) are committed so no `npm install` is required after cloning.

### Antigravity (Full Studio UI + MCP Tools + Skill)

```bash
agy plugin install https://github.com/trinhhaox/ux-ui-hao
```

Open **UX UI Hao** from the **`+`** menu in the side pane (`aux_pane`) or left sidebar (`global`).

### Claude Code CLI (MCP Search & Notes)

Claude Code does not render `ui://` MCP App iframes, but can use `ux_ui_hao_search` and `ux_ui_hao_notes` directly over stdio:

```bash
claude mcp add -s user ux-ui-hao -- node ~/.gemini/config/plugins/ux-ui-hao/dist/mcp-server.mjs --data-dir=$HOME/.ux-ui-hao
```

## MCP Tools

- `open_ux_ui_hao({ tab?, query? })`: Open the **UX UI Hao** studio (`gallery` | `dictionary` | `styles` | `resources` | `quiz`).
- `ux_ui_hao_search({ query, scope?, limit? })`: Search across `all`, `gallery`, `dictionary`, `styles`, and `resources`.
- `ux_ui_hao_notes({ action, folder?, path?, text?, etag? })`: List, read, or write Markdown notes in `${PLUGIN_DATA}/notes`.
- `host_rpc`: App-only bridge (`_meta.ui.visibility: ["app"]`) for state persistence, notes, reference source fetching, and OS clipboard fallback.

## Development & Verification

```bash
npm install
npm run check
agy plugin validate . --strict
```

## Attribution & License

- Licensed under **MIT** ([LICENSE](LICENSE)).
- Adapted from [qiaomu-ui-learn-agy](https://github.com/joeseesun/qiaomu-ui-learn-agy) (MIT) with design & motion resources from [kuratlielia/uiarc](https://github.com/kuratlielia/uiarc) (MIT). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
