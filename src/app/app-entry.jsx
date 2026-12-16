import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  App as McpApp,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';
import items from '../../data/items.json';
import { installSafeStorageShim, mcpRemoteApi } from './mcp-bridge.js';
import { createChatBridge } from './chat-bridge.js';
import appCss from './app.css';

installSafeStorageShim();

const styleEl = document.createElement('style');
styleEl.textContent = appCss;
document.head.append(styleEl);

function applyThemeContext(ctx) {
  const theme = ctx?.theme === 'dark' ? 'dark' : 'light';
  applyDocumentTheme(theme);
  document.documentElement.setAttribute('data-theme', theme);
  if (ctx?.styles?.variables) {
    applyHostStyleVariables(ctx.styles.variables);
  }
}

function UxUiHaoApp() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('library');
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [revision, setRevision] = useState(0);
  const [status, setStatus] = useState('');
  const [bridges, setBridges] = useState({ api: null, chat: null });

  useEffect(() => {
    let alive = true;
    const mcpApp = new McpApp(
      { name: 'ux-ui-hao', version: typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.1.0' },
      {},
    );
    const api = mcpRemoteApi(mcpApp, ['load', 'save']);
    const chat = createChatBridge(mcpApp);

    const applyToolArgs = (payload) => {
      if (!payload) return;
      if (payload.tab === 'library' || payload.tab === 'favorites') setTab(payload.tab);
      if (typeof payload.query === 'string') setQuery(payload.query);
    };

    mcpApp.onhostcontextchanged = (ctx) => applyThemeContext(ctx);
    mcpApp.ontoolinput = ({ arguments: args }) => applyToolArgs(args);
    mcpApp.ontoolresult = (res) => applyToolArgs(res?.structuredContent);

    mcpApp
      .connect()
      .then(async () => {
        if (!alive) return;
        applyThemeContext(mcpApp.getHostContext() || { theme: 'light' });
        const saved = await api.load().catch(() => ({ revision: 0, data: {} }));
        if (!alive) return;
        setRevision(saved.revision || 0);
        setFavorites(Array.isArray(saved.data?.favorites) ? saved.data.favorites : []);
        setBridges({ api, chat });
        setReady(true);
      })
      .catch((err) => {
        if (alive) setError(err?.message || String(err));
      });

    return () => {
      alive = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (tab === 'favorites' && !favorites.includes(item.id)) return false;
      if (!q) return true;
      return `${item.title} ${item.category} ${item.summary} ${item.tokens.join(' ')}`.toLowerCase().includes(q);
    });
  }, [tab, query, favorites]);

  const toggleFavorite = async (id) => {
    const nextFavorites = favorites.includes(id)
      ? favorites.filter((x) => x !== id)
      : [...favorites, id];
    setFavorites(nextFavorites);
    if (!bridges.api) return;
    try {
      const saved = await bridges.api.save({ revision, data: { favorites: nextFavorites } });
      setRevision(saved.revision);
      setStatus('Đã lưu vào plugin data');
    } catch (err) {
      setStatus(err?.message || 'Lỗi khi lưu');
    }
  };

  const sendPrompt = async (item) => {
    if (!bridges.chat) return;
    const res = await bridges.chat.sendToChat(
      `[UX UI Hao · ${item.title}]\n${item.prompt}\n\nDesign Tokens:\n- ${item.tokens.join('\n- ')}`,
    );
    if (res.ok) {
      setStatus(res.mode === 'clipboard' ? 'Đã copy prompt vào clipboard' : 'Đã gửi prompt cho Agent');
    } else {
      setStatus('Không thể gửi prompt');
    }
  };

  if (error) return <div className="uxh-shell" role="alert">{error}</div>;
  if (!ready) return <div className="uxh-shell">Đang tải UX UI Hao…</div>;

  const canSendDirect = bridges.chat?.canSend();

  return (
    <div className="uxh-shell">
      <header className="uxh-header">
        <div>
          <h1 className="uxh-title">UX UI Hao</h1>
          <p className="uxh-subtitle">Starter Template · Antigravity MCP App</p>
        </div>
        <div className="uxh-tabs">
          <button
            type="button"
            className={`uxh-tab ${tab === 'library' ? 'is-active' : ''}`}
            onClick={() => setTab('library')}
          >
            Thư viện ({items.length})
          </button>
          <button
            type="button"
            className={`uxh-tab ${tab === 'favorites' ? 'is-active' : ''}`}
            onClick={() => setTab('favorites')}
          >
            Đã lưu ({favorites.length})
          </button>
        </div>
      </header>

      <input
        className="uxh-search"
        type="search"
        placeholder="Tìm mẫu UI, token hoặc từ khóa..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {status && <div className="uxh-status">{status}</div>}

      <div className="uxh-grid">
        {filtered.map((item) => {
          const isFav = favorites.includes(item.id);
          return (
            <article key={item.id} className="uxh-card">
              <div className="uxh-card-top">
                <strong>{item.title}</strong>
                <span className="uxh-badge">{item.category}</span>
              </div>
              <p style={{ margin: 0 }}>{item.summary}</p>
              <div className="uxh-tokens">
                {item.tokens.map((token) => (
                  <code key={token} className="uxh-token">{token}</code>
                ))}
              </div>
              <div className="uxh-actions">
                <button type="button" className="uxh-btn" onClick={() => toggleFavorite(item.id)}>
                  {isFav ? '★ Đã lưu' : '☆ Lưu'}
                </button>
                <button type="button" className="uxh-btn uxh-btn-primary" onClick={() => sendPrompt(item)}>
                  {canSendDirect ? 'Gửi cho Agent' : 'Copy Prompt'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

const mount = document.getElementById('app') || document.body;
createRoot(mount).render(<UxUiHaoApp />);
