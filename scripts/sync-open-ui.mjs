#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT_FILE = path.join(ROOT, 'data', 'open-ui-interactions.json');
const CATALOG_URL = 'https://raw.githubusercontent.com/21ar/open-ui/main/design/catalog.js';

function truncate(str, max = 220) {
  const clean = String(str || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

async function loadSourceText() {
  const fileArg = process.argv.find((a) => a.startsWith('--file='));
  if (fileArg) {
    return readFile(path.resolve(fileArg.slice('--file='.length)), 'utf8');
  }
  const res = await fetch(CATALOG_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Open UI catalog.js: HTTP ${res.status}`);
  }
  return res.text();
}

const source = await loadSourceText();
const sandbox = {};
vm.runInNewContext(`${source}\n;globalThis.__OUT = { featured, catalog };`, sandbox, {
  timeout: 5000,
});

const rawCatalog = Array.isArray(sandbox.__OUT?.catalog) ? sandbox.__OUT.catalog : [];
const featured = Array.isArray(sandbox.__OUT?.featured) ? sandbox.__OUT.featured : [];

const sections = new Set(['shots', 'motion', 'appsites']);
const appSet = new Set();
const tagCounts = new Map();
const sectionCounts = { shots: 0, motion: 0, appsites: 0 };

const items = [];
for (const row of rawCatalog) {
  if (!sections.has(row?.k) || !row?.v || !row?.reference_code) continue;
  const app = String(row.n || '').trim();
  const title = String(row.t || '').trim();
  if (!app || !title) continue;
  appSet.add(app);
  sectionCounts[row.k] = (sectionCounts[row.k] || 0) + 1;
  const tags = Array.isArray(row.tags)
    ? row.tags.map((x) => String(x).trim()).filter(Boolean).slice(0, 10)
    : [];
  for (const tag of tags) {
    tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
  }
  items.push({
    code: String(row.reference_code),
    k: row.k,
    app,
    t: title,
    cat: String(row.c || '').trim(),
    tags,
    d: truncate(row.d, 200),
    p: String(row.p || '').trim(),
    v: String(row.v || '').trim(),
    s: Number.isFinite(Number(row.s)) ? Math.round(Number(row.s) * 10) / 10 : 0,
  });
}

const topTags = [...tagCounts.entries()]
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  .slice(0, 48)
  .map(([name, count]) => ({ name, count }));

const payload = {
  meta: {
    source: 'https://github.com/21ar/open-ui',
    homepage: 'https://openui.lol/',
    rawBase: 'https://raw.githubusercontent.com/21ar/open-ui/main',
    total: items.length,
    apps: appSet.size,
    sections: sectionCounts,
    featured,
    topTags,
  },
  items,
};

const json = JSON.stringify(payload);
await writeFile(OUT_FILE, json, 'utf8');
console.log(
  `Synced Open UI -> ${path.relative(ROOT, OUT_FILE)} (${items.length} interactions, ${appSet.size} apps, ${(Buffer.byteLength(json) / 1024).toFixed(1)} KiB)`,
);
