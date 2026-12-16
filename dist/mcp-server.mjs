#!/usr/bin/env node

// src/server/mcp-server.mjs
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import path2 from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath, pathToFileURL } from "node:url";

// data/items.json
var items_default = [
  {
    id: "bento-grid",
    title: "Bento Grid",
    category: "Layout",
    summary: "L\u01B0\u1EDBi b\u1ED1 c\u1EE5c b\u1EA5t \u0111\u1ED1i x\u1EE9ng theo \xF4 ch\u1EEF nh\u1EADt, l\xE0m n\u1ED5i b\u1EADt th\u1EBB ch\xEDnh (hero metric) v\xE0 c\xE1c t\xEDnh n\u0103ng ph\u1EE5.",
    tokens: ["gap: 16px", "border-radius: 16px", "grid-template-columns: repeat(4, 1fr)"],
    prompt: "Thi\u1EBFt k\u1EBF m\u1ED9t Bento Grid responsive 4 c\u1ED9t (1280px max-width, gap 16px, radius 16px) g\u1ED3m 1 th\u1EBB ch\xEDnh 2x2 v\xE0 4 th\u1EBB ph\u1EE5 1x1, h\u1ED7 tr\u1EE3 light/dark mode."
  },
  {
    id: "command-palette",
    title: "Command Palette (\u2318K)",
    category: "Navigation",
    summary: "H\u1ED9p t\xECm ki\u1EBFm v\xE0 th\u1EF1c thi l\u1EC7nh nhanh b\u1EB1ng b\xE0n ph\xEDm v\u1EDBi fuzzy filter v\xE0 ph\xEDm t\u1EAFt \u0111i\u1EC1u h\u01B0\u1EDBng.",
    tokens: ["backdrop-filter: blur(12px)", "max-width: 560px", "shadow: 0 24px 48px rgba(0,0,0,0.2)"],
    prompt: "T\u1EA1o component Command Palette m\u1EDF b\u1EB1ng ph\xEDm t\u1EAFt Cmd/Ctrl+K, h\u1ED7 tr\u1EE3 l\u1ECDc danh s\xE1ch theo th\u1EDDi gian th\u1EF1c, ch\u1ECDn b\u1EB1ng ph\xEDm m\u0169i t\xEAn l\xEAn/xu\u1ED1ng v\xE0 Enter."
  },
  {
    id: "sticky-glass-navbar",
    title: "Sticky Glass Navbar",
    category: "Navigation",
    summary: "Thanh \u0111i\u1EC1u h\u01B0\u1EDBng ghim tr\xEAn c\xF9ng v\u1EDBi n\u1EC1n k\xEDnh m\u1EDD t\u1EF1 \u0111\u1ED9ng xu\u1EA5t hi\u1EC7n vi\u1EC1n khi cu\u1ED9n trang.",
    tokens: ["position: sticky", "top: 0", "backdrop-filter: blur(12px)", "height: 56px"],
    prompt: "X\xE2y d\u1EF1ng Sticky Navbar cao 56px ghim top: 0, n\u1EC1n trong su\u1ED1t m\u1EDD d\u1EA7n khi cu\u1ED9n, c\xF3 logo tr\xE1i, menu gi\u1EEFa v\xE0 n\xFAt CTA ph\u1EA3i."
  },
  {
    id: "data-table-toolbar",
    title: "Filterable Data Table",
    category: "Data Display",
    summary: "B\u1EA3ng d\u1EEF li\u1EC7u c\xF3 thanh c\xF4ng c\u1EE5 l\u1ECDc nhanh, s\u1EAFp x\u1EBFp c\u1ED9t, tr\u1EA1ng th\xE1i r\u1ED7ng v\xE0 s\u1ED1 li\u1EC7u monospace c\u0103n ph\u1EA3i.",
    tokens: ["font-variant-numeric: tabular-nums", "border-collapse: collapse", "row-height: 44px"],
    prompt: "T\u1EA1o b\u1EA3ng d\u1EEF li\u1EC7u SaaS c\xF3 thanh t\xECm ki\u1EBFm/l\u1ECDc tr\u1EA1ng th\xE1i ph\xEDa tr\xEAn, s\u1ED1 li\u1EC7u d\xF9ng tabular-nums c\u0103n ph\u1EA3i, hover row nh\u1EB9 v\xE0 responsive cu\u1ED9n ngang tr\xEAn mobile."
  },
  {
    id: "pricing-tier-cards",
    title: "3-Tier Pricing Cards",
    category: "Marketing",
    summary: "Kh\u1ED1i b\u1EA3ng gi\xE1 3 g\xF3i c\xF3 n\xFAt chuy\u1EC3n Th\xE1ng/N\u0103m v\xE0 th\u1EBB g\xF3i \u0111\u1EC1 xu\u1EA5t n\u1ED5i b\u1EADt vi\u1EC1n nh\u1EA5n.",
    tokens: ["grid-template-columns: repeat(3, minmax(0, 1fr))", "badge: Popular"],
    prompt: "Thi\u1EBFt k\u1EBF kh\u1ED1i b\u1EA3ng gi\xE1 3 g\xF3i (Starter, Pro n\u1ED5i b\u1EADt, Enterprise) k\xE8m toggle chuy\u1EC3n \u0111\u1ED5i thanh to\xE1n Th\xE1ng/N\u0103m v\xE0 danh s\xE1ch t\xEDnh n\u0103ng c\xF3 icon check."
  },
  {
    id: "inline-toast",
    title: "Stacked Toast Notification",
    category: "Feedback",
    summary: "Th\xF4ng b\xE1o n\u1ED5i g\xF3c m\xE0n h\xECnh x\u1EBFp ch\u1ED3ng g\u1ECDn g\xE0ng, t\u1EF1 \u1EA9n sau 3.5 gi\xE2y v\xE0 cho ph\xE9p \u0111\xF3ng nhanh.",
    tokens: ["transition: transform 220ms cubic-bezier(0.22,1,0.36,1)", "z-index: 50"],
    prompt: "X\xE2y d\u1EF1ng h\u1EC7 th\u1ED1ng Toast notification x\u1EBFp ch\u1ED3ng t\u1ED1i \u0111a 3 th\xF4ng b\xE1o, tr\u01B0\u1EE3t v\xE0o m\u01B0\u1EE3t b\u1EB1ng cubic-bezier v\xE0 t\u1EF1 \u0111\xF3ng sau 3.5 gi\xE2y."
  }
];

