import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import UiLearnHost from '../src/host.js';
import { searchUiLearn } from '../src/agy/mcp-server.mjs';

function startMcpClient(dataDir) {
  const child = spawn(
    process.execPath,
    ['dist/mcp-server.mjs', `--data-dir=${dataDir}`],
    { stdio: ['pipe', 'pipe', 'pipe'] },
  );
  const pending = new Map();
  let nextId = 1;
  const rl = createInterface({ input: child.stdout, crlfDelay: Infinity });
  rl.on('line', (line) => {
    const msg = JSON.parse(line);
    if (msg.id != null && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });
  const request = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
  const close = async () => {
    rl.close();
    child.stdin.end();
    await new Promise((resolve) => child.once('exit', resolve));
  };
  return { request, close };
}

test('bundled MCP stdio server handles initialize, tools, resources, and host_rpc persistence', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'qiaomu-ui-learn-agy-'));
  const client = startMcpClient(dir);
  try {
    const init = await client.request('initialize', { protocolVersion: '2025-06-18' });
    assert.equal(init.protocolVersion, '2025-06-18');
    assert.equal(init.serverInfo.name, 'ux-ui-hao');

    const { tools } = await client.request('tools/list');
    const names = tools.map((t) => t.name);
    assert.deepEqual(names, ['open_ux_ui_hao', 'ux_ui_hao_search', 'ux_ui_hao_notes', 'host_rpc']);
    const launcher = tools.find((t) => t.name === 'open_ux_ui_hao');
    assert.equal(launcher._meta.ui.resourceUri, 'ui://ux-ui-hao/app.html');
    assert.equal(launcher._meta['com.google.antigravity/ui'].entrypoints.length, 2);

    const { resources } = await client.request('resources/list');
    assert.equal(resources[0].uri, 'ui://ux-ui-hao/app.html');
    assert.equal(resources[0].mimeType, 'text/html;profile=mcp-app');

    const readRes = await client.request('resources/read', { uri: 'ui://ux-ui-hao/app.html' });
    const appHtml = readRes.contents[0].text;
    assert.ok(appHtml.includes('<!doctype html>'));
    assert.ok(appHtml.includes('qpg-dsh-surface qpg-dsh-host'), 'app.html must mount inside qpg-dsh-surface qpg-dsh-host');
    assert.match(appHtml, /--text-normal:\s*var\(--color-text-primary/, 'app.html must bridge --text-normal from --color-text-primary');

    const openEmpty = await client.request('tools/call', { name: 'open_ux_ui_hao', arguments: {} });
    assert.equal(openEmpty.structuredContent.tab, 'gallery');

    const searchRes = await client.request('tools/call', {
      name: 'ux_ui_hao_search',
      arguments: { query: 'glassmorphism', scope: 'all', limit: 3 },
    });
    assert.ok(searchRes.structuredContent.styles.length >= 1);

    const openBrands = await client.request('tools/call', {
      name: 'open_ux_ui_hao',
      arguments: { tab: 'brands', query: 'linear' },
    });
    assert.equal(openBrands.structuredContent.tab, 'brands');

    const brandSearch = await client.request('tools/call', {
      name: 'ux_ui_hao_search',
      arguments: { query: 'linear', scope: 'brands', limit: 3 },
    });
    assert.ok(brandSearch.structuredContent.brands.length >= 1);
    assert.equal(brandSearch.structuredContent.brands[0].slug, 'linear');
    assert.match(brandSearch.structuredContent.brands[0].spec, /Linear/);

    const stringersRes = await client.request('tools/call', {
      name: 'ux_ui_hao_search',
      arguments: { query: 'stringers', scope: 'resources', limit: 10 },
    });
    assert.equal(stringersRes.structuredContent.localResources.length, 5);

    const readBrand = await client.request('tools/call', {
      name: 'host_rpc',
      arguments: { method: 'brandDesignRead', args: [{ slug: 'linear' }] },
    });
    assert.equal(readBrand.structuredContent.ok, true);
    assert.match(readBrand.structuredContent.value.markdown, /Linear/);

    const badBrandSlug = await client.request('tools/call', {
      name: 'host_rpc',
      arguments: { method: 'brandDesignRead', args: [{ slug: '../package.json' }] },
    });
    assert.equal(badBrandSlug.structuredContent.ok, false);
    assert.match(badBrandSlug.structuredContent.error, /Invalid brand slug/);

    const writeNote = await client.request('tools/call', {
      name: 'ux_ui_hao_notes',
      arguments: { action: 'write', path: 'study.md', text: '# Notes\nTest' },
    });
    assert.equal(writeNote.structuredContent.path, 'study.md');

    const loaded = await client.request('tools/call', {
      name: 'host_rpc',
      arguments: { method: 'load', args: [] },
    });
    assert.equal(loaded.structuredContent.ok, true);
    assert.equal(loaded.structuredContent.value.revision, 0);

    const saved = await client.request('tools/call', {
      name: 'host_rpc',
      arguments: { method: 'save', args: [{ revision: 0, data: { language: 'vi' } }] },
    });
    assert.equal(saved.structuredContent.ok, true);
    assert.equal(saved.structuredContent.value.revision, 1);

    const badCopyType = await client.request('tools/call', {
      name: 'host_rpc',
      arguments: { method: 'copyText', args: [{ text: 123 }] },
    });
    assert.equal(badCopyType.structuredContent.ok, false);
    assert.match(badCopyType.structuredContent.error, /string/);

    const oversizeCopy = await client.request('tools/call', {
      name: 'host_rpc',
      arguments: { method: 'copyText', args: [{ text: 'a'.repeat(2 * 1024 * 1024 + 1) }] },
    });
    assert.equal(oversizeCopy.structuredContent.ok, false);
    assert.match(oversizeCopy.structuredContent.error, /2 MB/);
  } finally {
    await client.close();
    await rm(dir, { recursive: true, force: true });
  }
});

