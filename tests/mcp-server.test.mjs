import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SERVER = path.join(ROOT, 'dist', 'mcp-server.mjs');

test('dist/mcp-server.mjs handles initialize, tools, host_rpc, and resources/read', async () => {
  const dataDir = await mkdtemp(path.join(tmpdir(), 'ux-ui-hao-test-'));
  const child = spawn(process.execPath, [SERVER, `--data-dir=${dataDir}`], {
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  const rl = createInterface({ input: child.stdout });
  const pending = new Map();
  rl.on('line', (line) => {
    const msg = JSON.parse(line);
    const resolve = pending.get(msg.id);
    if (resolve) {
      pending.delete(msg.id);
      resolve(msg);
    }
  });

  const rpc = (id, method, params = {}) =>
    new Promise((resolve) => {
      pending.set(id, resolve);
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });

  try {
    const init = await rpc(1, 'initialize', { protocolVersion: '2025-06-18' });
    assert.equal(init.result.serverInfo.name, 'ux-ui-hao');

    const tools = await rpc(2, 'tools/list');
    assert.deepEqual(
      tools.result.tools.map((t) => t.name),
      ['open_ux_ui_hao', 'ux_ui_hao_search', 'host_rpc'],
    );

    const search = await rpc(3, 'tools/call', {
      name: 'ux_ui_hao_search',
      arguments: { query: 'bento' },
    });
    assert.equal(search.result.structuredContent.items[0].id, 'bento-grid');

    const save = await rpc(4, 'tools/call', {
      name: 'host_rpc',
      arguments: { method: 'save', args: [{ revision: 0, data: { favorites: ['bento-grid'] } }] },
    });
    assert.equal(save.result.structuredContent.ok, true);
    assert.equal(save.result.structuredContent.value.revision, 1);

    const load = await rpc(5, 'tools/call', {
      name: 'host_rpc',
      arguments: { method: 'load' },
    });
    assert.deepEqual(load.result.structuredContent.value.data.favorites, ['bento-grid']);

    const res = await rpc(6, 'resources/read', { uri: 'ui://ux-ui-hao/app.html' });
    assert.equal(res.result.contents[0].mimeType, 'text/html;profile=mcp-app');
    assert.match(res.result.contents[0].text, /UX UI Hao/);
  } finally {
    rl.close();
    child.kill();
    await rm(dataDir, { recursive: true, force: true });
  }
});
