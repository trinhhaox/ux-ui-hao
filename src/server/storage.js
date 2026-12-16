import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

const MAX_STATE_BYTES = 2 * 1024 * 1024;

export class StateStore {
  constructor(dataDir) {
    this.file = path.join(path.resolve(dataDir), 'state.json');
    this.queue = Promise.resolve();
  }

  async load() {
    try {
      const raw = JSON.parse(await readFile(this.file, 'utf8'));
      if (
        !Number.isSafeInteger(raw?.revision) ||
        raw.revision < 0 ||
        !raw.data ||
        typeof raw.data !== 'object' ||
        Array.isArray(raw.data)
      ) {
        throw new Error('Invalid state file');
      }
      return raw;
    } catch (err) {
      if (err?.code === 'ENOENT') return { revision: 0, data: {} };
      throw new Error('Could not read saved state', { cause: err });
    }
  }

  save(input) {
    const task = this.queue
      .catch(() => {})
      .then(async () => {
        if (
          !input ||
          !Number.isSafeInteger(input.revision) ||
          !input.data ||
          typeof input.data !== 'object' ||
          Array.isArray(input.data)
        ) {
          throw new Error('Invalid state payload');
        }
        const current = await this.load();
        if (input.revision !== current.revision) {
          throw new Error('State conflict: reload before saving');
        }
        const next = { revision: current.revision + 1, data: input.data };
        const text = JSON.stringify(next);
        if (Buffer.byteLength(text, 'utf8') > MAX_STATE_BYTES) {
          throw new Error('State exceeds 2 MB limit');
        }
        await mkdir(path.dirname(this.file), { recursive: true, mode: 0o700 });
        const temp = `${this.file}.${randomUUID()}.tmp`;
        await writeFile(temp, text, { mode: 0o600 });
        await rename(temp, this.file);
        return next;
      });
    this.queue = task;
    return task;
  }
}
