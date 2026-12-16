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
    id: "glass-card",
    title: "Frosted Glass Card",
    category: "Style",
    summary: "Th\u1EBB k\xEDnh m\u1EDD v\u1EDBi n\u1EC1n b\xE1n trong su\u1ED1t, vi\u1EC1n m\u1EA3nh 1px \u0111\u1ED9 t\u01B0\u01A1ng ph\u1EA3n th\u1EA5p v\xE0 hi\u1EC7u \u1EE9ng blur n\u1EC1n.",
    tokens: ["background: rgba(255,255,255,0.08)", "backdrop-filter: blur(16px)", "border: 1px solid rgba(255,255,255,0.14)"],
    prompt: "T\u1EA1o card theo phong c\xE1ch Frosted Glass v\u1EDBi n\u1EC1n b\xE1n trong su\u1ED1t, backdrop-filter blur(16px), vi\u1EC1n 1px m\u1EA3nh v\xE0 \u0111\u1EA3m b\u1EA3o \u0111\u1ED9 t\u01B0\u01A1ng ph\u1EA3n ch\u1EEF WCAG AA."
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
function searchItems({ query = "", limit = 10 } = {}) {
  const q = String(query || "").trim().toLowerCase();
  const cap = Math.max(1, Math.min(50, Number(limit) || 10));
  const terms = q.split(/\s+/).filter(Boolean);
  const matched = items_default.filter((item) => {
    if (!terms.length) return true;
    const hay = `${item.title} ${item.category} ${item.summary} ${item.tokens.join(" ")}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
  return { query: String(query || ""), total: matched.length, items: matched.slice(0, cap) };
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
    description: "M\u1EDF b\u1EA3ng UX UI Hao trong side pane ho\u1EB7c to\xE0n trang \u0111\u1EC3 duy\u1EC7t m\u1EABu UI/UX v\xE0 g\u1EEDi prompt cho Agent.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        tab: {
          type: "string",
          enum: ["library", "favorites"],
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
    description: "T\xECm ki\u1EBFm m\u1EABu UI/UX, design tokens v\xE0 prompt giao di\u1EC7n trong th\u01B0 vi\u1EC7n UX UI Hao.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["query"],
      properties: {
        query: { type: "string", description: "T\u1EEB kh\xF3a t\xECm ki\u1EBFm (v\xED d\u1EE5: bento, glass, command)." },
        limit: { type: "integer", minimum: 1, maximum: 50, description: "S\u1ED1 l\u01B0\u1EE3ng k\u1EBFt qu\u1EA3 t\u1ED1i \u0111a." }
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
      const tab = ["library", "favorites"].includes(args.tab) ? args.tab : "library";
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
      return {
        content: [{ type: "text", text: JSON.stringify(res, null, 2) }],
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
              description: "Starter MCP App UI cho UX UI Hao.",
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