// data/resources.json
var resources_default = [
  {
    id: "lucide-icons",
    name: "Lucide Icons",
    category: "Icons",
    description: "B\u1ED9 icon m\xE3 ngu\u1ED3n m\u1EDF 1,500+ bi\u1EC3u t\u01B0\u1EE3ng vector n\xE9t m\u1EA3nh \u0111\u1ED3ng nh\u1EA5t, h\u1ED7 tr\u1EE3 React/Vue/SVG.",
    url: "https://lucide.dev",
    tags: ["svg", "react", "open-source"],
    prompt: "S\u1EED d\u1EE5ng th\u01B0 vi\u1EC7n lucide-react v\u1EDBi strokeWidth={1.75} v\xE0 k\xEDch th\u01B0\u1EDBc chu\u1EA9n 16px-20px \u0111\u1EC3 gi\u1EEF h\u1EC7 th\u1ED1ng icon \u0111\u1ED3ng nh\u1EA5t."
  },
  {
    id: "radix-primitives",
    name: "Radix UI Primitives",
    category: "Components",
    description: "B\u1ED9 component kh\xF4ng k\xE8m style (headless) chu\u1EA9n WAI-ARIA v\u1EC1 keyboard navigation v\xE0 focus management.",
    url: "https://www.radix-ui.com/primitives",
    tags: ["accessibility", "headless", "react"],
    prompt: "D\xF9ng Radix UI Primitives (Dialog, Popover, Tabs, Tooltip) l\xE0m l\u1EDBp h\xE0nh vi v\xE0 accessibility, t\xF9y bi\u1EBFn giao di\u1EC7n b\u1EB1ng Tailwind CSS."
  },
  {
    id: "shadcn-ui",
    name: "shadcn/ui",
    category: "Components",
    description: "H\u1EC7 th\u1ED1ng component copy-paste x\xE2y d\u1EF1ng tr\xEAn Radix/Base UI v\xE0 Tailwind CSS, d\u1EC5 t\xF9y bi\u1EBFn ho\xE0n to\xE0n.",
    url: "https://ui.shadcn.com",
    tags: ["tailwind", "design-system", "react"],
    prompt: "Tham kh\u1EA3o c\u1EA5u tr\xFAc token CSS variables v\xE0 bi\u1EBFn th\u1EC3 component (cva) theo chu\u1EA9n shadcn/ui \u0111\u1EC3 d\u1EC5 b\u1EA3o tr\xEC v\xE0 \u0111\u1ED5i theme."
  },
  {
    id: "oklch-color-picker",
    name: "OKLCH Color Picker",
    category: "Colors",
    description: "C\xF4ng c\u1EE5 ch\u1ECDn m\xE0u theo kh\xF4ng gian OKLCH gi\xFAp gi\u1EEF \u0111\u1ED9 s\xE1ng nh\u1EADn th\u1EE9c \u0111\u1ED3ng \u0111\u1EC1u gi\u1EEFa c\xE1c s\u1EAFc \u0111\u1ED9.",
    url: "https://oklch.com",
    tags: ["oklch", "css", "contrast"],
    prompt: "\u0110\u1ECBnh ngh\u0129a b\u1EA3ng m\xE0u thi\u1EBFt k\u1EBF b\u1EB1ng kh\xF4ng gian m\xE0u oklch() trong CSS variables \u0111\u1EC3 d\u1EC5 \u0111i\u1EC1u ch\u1EC9nh \u0111\u1ED9 s\xE1ng \u0111\u1ED3ng nh\u1EA5t cho c\u1EA3 light v\xE0 dark mode."
  },
  {
    id: "realtime-colors",
    name: "Realtime Colors",
    category: "Colors",
    description: "Xem tr\u01B0\u1EDBc b\u1EA3ng m\xE0u v\xE0 c\u1EB7p font tr\u1EF1c ti\u1EBFp tr\xEAn m\u1ED9t landing page th\u1EF1c t\u1EBF theo th\u1EDDi gian th\u1EF1c.",
    url: "https://www.realtimecolors.com",
    tags: ["palette", "typography", "preview"],
    prompt: "Ki\u1EC3m tra 5 vai tr\xF2 m\xE0u c\u01A1 b\u1EA3n (text, background, primary, secondary, accent) v\u1EDBi t\u1EF7 l\u1EC7 60-30-10 tr\u01B0\u1EDBc khi ch\u1ED1t design tokens."
  },
  {
    id: "fontshare",
    name: "Fontshare",
    category: "Typography",
    description: "Kho font mi\u1EC5n ph\xED ch\u1EA5t l\u01B0\u1EE3ng cao (Satoshi, Clash Display, General Sans, Cabinet Grotesk) d\xF9ng cho th\u01B0\u01A1ng m\u1EA1i.",
    url: "https://www.fontshare.com",
    tags: ["fonts", "free-commercial", "display"],
    prompt: "K\u1EBFt h\u1EE3p m\u1ED9t display font c\xE1 t\xEDnh t\u1EEB Fontshare cho heading v\xE0 Inter cho body text \u0111\u1EC3 n\xE2ng t\u1EA7m th\u1EA9m m\u1EF9 trang landing."
  },
  {
    id: "motion-dev",
    name: "Motion (Framer Motion)",
    category: "Motion",
    description: "Th\u01B0 vi\u1EC7n animation v\u1EADt l\xFD (spring) v\xE0 layout transition m\u01B0\u1EE3t m\xE0 cho React v\xE0 JavaScript.",
    url: "https://motion.dev",
    tags: ["spring", "animation", "react"],
    prompt: "D\xF9ng Motion v\u1EDBi spring nh\u1EB9 (stiffness: 380, damping: 30) cho micro-interaction v\xE0 t\xF4n tr\u1ECDng prefers-reduced-motion."
  },
  {
    id: "tailwindcss",
    name: "Tailwind CSS v4",
    category: "Styling",
    description: "Framework utility-first th\u1EBF h\u1EC7 m\u1EDBi c\u1EA5u h\xECnh tr\u1EF1c ti\u1EBFp b\u1EB1ng @theme trong CSS v\u1EDBi t\u1ED1c \u0111\u1ED9 build c\u1EF1c nhanh.",
    url: "https://tailwindcss.com",
    tags: ["css", "tokens", "utility"],
    prompt: "Khai b\xE1o design tokens b\u1EB1ng @theme trong Tailwind CSS v4 \u0111\u1EC3 \u0111\u1ED3ng b\u1ED9 tr\u1EF1c ti\u1EBFp gi\u1EEFa CSS variables v\xE0 utility classes."
  }
];

