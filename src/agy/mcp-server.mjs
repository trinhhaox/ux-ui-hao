#!/usr/bin/env node
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { UiLearnHost } from '../host.js';
import { flatten, pageUrl, previewUrl, thumbUrl } from '../original-ui/catalog.ts';
import { searchLearn } from '../original-ui/learnui-data.ts';
import catalog from '../../data/catalog.json' with { type: 'json' };
import learn from '../../data/learnui.json' with { type: 'json' };
import learnVi from '../../data/learnui-vi.json' with { type: 'json' };
import localResources from '../../data/local-resources.json' with { type: 'json' };
import brandDesigns from '../../data/brand-designs.json' with { type: 'json' };
import openUiData from '../../data/open-ui-interactions.json' with { type: 'json' };

const OPEN_UI_RAW_BASE = openUiData?.meta?.rawBase || 'https://raw.githubusercontent.com/21ar/open-ui/main';
const OPEN_UI_ITEMS = Array.isArray(openUiData?.items) ? openUiData.items : [];

function openUiMediaUrl(relPath) {
  if (!relPath) return '';
  return `${OPEN_UI_RAW_BASE}/library/${String(relPath).split('/').map(encodeURIComponent).join('/')}`;
}

const APP_URI = 'ui://ux-ui-hao/app.html';
const SUPPORTED_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const ALLOWED_RPC_METHODS = new Set([
  'load',
  'save',
  'notesList',
  'notesRead',
  'notesWrite',
  'referenceSource',
  'brandDesignRead',
  'openUiGuideRead',
  'copyText',
]);

const flatCatalog = flatten(catalog);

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
  return undefined;
}

function readPackageMeta() {
  const candidates = [
    path.join(HERE, '..', 'package.json'),
    path.join(ROOT, 'package.json'),
  ];
  for (const file of candidates) {
    if (existsSync(file)) {
      try {
        return JSON.parse(readFileSync(file, 'utf8'));
      } catch {
        // continue
      }
    }
  }
  return { name: 'ux-ui-hao', version: '0.2.0' };
}

function readAppHtml() {
  if (process.env.QIAOMU_UI_LEARN_APP_HTML && existsSync(process.env.QIAOMU_UI_LEARN_APP_HTML)) {
    return readFileSync(process.env.QIAOMU_UI_LEARN_APP_HTML, 'utf8');
  }
  const candidates = [
    path.join(HERE, 'app.html'),
    path.join(ROOT, 'dist', 'app.html'),
  ];
  for (const file of candidates) {
    if (existsSync(file)) return readFileSync(file, 'utf8');
  }
  throw new Error('MCP App bundle missing (expected dist/app.html). Run: npm run build');
}

