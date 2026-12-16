export function createChatBridge(app) {
  const getCaps = () => app?.getHostCapabilities?.() || {};

  const copyFallback = async (value) => {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return { ok: true, mode: 'clipboard' };
    }
    return { ok: false, reason: 'unsupported' };
  };

  return {
    canSend() {
      return Boolean(getCaps().message);
    },
    async sendToChat(text) {
      const value = String(text || '').trim();
      if (!value) return { ok: false, reason: 'empty' };
      const caps = getCaps();
      if (caps.message) {
        await app.sendMessage({ role: 'user', content: [{ type: 'text', text: value }] });
        return { ok: true, mode: 'send' };
      }
      if (caps.updateModelContext) {
        await app.updateModelContext({ content: [{ type: 'text', text: value }] });
        return { ok: true, mode: 'context' };
      }
      return copyFallback(value);
    },
  };
}