// data/styles.json
var styles_default = [
  {
    id: "minimalist-monochrome",
    name: "Minimalist Monochrome",
    tagline: "T\u1ED1i gi\u1EA3n \u0111\u01A1n s\u1EAFc, vi\u1EC1n m\u1EA3nh 1px, ph\xE2n c\u1EA5p b\u1EB1ng \u0111\u1ED9 \u0111\u1EADm nh\u1EA1t v\xE0 kho\u1EA3ng tr\u1EAFng.",
    palette: ["#FFFFFF", "#F8FAFC", "#0F172A", "#64748B", "#2563EB"],
    typography: "Inter + JetBrains Mono",
    signals: ["Vi\u1EC1n 1px \u0111\u1ED9 t\u01B0\u01A1ng ph\u1EA3n th\u1EA5p", "Kho\u1EA3ng tr\u1EAFng r\u1ED9ng", "1 m\xE0u nh\u1EA5n duy nh\u1EA5t cho CTA"],
    avoid: ["\u0110\u1ED5 b\xF3ng d\xE0y nhi\u1EC1u l\u1EDBp", "Gradient s\u1EB7c s\u1EE1", "Qu\xE1 2 m\xE0u nh\u1EA5n"],
    prompt: "Thi\u1EBFt k\u1EBF giao di\u1EC7n theo phong c\xE1ch Minimalist Monochrome: n\u1EC1n s\xE1ng #FFFFFF/#F8FAFC (ho\u1EB7c #0B0F17 cho dark mode), vi\u1EC1n m\u1EA3nh 1px, d\xF9ng Inter cho n\u1ED9i dung v\xE0 monospace cho s\u1ED1 li\u1EC7u, ch\u1EC9 d\xF9ng 1 m\xE0u nh\u1EA5n cho h\xE0nh \u0111\u1ED9ng ch\xEDnh."
  },
  {
    id: "neo-brutalism",
    name: "Neo-Brutalism",
    tagline: "\u0110\u01B0\u1EDDng vi\u1EC1n \u0111en d\xE0y, b\xF3ng c\u1EE9ng kh\xF4ng l\xE0m m\u1EDD, m\xE0u t\u01B0\u01A1ng ph\u1EA3n m\u1EA1nh \u0111\u1EA7y c\xE1 t\xEDnh.",
    palette: ["#FFFDF7", "#111111", "#FFE600", "#FF5C8D", "#3B82F6"],
    typography: "Space Grotesk + IBM Plex Mono",
    signals: ["border: 2px solid #111", "box-shadow: 4px 4px 0 #111", "M\xE0u n\u1EC1n r\u1EF1c r\u1EE1 ph\u1EB3ng"],
    avoid: ["Bo g\xF3c qu\xE1 tr\xF2n k\u1EBFt h\u1EE3p b\xF3ng m\u1EDD", "M\xE0u pastel nh\u1EA1t nh\xF2a"],
    prompt: "\xC1p d\u1EE5ng phong c\xE1ch Neo-Brutalism: vi\u1EC1n \u0111en \u0111\u1EB7c 2px, b\xF3ng c\u1EE9ng 4px 4px 0 #111111 kh\xF4ng blur, bo g\xF3c nh\u1ECF (4px-8px), b\u1EA3ng m\xE0u t\u01B0\u01A1ng ph\u1EA3n cao (#FFE600, #FF5C8D tr\xEAn n\u1EC1n #FFFDF7) v\xE0 hi\u1EC7u \u1EE9ng nh\u1EA5n n\xFAt d\u1ECBch chuy\u1EC3n \u0111\xFAng b\u1EB1ng \u0111\u1ED9 l\u1EC7ch b\xF3ng."
  },
  {
    id: "swiss-international",
    name: "Swiss International",
    tagline: "L\u01B0\u1EDBi to\xE1n h\u1ECDc ch\u1EB7t ch\u1EBD, typography c\u1EE1 l\u1EDBn l\xE0m ch\u1EE7 \u0111\u1EA1o, b\u1ED1 c\u1EE5c b\u1EA5t \u0111\u1ED1i x\u1EE9ng r\xF5 r\xE0ng.",
    palette: ["#F5F5F0", "#141414", "#E63946", "#D6D6D0"],
    typography: "Helvetica Neue / Inter (tight tracking)",
    signals: ["Ti\xEAu \u0111\u1EC1 c\u1EE1 l\u1EDBn letter-spacing \xE2m", "\u0110\u01B0\u1EDDng k\u1EBB chia c\u1ED9t 1px", "B\u1ED1 c\u1EE5c l\u01B0\u1EDBi 12 c\u1ED9t l\u1ED9 r\xF5"],
    avoid: ["Trang tr\xED r\u01B0\u1EDDm r\xE0", "Icon minh h\u1ECDa ph\u1EE9c t\u1EA1p"],
    prompt: "Thi\u1EBFt k\u1EBF theo phong c\xE1ch Swiss International Style: h\u1EC7 l\u01B0\u1EDBi 12 c\u1ED9t k\u1EF7 lu\u1EADt, \u0111\u01B0\u1EDDng k\u1EBB chia v\xF9ng 1px, ti\xEAu \u0111\u1EC1 sans-serif c\u1EE1 l\u1EDBn tracking -0.03em, b\u1EA3ng m\xE0u gi\u1EA5y \u1EA5m #F5F5F0, ch\u1EEF \u0111en #141414 v\xE0 \u0111i\u1EC3m nh\u1EA5n \u0111\u1ECF #E63946."
  },
  {
    id: "dark-obsidian-saas",
    name: "Dark Obsidian SaaS",
    tagline: "N\u1EC1n t\u1ED1i s\xE2u ph\xE2n t\u1EA7ng tinh t\u1EBF, \xE1nh s\xE1ng vi\u1EC1n tr\xEAn c\u1EA1nh, t\u1ED1i \u01B0u cho c\xF4ng c\u1EE5 dev & AI.",
    palette: ["#09090B", "#18181B", "#27272A", "#F4F4F5", "#818CF8"],
    typography: "Geist / Inter + JetBrains Mono",
    signals: ["Ph\xE2n t\u1EA7ng b\u1EC1 m\u1EB7t 3 m\u1EE9c t\u1ED1i", "Border 1px rgba(255,255,255,0.08)", "Glow nh\u1EB9 t\u1EA1i v\xF9ng focus"],
    avoid: ["N\u1EC1n \u0111en tuy\u1EC1n #000 m\u1ECDi l\u1EDBp", "Ch\u1EEF tr\u1EAFng ch\xF3i #FFF tr\xEAn m\u1ECDi \u0111o\u1EA1n v\u0103n"],
    prompt: "X\xE2y d\u1EF1ng giao di\u1EC7n Dark Obsidian SaaS: n\u1EC1n ch\xEDnh #09090B, th\u1EBB #18181B, vi\u1EC1n m\u1EA3nh rgba(255,255,255,0.08), ch\u1EEF ch\xEDnh #F4F4F5, ch\u1EEF ph\u1EE5 #A1A1AA v\xE0 \u0111i\u1EC3m nh\u1EA5n indigo #818CF8."
  },
  {
    id: "glassmorphism",
    name: "Frosted Glassmorphism",
    tagline: "L\u1EDBp k\xEDnh m\u1EDD xuy\xEAn th\u1EA5u, \xE1nh s\xE1ng vi\u1EC1n tinh t\u1EBF tr\xEAn n\u1EC1n c\xF3 chi\u1EC1u s\xE2u.",
    palette: ["#0F172A", "#1E293B", "#38BDF8", "#A78BFA", "#F8FAFC"],
    typography: "Plus Jakarta Sans / Inter",
    signals: ["backdrop-filter: blur(16px)", "N\u1EC1n b\xE1n trong su\u1ED1t alpha 0.08-0.18", "Vi\u1EC1n s\xE1ng m\u1ECFng c\u1EA1nh tr\xEAn"],
    avoid: ["\u0110\u1EB7t ch\u1EEF t\u01B0\u01A1ng ph\u1EA3n th\u1EA5p tr\xEAn n\u1EC1n \u1EA3nh r\u1ED1i", "L\u1EA1m d\u1EE5ng blur tr\xEAn qu\xE1 nhi\u1EC1u th\u1EBB l\u1ED3ng nhau"],
    prompt: "Thi\u1EBFt k\u1EBF theo phong c\xE1ch Frosted Glassmorphism: n\u1EC1n b\xE1n trong su\u1ED1t k\u1EBFt h\u1EE3p backdrop-filter: blur(16px) saturate(160%), vi\u1EC1n 1px rgba(255,255,255,0.16) v\xE0 \u0111\u1EA3m b\u1EA3o \u0111\u1ED9 t\u01B0\u01A1ng ph\u1EA3n ch\u1EEF \u0111\u1EA1t chu\u1EA9n WCAG AA."
  },
  {
    id: "warm-editorial",
    name: "Warm Paper Editorial",
    tagline: "C\u1EA3m gi\xE1c t\u1EA1p ch\xED gi\u1EA5y \u1EA5m, k\u1EBFt h\u1EE3p serif thanh l\u1ECBch cho ti\xEAu \u0111\u1EC1 v\xE0 sans-serif d\u1EC5 \u0111\u1ECDc.",
    palette: ["#FAF7F2", "#F0EAE1", "#1C1917", "#78716C", "#B45309"],
    typography: "Instrument Serif / Newsreader + Inter",
    signals: ["N\u1EC1n kem \u1EA5m #FAF7F2", "Ti\xEAu \u0111\u1EC1 Serif t\u01B0\u01A1ng ph\u1EA3n v\u1EDBi body Sans", "\u0110\u1ED9 r\u1ED9ng c\u1ED9t \u0111\u1ECDc 60-68ch"],
    avoid: ["M\xE0u neon c\xF4ng ngh\u1EC7", "M\u1EADt \u0111\u1ED9 th\xF4ng tin qu\xE1 d\xE0y"],
    prompt: "Thi\u1EBFt k\u1EBF giao di\u1EC7n phong c\xE1ch Warm Paper Editorial: n\u1EC1n gi\u1EA5y \u1EA5m #FAF7F2, ti\xEAu \u0111\u1EC1 d\xF9ng font Serif thanh l\u1ECBch, n\u1ED9i dung t\u1ED1i \u0111a 65ch d\u1EC5 \u0111\u1ECDc, m\xE0u nh\u1EA5n h\u1ED5 ph\xE1ch #B45309 v\xE0 \u0111\u01B0\u1EDDng k\u1EBB ph\xE2n t\xE1ch m\u1EC1m."
  }
];