export function searchUiLearn({ query = '', scope = 'all', limit = 8 } = {}) {
  const q = String(query || '').trim().toLowerCase();
  const cap = Math.max(1, Math.min(25, Number(limit) || 8));
  const out = { query: String(query || ''), scope, dictionary: [], styles: [], designs: [], brands: [], interactions: [], localResources: [] };

  if (scope === 'all' || scope === 'dictionary' || scope === 'styles') {
    const hits = searchLearn(learn, q);
    if (scope === 'all' || scope === 'dictionary') {
      out.dictionary = hits.entries.slice(0, cap).map((e) => ({
        slug: e.slug,
        name: e.name,
        nameVi: learnVi.entries[e.slug]?.name || e.name,
        platform: e.platform,
        tagline: e.tagline,
        taglineVi: learnVi.entries[e.slug]?.tagline || e.tagline,
        parts: e.parts.slice(0, 6).map((p) => ({
          name: p.name,
          api: p.api,
        })),
        api: e.api.slice(0, 5),
        prompt: e.prompt,
      }));
    }
    if (scope === 'all' || scope === 'styles') {
      out.styles = hits.styles.slice(0, cap).map((s) => ({
        slug: s.slug,
        name: s.name,
        nameVi: learnVi.styles[s.slug]?.name || s.name,
        tagline: s.tagline,
        taglineVi: learnVi.styles[s.slug]?.tagline || s.tagline,
        signals: s.signals.slice(0, 6).map((g) => ({
          name: g.name,
          role: g.role,
          facet: g.facet,
        })),
        brief: s.brief,
      }));
    }
  }

  if (scope === 'all' || scope === 'gallery') {
    const terms = q.split(/\s+/).filter(Boolean);
    const matches = flatCatalog.filter((item) => {
      if (!terms.length) return true;
      const hay = `${item.row[0]} ${item.cat.n} ${item.cat.s} ${item.cat.k}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
    out.designs = matches.slice(0, cap).map((item) => ({
      key: item.key,
      title: item.row[0],
      kind: item.cat.k,
      category: item.cat.n,
      thumbUrl: thumbUrl(item.row),
      previewUrl: previewUrl(item.row, item.cat.k),
      pageUrl: pageUrl(item.row),
    }));
  }

  if (scope === 'all' || scope === 'brands') {
    const terms = q.split(/\s+/).filter(Boolean);
    const matchedBrands = brandDesigns
      .filter((b) => {
        if (!terms.length) return true;
        const hay = `${b.slug} ${b.name} ${b.category} ${b.categoryVi} ${b.mode} ${b.accent} ${b.tagline}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
      .slice(0, cap);

    const includeSpec = scope === 'brands' && matchedBrands.length <= 3;
    const designMdDirs = [
      path.join(HERE, '..', 'data', 'design-md'),
      path.join(ROOT, 'data', 'design-md'),
    ];
    const designMdRoot = designMdDirs.find((d) => existsSync(d));

    out.brands = matchedBrands.map((b) => {
      const entry = { ...b };
      if (includeSpec && designMdRoot) {
        const specPath = path.join(designMdRoot, b.slug, 'DESIGN.md');
        if (existsSync(specPath)) {
          try {
            entry.spec = readFileSync(specPath, 'utf8');
          } catch {
            // ignore read error
          }
        }
      }
      return entry;
    });
  }

  if (scope === 'all' || scope === 'interactions') {
    const terms = q.split(/\s+/).filter(Boolean);
    const matched = OPEN_UI_ITEMS.filter((item) => {
      if (!terms.length) return true;
      const hay = `${item.code} ${item.app} ${item.t} ${item.cat} ${item.k} ${item.tags.join(' ')} ${item.d}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    }).slice(0, cap);

    out.interactions = matched.map((item) => ({
      code: item.code,
      section: item.k,
      app: item.app,
      title: item.t,
      category: item.cat,
      tags: item.tags,
      duration: item.s,
      summary: item.d,
      posterUrl: openUiMediaUrl(item.p),
      videoUrl: openUiMediaUrl(item.v),
      guideUrl: `${OPEN_UI_RAW_BASE}/guides/references/${item.code}/DESIGN.md`,
    }));
  }

  if (scope === 'all' || scope === 'resources') {
    const terms = q.split(/\s+/).filter(Boolean);
    out.localResources = localResources
      .filter((r) => {
        if (!terms.length) return true;
        const hay = `${r.name} ${r.category} ${r.skill} ${r.summaryVi} ${r.summaryEn} ${r.tags.join(' ')}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
      .slice(0, cap);
  }

  return out;
}

const RESOURCE_META = {
  ui: {
    prefersBorder: false,
    csp: {
      resourceDomains: ['https://kombai-assets.b-cdn.net', 'https://agent.kombai.com', 'https://raw.githubusercontent.com'],
      frameDomains: ['https://agent.kombai.com', 'https://player.vimeo.com'],
    },
  },
};

export const TOOL_DEFINITIONS = [
  {
    name: 'open_ux_ui_hao',
    title: 'UX UI Hao',
    description:
      'Open the UX UI Hao studio in the Antigravity side pane or full page: browse 13,500+ designs, 62 UI component entries, 44 visual styles, 300 brand DESIGN.md systems, 2,475+ Open UI real-app interactions, local design resources, and the aesthetic quiz.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        tab: {
          type: 'string',
          enum: ['gallery', 'dictionary', 'styles', 'brands', 'interactions', 'resources', 'quiz'],
          description: 'Optional initial tab to open.',
        },
        query: {
          type: 'string',
          description: 'Optional search query to pre-filter the active tab.',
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
    description:
      'Search the bundled 13,500+ UI design gallery, 62 interactive UI component dictionary entries, 44 visual styles, 300 brand DESIGN.md systems, 2,475+ Open UI real-app interaction & motion recordings, and local design resources to retrieve design tokens, anatomy, APIs, and Vibe Coding prompts.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['query'],
      properties: {
        query: { type: 'string', description: 'Search keyword (English, Vietnamese, or Chinese).' },
        scope: {
          type: 'string',
          enum: ['all', 'gallery', 'dictionary', 'styles', 'brands', 'interactions', 'resources'],
          description: 'Which dataset to search (default: all). Use scope="brands" or scope="interactions" with a specific name/code to retrieve full DESIGN.md specs.',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 25,
          description: 'Maximum results per section (default: 8).',
        },
      },
    },
  },
  {
    name: 'ux_ui_hao_notes',
    title: 'UX UI Hao Notes',
    description: 'List, read, or write Markdown UI study notes stored in the plugin data directory.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['action'],
      properties: {
        action: { type: 'string', enum: ['list', 'read', 'write'] },
        folder: { type: 'string' },
        path: { type: 'string' },
        text: { type: 'string' },
        etag: { type: ['string', 'null'] },
      },
    },
  },
  {
    name: 'host_rpc',
    title: 'UI Learn Host RPC',
    description: 'Internal bridge used by the Qiaomu UI Learn MCP App.',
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
  const pkg = readPackageMeta();
  const host = new UiLearnHost({
    dataDir: options.dataDir ?? resolveDataDir(),
    notesRoot: options.notesRoot,
  });

  async function callTool(name, args = {}) {
    if (name === 'open_ux_ui_hao') {
      const tab = ['gallery', 'dictionary', 'styles', 'brands', 'interactions', 'resources', 'quiz'].includes(args.tab)
        ? args.tab
        : 'gallery';
      const query = typeof args.query === 'string' ? args.query.trim() : '';
      return {
        content: [
          {
            type: 'text',
            text: query
              ? `Opened UX UI Hao (${tab}, query: ${query}).`
              : `Opened UX UI Hao (${tab}).`,
          },
        ],
        structuredContent: { tab, query },
      };
    }

    if (name === 'ux_ui_hao_search') {
      const res = searchUiLearn(args);
      if (args.scope === 'interactions' && res.interactions.length > 0 && res.interactions.length <= 3) {
        await Promise.all(
          res.interactions.map(async (item) => {
            try {
              const guide = await host.openUiGuideRead({ code: item.code });
              item.spec = guide.markdown;
            } catch {
              // Offline or fetch failure — keep metadata only
            }
          }),
        );
      }
      const summary = `Found ${res.dictionary.length} dictionary entries, ${res.styles.length} styles, ${res.designs.length} gallery designs, ${res.brands.length} brand design systems, ${res.interactions.length} Open UI interactions, and ${res.localResources.length} local resources for "${res.query}".`;
      return {
        content: [{ type: 'text', text: `${summary}\n\n${JSON.stringify(res, null, 2)}` }],
        structuredContent: res,
      };
    }

    if (name === 'ux_ui_hao_notes') {
      const action = args.action;
      let result;
      if (action === 'list') result = await host.notesList({ folder: args.folder || '' });
      else if (action === 'read') result = await host.notesRead({ path: args.path });
      else if (action === 'write') {
        result = await host.notesWrite({
          path: args.path,
          text: args.text,
          etag: args.etag ?? null,
        });
      } else {
        throw new Error(`Unsupported notes action: ${action}`);
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        structuredContent: result,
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
        const value = await host[method](...rpcArgs);
        return {
          content: [{ type: 'text', text: 'ok' }],
          structuredContent: { ok: true, value },
        };
      } catch (e) {
        const msg = e?.message || String(e);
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
          serverInfo: { name: 'ux-ui-hao', version: pkg.version || '0.2.0' },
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
              description: 'Interactive UI design gallery, component dictionary, style atlas, and aesthetic quiz.',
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

  return { host, handleMessage, close: async () => {} };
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

  const shutdown = async () => {
    await runtime.close().catch(() => {});
    process.exit(0);
  };
  rl.on('close', shutdown);
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main().catch((e) => {
    process.stderr.write(`[qiaomu-ui-learn-agy] fatal: ${e?.stack || e?.message || e}\n`);
    process.exit(1);
  });
}