test('UiLearnHost.copyText delegates valid text to configured clipboardWriter', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'qiaomu-ui-learn-host-copy-'));
  const copied = [];
  try {
    const host = new UiLearnHost({
      dataDir: dir,
      clipboardWriter: async (text) => {
        copied.push(text);
        return Buffer.byteLength(text, 'utf8');
      },
    });
    const res = await host.copyText({ text: '乔木 UI 复刻提示词' });
    assert.equal(res.ok, true);
    assert.equal(res.bytes, Buffer.byteLength('乔木 UI 复刻提示词', 'utf8'));
    assert.deepEqual(copied, ['乔木 UI 复刻提示词']);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('searchUiLearn queries bundled Open UI interactions and UiLearnHost.openUiGuideRead caches guides', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'qiaomu-ui-learn-openui-'));
  let fetchCalls = 0;
  try {
    const res = searchUiLearn({ query: '1641945550', scope: 'interactions', limit: 5 });
    assert.equal(res.interactions.length, 1);
    assert.equal(res.interactions[0].app, 'Bevel');
    assert.match(res.interactions[0].videoUrl, /raw\.githubusercontent\.com\/21ar\/open-ui\/main\/library\//);

    const host = new UiLearnHost({
      dataDir: dir,
      fetchFn: async () => {
        fetchCalls += 1;
        return {
          ok: true,
          status: 200,
          text: async () => '# Shots 1641945550\n\nMock DESIGN.md',
        };
      },
    });
    const first = await host.openUiGuideRead({ code: '1641945550' });
    assert.equal(first.cached, false);
    assert.match(first.markdown, /Mock DESIGN\.md/);
    assert.equal(fetchCalls, 1);

    const second = await host.openUiGuideRead({ code: '1641945550' });
    assert.equal(second.cached, true);
    assert.equal(fetchCalls, 1);

    await assert.rejects(() => host.openUiGuideRead({ code: '../etc/passwd' }), /Invalid Open UI reference code/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