// src/server/storage.js
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
var MAX_STATE_BYTES = 2 * 1024 * 1024;
var StateStore = class {
  constructor(dataDir) {
    this.file = path.join(path.resolve(dataDir), "state.json");
    this.queue = Promise.resolve();
  }
  async load() {
    try {
      const raw = JSON.parse(await readFile(this.file, "utf8"));
      if (!Number.isSafeInteger(raw?.revision) || raw.revision < 0 || !raw.data || typeof raw.data !== "object" || Array.isArray(raw.data)) {
        throw new Error("Invalid state file");
      }
      return raw;
    } catch (err) {
      if (err?.code === "ENOENT") return { revision: 0, data: {} };
      throw new Error("Could not read saved state", { cause: err });
    }
  }
  save(input) {
    const task = this.queue.catch(() => {
    }).then(async () => {
      if (!input || !Number.isSafeInteger(input.revision) || !input.data || typeof input.data !== "object" || Array.isArray(input.data)) {
        throw new Error("Invalid state payload");
      }
      const current = await this.load();
      if (input.revision !== current.revision) {
        throw new Error("State conflict: reload before saving");
      }
      const next = { revision: current.revision + 1, data: input.data };
      const text = JSON.stringify(next);
      if (Buffer.byteLength(text, "utf8") > MAX_STATE_BYTES) {
        throw new Error("State exceeds 2 MB limit");
      }
      await mkdir(path.dirname(this.file), { recursive: true, mode: 448 });
      const temp = `${this.file}.${randomUUID()}.tmp`;
      await writeFile(temp, text, { mode: 384 });
      await rename(temp, this.file);
      return next;
    });
    this.queue = task;
    return task;
  }
};

