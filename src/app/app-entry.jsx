import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  App as McpApp,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';
import items from '../../data/items.json';
import resources from '../../data/resources.json';
import styles from '../../data/styles.json';
import { installSafeStorageShim, mcpRemoteApi } from './mcp-bridge.js';
import { createChatBridge } from './chat-bridge.js';
import appCss from './app.css';

installSafeStorageShim();

const styleEl = document.createElement('style');
styleEl.textContent = appCss;
document.head.append(styleEl);

const VALID_TABS = new Set(['styles', 'components', 'resources', 'favorites']);

function applyThemeContext(ctx) {
  const theme = ctx?.theme === 'dark' ? 'dark' : 'light';
  applyDocumentTheme(theme);
  document.documentElement.setAttribute('data-theme', theme);
  if (ctx?.styles?.variables) {
    applyHostStyleVariables(ctx.styles.variables);
  }
}

function buildAllEntries() {
  return [
    ...styles.map((s) => ({ kind: 'style', key: `style:${s.id}`, data: s })),
    ...items.map((c) => ({ kind: 'component', key: `component:${c.id}`, data: c })),
    ...resources.map((r) => ({ kind: 'resource', key: `resource:${r.id}`, data: r })),
  ];
}

function UxUiHaoApp() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('styles');
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [revision, setRevision] = useState(0);
  const [status, setStatus] = useState('');
  const [bridges, setBridges] = useState({ api: null, chat: null });

  const allEntries = useMemo(buildAllEntries, []);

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
      const nextTab = payload.tab === 'library' ? 'components' : payload.tab;
      if (VALID_TABS.has(nextTab)) {
        setTab(nextTab);
        setCategory('all');
      }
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

  const categories = useMemo(() => {
    if (tab === 'components') {
      return ['all', ...new Set(items.map((x) => x.category))];
    }
    if (tab === 'resources') {
      return ['all', ...new Set(resources.map((x) => x.category))];
    }
    return [];
  }, [tab]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter(({ kind, key, data }) => {
      if (tab === 'styles' && kind !== 'style') return false;
      if (tab === 'components' && kind !== 'component') return false;
      if (tab === 'resources' && kind !== 'resource') return false;
      if (tab === 'favorites' && !favorites.includes(key) && !favorites.includes(data.id)) return false;

      if (category !== 'all' && data.category !== category) return false;
      if (!q) return true;

      const text =
        kind === 'style'
          ? `${data.name} ${data.tagline} ${data.typography} ${data.signals.join(' ')}`
          : kind === 'component'
            ? `${data.title} ${data.category} ${data.summary} ${data.tokens.join(' ')}`
            : `${data.name} ${data.category} ${data.description} ${data.tags.join(' ')}`;
      return text.toLowerCase().includes(q);
    });
  }, [allEntries, tab, category, query, favorites]);

  const toggleFavorite = async (key) => {
    const nextFavorites = favorites.includes(key)
      ? favorites.filter((x) => x !== key)
      : [...favorites, key];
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

  const sendEntryPrompt = async (entry) => {
    if (!bridges.chat) return;
    let text = '';
    if (entry.kind === 'style') {
      const s = entry.data;
      text = `[UX UI Hao · Phong cách ${s.name}]\n${s.prompt}\n\nBảng màu: ${s.palette.join(', ')}\nTypography: ${s.typography}\nDấu hiệu: ${s.signals.join('; ')}`;
    } else if (entry.kind === 'component') {
      const c = entry.data;
      text = `[UX UI Hao · Component ${c.title}]\n${c.prompt}\n\nDesign Tokens:\n- ${c.tokens.join('\n- ')}`;
    } else {
      const r = entry.data;
      text = `[UX UI Hao · Tài nguyên ${r.name}]\n${r.prompt}\nTham khảo: ${r.url}`;
    }

    const res = await bridges.chat.sendToChat(text);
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
          <p className="uxh-subtitle">Phong cách thiết kế · Mẫu UI · Tài nguyên</p>
        </div>
        <div className="uxh-tabs">
          <button
            type="button"
            className={`uxh-tab ${tab === 'styles' ? 'is-active' : ''}`}
            onClick={() => { setTab('styles'); setCategory('all'); }}
          >
            Phong cách ({styles.length})
          </button>
          <button
            type="button"
            className={`uxh-tab ${tab === 'components' ? 'is-active' : ''}`}
            onClick={() => { setTab('components'); setCategory('all'); }}
          >
            Mẫu UI ({items.length})
          </button>
          <button
            type="button"
            className={`uxh-tab ${tab === 'resources' ? 'is-active' : ''}`}
            onClick={() => { setTab('resources'); setCategory('all'); }}
          >
            Tài nguyên ({resources.length})
          </button>
          <button
            type="button"
            className={`uxh-tab ${tab === 'favorites' ? 'is-active' : ''}`}
            onClick={() => { setTab('favorites'); setCategory('all'); }}
          >
            Đã lưu ({favorites.length})
          </button>
        </div>
      </header>

      <div className="uxh-toolbar">
        <input
          className="uxh-search"
          type="search"
          placeholder="Tìm phong cách, component, token hoặc tài nguyên..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {categories.length > 0 && (
          <div className="uxh-chips">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`uxh-chip ${category === cat ? 'is-active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat === 'all' ? 'Tất cả' : cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {status && <div className="uxh-status">{status}</div>}

      {filtered.length === 0 ? (
        <div className="uxh-empty">Không có mục nào khớp với bộ lọc hiện tại.</div>
      ) : (
        <div className="uxh-grid">
          {filtered.map((entry) => {
            const { kind, key, data } = entry;
            const isFav = favorites.includes(key) || favorites.includes(data.id);

            return (
              <article key={key} className="uxh-card">
                <div className="uxh-card-top">
                  <strong>{kind === 'component' ? data.title : data.name}</strong>
                  <span className="uxh-badge">
                    {kind === 'style' ? 'Style' : data.category}
                  </span>
                </div>

                {kind === 'style' && (
                  <>
                    <div className="uxh-swatches" title={data.palette.join(' · ')}>
                      {data.palette.map((hex) => (
                        <span
                          key={hex}
                          className="uxh-swatch"
                          style={{ background: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                    <p style={{ margin: 0 }}>{data.tagline}</p>
                    <p className="uxh-meta">Font: {data.typography}</p>
                    <div className="uxh-tokens">
                      {data.signals.map((sig) => (
                        <span key={sig} className="uxh-token">{sig}</span>
                      ))}
                    </div>
                  </>
                )}

                {kind === 'component' && (
                  <>
                    <p style={{ margin: 0 }}>{data.summary}</p>
                    <div className="uxh-tokens">
                      {data.tokens.map((token) => (
                        <code key={token} className="uxh-token">{token}</code>
                      ))}
                    </div>
                  </>
                )}

                {kind === 'resource' && (
                  <>
                    <p style={{ margin: 0 }}>{data.description}</p>
                    <div className="uxh-tokens">
                      {data.tags.map((tag) => (
                        <span key={tag} className="uxh-token">#{tag}</span>
                      ))}
                    </div>
                  </>
                )}

                <div className="uxh-actions">
                  <button type="button" className="uxh-btn" onClick={() => toggleFavorite(key)}>
                    {isFav ? '★ Đã lưu' : '☆ Lưu'}
                  </button>
                  <div className="uxh-actions-right">
                    {kind === 'resource' && (
                      <button
                        type="button"
                        className="uxh-btn"
                        onClick={() => bridges.chat?.openExternal(data.url)}
                      >
                        Mở web
                      </button>
                    )}
                    <button
                      type="button"
                      className="uxh-btn uxh-btn-primary"
                      onClick={() => sendEntryPrompt(entry)}
                    >
                      {canSendDirect ? 'Gửi cho Agent' : 'Copy Prompt'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

const mount = document.getElementById('app') || document.body;
createRoot(mount).render(<UxUiHaoApp />);
