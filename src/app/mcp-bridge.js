export function installSafeStorageShim() {
  for (const key of ['localStorage', 'sessionStorage']) {
    let broken = false;
    try {
      const s = globalThis[key];
      const probe = '__ux_ui_hao_probe__';
      s.setItem(probe, '1');
      s.removeItem(probe);
    } catch {
      broken = true;
    }
    if (!broken) continue;
    const mem = new Map();
    const shim = {
      get length() { return mem.size; },
      clear() { mem.clear(); },
      getItem(k) { return mem.has(String(k)) ? mem.get(String(k)) : null; },
      key(i) { return Array.from(mem.keys())[i] ?? null; },
      removeItem(k) { mem.delete(String(k)); },
      setItem(k, v) { mem.set(String(k), String(v)); },
    };
    try {
      Object.defineProperty(globalThis, key, { value: shim, configurable: true });
    } catch {
      // Ignore if host locks descriptor
    }
  }
}

export function createConcurrencyQueue(maxConcurrent = 3) {
  let active = 0;
  const waiting = [];
  const next = () => {
    while (active < maxConcurrent && waiting.length > 0) {
      const task = waiting.shift();
      active += 1;
      Promise.resolve()
        .then(task.fn)
        .then(
          (res) => {
            active -= 1;
            next();
            task.resolve(res);
          },
          (err) => {
            active -= 1;
            next();
            task.reject(err);
          },
        );
    }
  };
  return (fn) =>
    new Promise((resolve, reject) => {
      waiting.push({ fn, resolve, reject });
      next();
    });
}

export function mcpRemoteApi(app, methods, { toolName = 'host_rpc', maxConcurrent = 3 } = {}) {
  const enqueue = createConcurrencyQueue(maxConcurrent);
  return Object.fromEntries(
    methods.map((method) => [
      method,
      (...args) =>
        enqueue(async () => {
          const result = await app.callServerTool({
            name: toolName,
            arguments: { method, args },
          });
          if (result?.isError) {
            throw new Error(result.content?.[0]?.text || `Host RPC failed: ${method}`);
          }
          const payload = result?.structuredContent;
          if (payload?.ok === true) return payload.value;
          throw new Error(payload?.error || `Host RPC failed: ${method}`);
        }),
    ]),
  );
}