// src/server/mcp-server.mjs
var APP_URI = "ui://ux-ui-hao/app.html";
var SUPPORTED_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
var HERE = path2.dirname(fileURLToPath(import.meta.url));
var ROOT = path2.resolve(HERE, "..", "..");
var ALLOWED_RPC_METHODS = /* @__PURE__ */ new Set(["load", "save"]);
var VALID_TABS = /* @__PURE__ */ new Set(["all", "styles", "components", "resources", "favorites"]);
function resolveDataDir(argv = process.argv.slice(2)) {
  for (const arg of argv) {
    if (arg.startsWith("--data-dir=")) {
      const val = arg.slice("--data-dir=".length).trim();
      if (val) return path2.resolve(val);
    }
  }
  if (process.env.PLUGIN_DATA?.trim()) {
    return path2.resolve(process.env.PLUGIN_DATA.trim());
  }
  return path2.join(homedir(), ".ux-ui-hao");
}
function readAppHtml() {
  if (process.env.UX_UI_HAO_APP_HTML && existsSync(process.env.UX_UI_HAO_APP_HTML)) {
    return readFileSync(process.env.UX_UI_HAO_APP_HTML, "utf8");
  }
  const candidates = [path2.join(HERE, "app.html"), path2.join(ROOT, "dist", "app.html")];
  for (const file of candidates) {
    if (existsSync(file)) return readFileSync(file, "utf8");
  }
  throw new Error("MCP App bundle missing (expected dist/app.html). Run: npm run build");
}
function matchTerms(haystack, terms) {
  if (!terms.length) return true;
  const hay = haystack.toLowerCase();
  return terms.every((t) => hay.includes(t));
}
function searchItems({ query = "", scope = "all", limit = 10 } = {}) {
  const q = String(query || "").trim().toLowerCase();
  const cap = Math.max(1, Math.min(50, Number(limit) || 10));
  const terms = q.split(/\s+/).filter(Boolean);
  const out = {
    query: String(query || ""),
    scope,
    styles: [],
    components: [],
    resources: []
  };
  if (scope === "all" || scope === "styles") {
    out.styles = styles_default.filter((s) => matchTerms(`${s.name} ${s.tagline} ${s.typography} ${s.signals.join(" ")}`, terms)).slice(0, cap);
  }
  if (scope === "all" || scope === "components") {
    out.components = items_default.filter((c) => matchTerms(`${c.title} ${c.category} ${c.summary} ${c.tokens.join(" ")}`, terms)).slice(0, cap);
  }
  if (scope === "all" || scope === "resources") {
    out.resources = resources_default.filter((r) => matchTerms(`${r.name} ${r.category} ${r.description} ${r.tags.join(" ")}`, terms)).slice(0, cap);
  }
  return out;
}
var RESOURCE_META = {
  ui: {
    prefersBorder: false
  }
};
var TOOL_DEFINITIONS = [
  {
    name: "open_ux_ui_hao",
    title: "UX UI Hao",
    description: "M\u1EDF b\u1EA3ng UX UI Hao trong side pane ho\u1EB7c to\xE0n trang \u0111\u1EC3 duy\u1EC7t phong c\xE1ch thi\u1EBFt k\u1EBF, m\u1EABu UI v\xE0 t\xE0i nguy\xEAn thi\u1EBFt k\u1EBF.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        tab: {
          type: "string",
          enum: ["all", "styles", "components", "resources", "favorites"],
          description: "Tab kh\u1EDFi t\u1EA1o t\xF9y ch\u1ECDn."
        },
        query: {
          type: "string",
          description: "T\u1EEB kh\xF3a l\u1ECDc s\u1EB5n t\xF9y ch\u1ECDn."
        }
      }
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      "com.google.antigravity/ui": {
        entrypoints: [
          { type: "aux_pane", title: "UX UI Hao" },
          { type: "global", title: "UX UI Hao" }
        ]
      }
    }
  },
  {
    name: "ux_ui_hao_search",
    title: "Search UX UI Hao",
    description: "T\xECm ki\u1EBFm phong c\xE1ch thi\u1EBFt k\u1EBF, m\u1EABu UI/UX, design tokens v\xE0 t\xE0i nguy\xEAn thi\u1EBFt k\u1EBF trong th\u01B0 vi\u1EC7n UX UI Hao.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["query"],
      properties: {
        query: { type: "string", description: "T\u1EEB kh\xF3a t\xECm ki\u1EBFm (v\xED d\u1EE5: neo-brutalism, bento, oklch, icons)." },
        scope: {
          type: "string",
          enum: ["all", "styles", "components", "resources"],
          description: "Ph\u1EA1m vi t\xECm ki\u1EBFm (m\u1EB7c \u0111\u1ECBnh: all)."
        },
        limit: { type: "integer", minimum: 1, maximum: 50, description: "S\u1ED1 l\u01B0\u1EE3ng k\u1EBFt qu\u1EA3 t\u1ED1i \u0111a m\u1ED7i nh\xF3m." }
      }
    }
  },
  {
    name: "host_rpc",
    title: "UX UI Hao Host RPC",
    description: "C\u1EA7u n\u1ED1i l\u01B0u tr\u1EEF n\u1ED9i b\u1ED9 cho MCP App UX UI Hao.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["method"],
      properties: {
        method: { type: "string", enum: [...ALLOWED_RPC_METHODS] },
        args: { type: "array" }
      }
    },
    _meta: {
      ui: { visibility: ["app"] }
    }
  }
];
function createMcpRuntime(options = {}) {
  const store = new StateStore(options.dataDir ?? resolveDataDir());
  async function callTool(name, args = {}) {
    if (name === "open_ux_ui_hao") {
      const requestedTab = args.tab === "library" ? "components" : args.tab;
      const tab = VALID_TABS.has(requestedTab) ? requestedTab : "styles";
      const query = typeof args.query === "string" ? args.query.trim() : "";
      return {
        content: [
          {
            type: "text",
            text: query ? `Opened UX UI Hao (${tab}, query: ${query}).` : `Opened UX UI Hao (${tab}).`
          }
        ],
        structuredContent: { tab, query }
      };
    }
    if (name === "ux_ui_hao_search") {
      const res = searchItems(args);
      const summary = `Found ${res.styles.length} styles, ${res.components.length} components, ${res.resources.length} resources for "${res.query}".`;
      return {
        content: [{ type: "text", text: `${summary}

${JSON.stringify(res, null, 2)}` }],
        structuredContent: res
      };
    }
    if (name === "host_rpc") {
      const method = String(args.method || "");
      if (!ALLOWED_RPC_METHODS.has(method)) {
        return {
          content: [{ type: "text", text: `Unknown host_rpc method: ${method}` }],
          structuredContent: { ok: false, error: `Unknown host_rpc method: ${method}` }
        };
      }
      const rpcArgs = Array.isArray(args.args) ? args.args : [];
      try {
        const value = await store[method](...rpcArgs);
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: { ok: true, value }
        };
      } catch (err) {
        const msg = err?.message || String(err);
        return {
          content: [{ type: "text", text: msg }],
          structuredContent: { ok: false, error: msg }
        };
      }
    }
    throw Object.assign(new Error(`Unknown tool: ${name}`), { code: -32601 });
  }
  async function handleMessage(msg) {
    if (!msg || typeof msg !== "object") return null;
    const { id, method, params } = msg;
    const isNotification = id === void 0 || id === null;
    const ok = (result) => isNotification ? null : { jsonrpc: "2.0", id, result };
    const err = (code, message) => isNotification ? null : { jsonrpc: "2.0", id, error: { code, message } };
    try {
      if (method === "initialize") {
        const reqVer = params?.protocolVersion;
        const protocolVersion = SUPPORTED_VERSIONS.includes(reqVer) ? reqVer : SUPPORTED_VERSIONS[0];
        return ok({
          protocolVersion,
          capabilities: { tools: {}, resources: {} },
          serverInfo: { name: "ux-ui-hao", version: "0.1.0" }
        });
      }
      if (method === "notifications/initialized" || method === "notifications/cancelled") {
        return null;
      }
      if (method === "ping") return ok({});
      if (method === "tools/list") return ok({ tools: TOOL_DEFINITIONS });
      if (method === "tools/call") {
        try {
          return ok(await callTool(params?.name, params?.arguments || {}));
        } catch (e) {
          if (e.code) return err(e.code, e.message);
          return ok({ isError: true, content: [{ type: "text", text: e?.message || String(e) }] });
        }
      }
      if (method === "resources/list") {
        return ok({
          resources: [
            {
              uri: APP_URI,
              name: "UX UI Hao",
              description: "Th\u01B0 vi\u1EC7n phong c\xE1ch thi\u1EBFt k\u1EBF, m\u1EABu UI v\xE0 t\xE0i nguy\xEAn thi\u1EBFt k\u1EBF UX UI Hao.",
              mimeType: "text/html;profile=mcp-app",
              _meta: RESOURCE_META
            }
          ]
        });
      }
      if (method === "resources/read") {
        if (params?.uri !== APP_URI) return err(-32002, `Resource not found: ${params?.uri}`);
        return ok({
          contents: [
            {
              uri: APP_URI,
              mimeType: "text/html;profile=mcp-app",
              text: readAppHtml(),
              _meta: RESOURCE_META
            }
          ]
        });
      }
      return err(-32601, `Method not found: ${method}`);
    } catch (e) {
      return err(-32603, e?.message || String(e));
    }
  }
  return { store, handleMessage };
}
async function main() {
  const runtime = createMcpRuntime();
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
  const send = (obj) => {
    if (obj) process.stdout.write(JSON.stringify(obj) + "\n");
  };
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let msg;
    try {
      msg = JSON.parse(trimmed);
    } catch {
      send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
      return;
    }
    send(await runtime.handleMessage(msg));
  });
  const shutdown = () => process.exit(0);
  rl.on("close", shutdown);
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main().catch((err) => {
    process.stderr.write(`[ux-ui-hao] fatal: ${err?.stack || err?.message || err}
`);
    process.exit(1);
  });
}
export {
  TOOL_DEFINITIONS,
  createMcpRuntime,
  searchItems
};
