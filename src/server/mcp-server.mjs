#!/usr/bin/env node
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath, pathToFileURL } from 'node:url';
import items from '../../data/items.json' with { type: 'json' };
import { StateStore } from './storage.js';

const APP_URI = 'ui://ux-ui-hao/app.html';
const SUPPORTED_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const ALLOWED_RPC_METHODS = new Set(['load', 'save']);

function resolveDataDir(argv = process.argv.slice(2)) {
  for (const arg of argv) {
    if (arg.startsWith('--data-dir=')) {
      const val = arg.slice('--data-dir='.length).trim();
      if (val) return path.resolve(val);
    }
  }
  if (process.env.PLUGIN_DATA?.trim()) {
    return path.resolve(process.env.PLUGIN_DATA.trim());
  }
  return path.join(homedir(), '.ux-ui-hao');
}

function readAppHtml() {
  if (process.env.UX_UI_HAO_APP_HTML && existsSync(process.env.UX_UI_HAO_APP_HTML)) {
    return readFileSync(process.env.UX_UI_HAO_APP_HTML, 'utf8');
  }
  const candidates = [path.join(HERE, 'app.html'), path.join(ROOT, 'dist', 'app.html')];
  for (const file of candidates) {
    if (existsSync(file)) return readFileSync(file, 'utf8');
  }
  throw new Error('MCP App bundle missing (expected dist/app.html). Run: npm run build');
}

export function searchItems({ query = '', limit = 10 } = {}) {
  const q = String(query || '').trim().toLowerCase();
  const cap = Math.max(1, Math.min(50, Number(limit) || 10));
  const terms = q.split(/\s+/).filter(Boolean);
  const matched = items.filter((item) => {
    if (!terms.length) return true;
    const hay = `${item.title} ${item.category} ${item.summary} ${item.tokens.join(' ')}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
  return { query: String(query || ''), total: matched.length, items: matched.slice(0, cap) };
}

const RESOURCE_META = {
  ui: {
    prefersBorder: false,
  },
};

export const TOOL_DEFINITIONS = [
  {
    name: 'open_ux_ui_hao',
    title: 'UX UI Hao',
    description: 'Mở bảng UX UI Hao trong side pane hoặc toàn trang để duyệt mẫu UI/UX và gửi prompt cho Agent.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        tab: {
          type: 'string',
          enum: ['library', 'favorites'],
          description: 'Tab khởi tạo tùy chọn.',
        },
        query: {
          type: 'string',
          description: 'Từ khóa lọc sẵn tùy chọn.',
        },
      },
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'aux_pane', title: 'UX UI Hao' },
          { type: 'global', title: 'UX UI Hao' },
        ],
      },
    },
  },
  {
    name: 'ux_ui_hao_search',
    title: 'Search UX UI Hao',
    description: 'Tìm kiếm mẫu UI/UX, design tokens và prompt giao diện trong thư viện UX UI Hao.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['query'],
      properties: {
        query: { type: 'string', description: 'Từ khóa tìm kiếm (ví dụ: bento, glass, command).' },
        limit: { type: 'integer', minimum: 1, maximum: 50, description: 'Số lượng kết quả tối đa.' },
      },
    },
  },
  {
    name: 'host_rpc',
    title: 'UX UI Hao Host RPC',
    description: 'Cầu nối lưu trữ nội bộ cho MCP App UX UI Hao.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['method'],
      properties: {
        method: { type: 'string', enum: [...ALLOWED_RPC_METHODS] },
        args: { type: 'array' },
      },
    },
    _meta: {
      ui: { visibility: ['app'] },
    },
  },
];

export function createMcpRuntime(options = {}) {
  const store = new StateStore(options.dataDir ?? resolveDataDir());

  async function callTool(name, args = {}) {
    if (name === 'open_ux_ui_hao') {
      const tab = ['library', 'favorites'].includes(args.tab) ? args.tab : 'library';
      const query = typeof args.query === 'string' ? args.query.trim() : '';
      return {
        content: [
          {
            type: 'text',
            text: query ? `Opened UX UI Hao (${tab}, query: ${query}).` : `Opened UX UI Hao (${tab}).`,
          },
        ],
        structuredContent: { tab, query },
      };
    }

    if (name === 'ux_ui_hao_search') {
      const res = searchItems(args);
      return {
        content: [{ type: 'text', text: JSON.stringify(res, null, 2) }],
        structuredContent: res,
      };
    }

    if (name === 'host_rpc') {
      const method = String(args.method || '');
      if (!ALLOWED_RPC_METHODS.has(method)) {
        return {
          content: [{ type: 'text', text: `Unknown host_rpc method: ${method}` }],
          structuredContent: { ok: false, error: `Unknown host_rpc method: ${method}` },
        };
      }
      const rpcArgs = Array.isArray(args.args) ? args.args : [];
      try {
        const value = await store[method](...rpcArgs);
        return {
          content: [{ type: 'text', text: 'ok' }],
          structuredContent: { ok: true, value },
        };
      } catch (err) {
        const msg = err?.message || String(err);
        return {
          content: [{ type: 'text', text: msg }],
          structuredContent: { ok: false, error: msg },
        };
      }
    }

    throw Object.assign(new Error(`Unknown tool: ${name}`), { code: -32601 });
  }

  async function handleMessage(msg) {
    if (!msg || typeof msg !== 'object') return null;
    const { id, method, params } = msg;
    const isNotification = id === undefined || id === null;
    const ok = (result) => (isNotification ? null : { jsonrpc: '2.0', id, result });
    const err = (code, message) => (isNotification ? null : { jsonrpc: '2.0', id, error: { code, message } });

    try {
      if (method === 'initialize') {
        const reqVer = params?.protocolVersion;
        const protocolVersion = SUPPORTED_VERSIONS.includes(reqVer) ? reqVer : SUPPORTED_VERSIONS[0];
        return ok({
          protocolVersion,
          capabilities: { tools: {}, resources: {} },
          serverInfo: { name: 'ux-ui-hao', version: '0.1.0' },
        });
      }
      if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
        return null;
      }
      if (method === 'ping') return ok({});
      if (method === 'tools/list') return ok({ tools: TOOL_DEFINITIONS });
      if (method === 'tools/call') {
        try {
          return ok(await callTool(params?.name, params?.arguments || {}));
        } catch (e) {
          if (e.code) return err(e.code, e.message);
          return ok({ isError: true, content: [{ type: 'text', text: e?.message || String(e) }] });
        }
      }
      if (method === 'resources/list') {
        return ok({
          resources: [
            {
              uri: APP_URI,
              name: 'UX UI Hao',
              description: 'Starter MCP App UI cho UX UI Hao.',
              mimeType: 'text/html;profile=mcp-app',
              _meta: RESOURCE_META,
            },
          ],
        });
      }
      if (method === 'resources/read') {
        if (params?.uri !== APP_URI) return err(-32002, `Resource not found: ${params?.uri}`);
        return ok({
          contents: [
            {
              uri: APP_URI,
              mimeType: 'text/html;profile=mcp-app',
              text: readAppHtml(),
              _meta: RESOURCE_META,
            },
          ],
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
    if (obj) process.stdout.write(JSON.stringify(obj) + '\n');
  };

  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let msg;
    try {
      msg = JSON.parse(trimmed);
    } catch {
      send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
      return;
    }
    send(await runtime.handleMessage(msg));
  });

  const shutdown = () => process.exit(0);
  rl.on('close', shutdown);
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main().catch((err) => {
    process.stderr.write(`[ux-ui-hao] fatal: ${err?.stack || err?.message || err}\n`);
    process.exit(1);
  });
}
