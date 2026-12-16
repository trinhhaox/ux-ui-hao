import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  App as McpApp,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';
import {
  Clock,
  Compass,
  Copy,
  ExternalLink,
  Layers,
  LayoutGrid,
  Palette,
  PanelLeft,
  Search,
  Send,
  Star,
  X,
} from 'lucide-react';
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

const VALID_TABS = new Set(['all', 'styles', 'components', 'resources', 'favorites']);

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
    ...styles.map((s) => ({ kind: 'style', key: `style:${s.id}`, category: 'Style Atlas', data: s })),
    ...items.map((c) => ({ kind: 'component', key: `component:${c.id}`, category: c.category, data: c })),
    ...resources.map((r) => ({ kind: 'resource', key: `resource:${r.id}`, category: r.category, data: r })),
  ];
}

function EntryPreview({ entry }) {
  const { kind, data } = entry;

  if (kind === 'style') {
    const [bg, surface, accent, text, pop] = [
      data.palette[0] || '#18181b',
      data.palette[1] || '#27272a',
      data.palette[2] || '#38bdf8',
      data.palette[3] || '#a1a1aa',
      data.palette[4] || data.palette[2] || '#818cf8',
    ];
    return (
      <div className="uxh-mini-style" style={{ background: bg, color: accent }}>
        <div className="uxh-mini-bar">
          <div className="uxh-mini-dots">
            <span className="uxh-mini-dot" style={{ background: accent }} />
            <span className="uxh-mini-dot" style={{ background: text }} />
            <span className="uxh-mini-dot" style={{ background: pop }} />
          </div>
          <span className="uxh-mini-cta" style={{ background: pop, color: bg }}>
            UI
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ height: 8, width: '62%', borderRadius: 4, background: accent, opacity: 0.85 }} />
          <div style={{ height: 6, width: '85%', borderRadius: 3, background: surface, opacity: 0.9 }} />
        </div>
        <div className="uxh-mini-swatches">
          {data.palette.map((hex) => (
            <span key={hex} className="uxh-mini-swatch" style={{ background: hex }} title={hex} />
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'component') {
    return (
      <div className="uxh-wireframe">
        <div className="uxh-wf-bento">
          <div className="uxh-wf-box is-hero" />
          <div className="uxh-wf-box" />
          <div className="uxh-wf-box" />
          <div className="uxh-wf-box" />
          <div className="uxh-wf-box" />
        </div>
        <div className="uxh-token-row">
          {data.tokens.slice(0, 2).map((t) => (
            <code key={t} className="uxh-token">{t}</code>
          ))}
        </div>
      </div>
    );
  }

  let host = '';
  try {
    host = new URL(data.url).hostname.replace(/^www\./, '');
  } catch {
    host = data.url;
  }

  return (
    <div className="uxh-wireframe">
      <div className="uxh-mini-bar">
        <span className="uxh-token">{data.category}</span>
        <span className="uxh-count">{host}</span>
      </div>
      <div style={{ fontSize: 12, color: 'var(--uxh-muted)', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
        {data.description}
      </div>
      <div className="uxh-token-row">
        {data.tags.map((tag) => (
          <span key={tag} className="uxh-token">#{tag}</span>
        ))}
      </div>
    </div>
  );
}

function UxUiHaoApp() {
  const searchRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const [sideFilter, setSideFilter] = useState('all');
  const [recentOnly, setRecentOnly] = useState(false);
  const [density, setDensity] = useState('m');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [recent, setRecent] = useState([]);
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('');
  const [bridges, setBridges] = useState({ api: null, chat: null });

  const allEntries = useMemo(buildAllEntries, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSelected(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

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
        setSideFilter('all');
        setRecentOnly(false);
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
        setRecent(Array.isArray(saved.data?.recent) ? saved.data.recent : []);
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

  const persistState = async (nextFavs, nextRecent, msg) => {
    if (!bridges.api) return;
    try {
      const saved = await bridges.api.save({
        revision,
        data: { favorites: nextFavs, recent: nextRecent },
      });
      setRevision(saved.revision);
      if (msg) setStatus(msg);
    } catch (err) {
      setStatus(err?.message || 'Lỗi khi lưu trạng thái');
    }
  };

  const toggleFavorite = async (key, e) => {
    e?.stopPropagation();
    const nextFavorites = favorites.includes(key)
      ? favorites.filter((x) => x !== key)
      : [...favorites, key];
    setFavorites(nextFavorites);
    await persistState(nextFavorites, recent, 'Đã cập nhật mục đã lưu');
  };

  const openEntry = (entry) => {
    setSelected(entry);
    const nextRecent = [entry.key, ...recent.filter((k) => k !== entry.key)].slice(0, 12);
    setRecent(nextRecent);
    void persistState(favorites, nextRecent);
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
    setStatus(
      res.ok
        ? res.mode === 'clipboard'
          ? 'Đã copy prompt vào clipboard'
          : 'Đã gửi prompt cho Agent'
        : 'Không thể gửi prompt',
    );
  };

  const componentCats = useMemo(() => {
    const counts = new Map();
    for (const c of items) counts.set(c.category, (counts.get(c.category) || 0) + 1);
    return Array.from(counts.entries());
  }, []);

  const resourceCats = useMemo(() => {
    const counts = new Map();
    for (const r of resources) counts.set(r.category, (counts.get(r.category) || 0) + 1);
    return Array.from(counts.entries());
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter((entry) => {
      const { kind, key, category, data } = entry;
      if (tab === 'styles' && kind !== 'style') return false;
      if (tab === 'components' && kind !== 'component') return false;
      if (tab === 'resources' && kind !== 'resource') return false;
      if (tab === 'favorites' && !favorites.includes(key) && !favorites.includes(data.id)) return false;

      if (recentOnly && !recent.includes(key)) return false;

      if (sideFilter !== 'all') {
        if (sideFilter === 'kind:style' && kind !== 'style') return false;
        if (sideFilter.startsWith('comp:') && !(kind === 'component' && category === sideFilter.slice(5))) return false;
        if (sideFilter.startsWith('res:') && !(kind === 'resource' && category === sideFilter.slice(4))) return false;
      }

      if (!q) return true;
      const hay =
        kind === 'style'
          ? `${data.name} ${data.tagline} ${data.typography} ${data.signals.join(' ')}`
          : kind === 'component'
            ? `${data.title} ${data.category} ${data.summary} ${data.tokens.join(' ')}`
            : `${data.name} ${data.category} ${data.description} ${data.tags.join(' ')}`;
      return hay.toLowerCase().includes(q);
    });
  }, [allEntries, tab, sideFilter, recentOnly, query, favorites, recent]);

  if (error) return <div className="uxh-root" style={{ padding: 20 }} role="alert">{error}</div>;
  if (!ready) return <div className="uxh-root" style={{ padding: 20 }}>Đang tải UX UI Hao…</div>;

  const canSendDirect = bridges.chat?.canSend();
  const headingLabel =
    tab === 'all'
      ? 'Tất cả thư viện'
      : tab === 'styles'
        ? 'Phong cách thiết kế'
        : tab === 'components'
          ? 'Mẫu UI & Component'
          : tab === 'resources'
            ? 'Tài nguyên thiết kế'
            : 'Mục đã lưu';

  return (
    <div className="uxh-root">
      {/* Topbar kiểu Qiaomu */}
      <header className="uxh-topbar">
        <nav className="uxh-seg-nav" aria-label="Điều hướng chính">
          <button
            type="button"
            className={`uxh-seg-btn ${tab === 'all' ? 'is-active' : ''}`}
            onClick={() => { setTab('all'); setSideFilter('all'); }}
          >
            <LayoutGrid size={14} /> Tất cả
          </button>
          <button
            type="button"
            className={`uxh-seg-btn ${tab === 'styles' ? 'is-active' : ''}`}
            onClick={() => { setTab('styles'); setSideFilter('all'); }}
          >
            <Palette size={14} /> Phong cách
          </button>
          <button
            type="button"
            className={`uxh-seg-btn ${tab === 'components' ? 'is-active' : ''}`}
            onClick={() => { setTab('components'); setSideFilter('all'); }}
          >
            <Layers size={14} /> Mẫu UI
          </button>
          <button
            type="button"
            className={`uxh-seg-btn ${tab === 'resources' ? 'is-active' : ''}`}
            onClick={() => { setTab('resources'); setSideFilter('all'); }}
          >
            <Compass size={14} /> Tài nguyên
          </button>
        </nav>

        <div className="uxh-top-actions">
          <div className="uxh-search-pill">
            <Search size={14} style={{ color: 'var(--uxh-muted)', flexShrink: 0 }} />
            <input
              ref={searchRef}
              className="uxh-search-input"
              type="search"
              placeholder={`Tìm ${allEntries.length} mục...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <span className="uxh-kbd">/</span>
          </div>
        </div>
      </header>

      {/* Subheader */}
      <div className="uxh-subheader">
        <div className="uxh-sub-left">
          <button
            type="button"
            className="uxh-icon-btn"
            title="Ẩn/hiện thanh danh mục"
            onClick={() => setSidebarOpen((v) => !v)}
          >
            <PanelLeft size={15} />
          </button>
          <h1 className="uxh-heading">{headingLabel}</h1>
          <span className="uxh-count">{filtered.length} mục</span>
        </div>

        <div className="uxh-sub-right">
          <button
            type="button"
            className={`uxh-pill-btn ${recentOnly ? 'is-active' : ''}`}
            onClick={() => setRecentOnly((v) => !v)}
          >
            <Clock size={13} /> Gần đây
          </button>
          <button
            type="button"
            className={`uxh-pill-btn ${tab === 'favorites' ? 'is-active' : ''}`}
            onClick={() => setTab((t) => (t === 'favorites' ? 'all' : 'favorites'))}
          >
            <Star size={13} /> Đã lưu ({favorites.length})
          </button>
          <div className="uxh-density" role="group" aria-label="Mật độ lưới">
            {['s', 'm', 'l'].map((size) => (
              <button
                key={size}
                type="button"
                className={`uxh-density-btn ${density === size ? 'is-active' : ''}`}
                onClick={() => setDensity(size)}
              >
                {size.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2-Column Body */}
      <div className="uxh-body">
        {sidebarOpen && (
          <aside className="uxh-sidebar">
            <div className="uxh-side-group">
              <button
                type="button"
                className={`uxh-side-item ${sideFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setSideFilter('all')}
              >
                <span>All</span>
                <span className="uxh-side-num">{allEntries.length}</span>
              </button>
            </div>

            <div className="uxh-side-group">
              <div className="uxh-side-label">Phong cách</div>
              <button
                type="button"
                className={`uxh-side-item ${sideFilter === 'kind:style' ? 'is-active' : ''}`}
                onClick={() => { setTab('all'); setSideFilter('kind:style'); }}
              >
                <span>Style Atlas</span>
                <span className="uxh-side-num">{styles.length}</span>
              </button>
            </div>

            <div className="uxh-side-group">
              <div className="uxh-side-label">Mẫu UI</div>
              {componentCats.map(([cat, count]) => (
                <button
                  key={cat}
                  type="button"
                  className={`uxh-side-item ${sideFilter === `comp:${cat}` ? 'is-active' : ''}`}
                  onClick={() => { setTab('all'); setSideFilter(`comp:${cat}`); }}
                >
                  <span>{cat}</span>
                  <span className="uxh-side-num">{count}</span>
                </button>
              ))}
            </div>

            <div className="uxh-side-group">
              <div className="uxh-side-label">Tài nguyên</div>
              {resourceCats.map(([cat, count]) => (
                <button
                  key={cat}
                  type="button"
                  className={`uxh-side-item ${sideFilter === `res:${cat}` ? 'is-active' : ''}`}
                  onClick={() => { setTab('all'); setSideFilter(`res:${cat}`); }}
                >
                  <span>{cat}</span>
                  <span className="uxh-side-num">{count}</span>
                </button>
              ))}
            </div>
          </aside>
        )}

        <main className="uxh-main">
          <div className="uxh-banner">
            <span>
              {status || `Đang hiển thị ${filtered.length} trên tổng ${allEntries.length} mục — bấm vào thẻ để xem chi tiết & gửi prompt.`}
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="uxh-empty">Không tìm thấy mục nào khớp với bộ lọc hiện tại.</div>
          ) : (
            <div className={`uxh-grid is-${density}`}>
              {filtered.map((entry) => {
                const { kind, key, category, data } = entry;
                const isFav = favorites.includes(key) || favorites.includes(data.id);
                const title = kind === 'component' ? data.title : data.name;
                return (
                  <article key={key} className="uxh-card" onClick={() => openEntry(entry)}>
                    <div className="uxh-preview">
                      <EntryPreview entry={entry} />
                    </div>
                    <div className="uxh-card-foot">
                      <div>
                        <div className="uxh-card-title">{title}</div>
                        <div className="uxh-card-sub">{category}</div>
                      </div>
                      <button
                        type="button"
                        className={`uxh-fav-btn ${isFav ? 'is-fav' : ''}`}
                        title={isFav ? 'Bỏ lưu' : 'Lưu lại'}
                        onClick={(e) => toggleFavorite(key, e)}
                      >
                        <Star size={15} fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Lightbox Detail Modal */}
      {selected && (
        <div className="uxh-modal-backdrop" onClick={() => setSelected(null)}>
          <div className="uxh-modal" onClick={(e) => e.stopPropagation()}>
            <div className="uxh-modal-head">
              <div>
                <h2 className="uxh-modal-title">
                  {selected.kind === 'component' ? selected.data.title : selected.data.name}
                </h2>
                <div className="uxh-card-sub">{selected.category}</div>
              </div>
              <button type="button" className="uxh-icon-btn" onClick={() => setSelected(null)}>
                <X size={15} />
              </button>
            </div>

            {selected.kind === 'style' && (
              <>
                <p style={{ margin: 0 }}>{selected.data.tagline}</p>
                <div>
                  <div className="uxh-section-label">Bảng màu (bấm để copy)</div>
                  <div className="uxh-token-row">
                    {selected.data.palette.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        className="uxh-btn"
                        style={{ padding: '4px 8px' }}
                        onClick={() => {
                          navigator.clipboard?.writeText(hex);
                          setStatus(`Đã copy màu ${hex}`);
                        }}
                      >
                        <span className="uxh-mini-swatch" style={{ background: hex }} />
                        <code>{hex}</code>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="uxh-section-label">Typography & Dấu hiệu nhận biết</div>
                  <div className="uxh-token-row">
                    <span className="uxh-token">Font: {selected.data.typography}</span>
                    {selected.data.signals.map((sig) => (
                      <span key={sig} className="uxh-token">+ {sig}</span>
                    ))}
                    {selected.data.avoid.map((av) => (
                      <span key={av} className="uxh-token">Tránh: {av}</span>
                    ))}
                  </div>
                </div>
              </>
            )}

            {selected.kind === 'component' && (
              <>
                <p style={{ margin: 0 }}>{selected.data.summary}</p>
                <div>
                  <div className="uxh-section-label">Design Tokens</div>
                  <div className="uxh-token-row">
                    {selected.data.tokens.map((t) => (
                      <code key={t} className="uxh-token">{t}</code>
                    ))}
                  </div>
                </div>
              </>
            )}

            {selected.kind === 'resource' && (
              <>
                <p style={{ margin: 0 }}>{selected.data.description}</p>
                <div className="uxh-token-row">
                  {selected.data.tags.map((tag) => (
                    <span key={tag} className="uxh-token">#{tag}</span>
                  ))}
                </div>
              </>
            )}

            <div>
              <div className="uxh-section-label">Vibe Coding Prompt</div>
              <div className="uxh-prompt-box">{selected.data.prompt}</div>
            </div>

            <div className="uxh-modal-foot">
              <button
                type="button"
                className="uxh-btn"
                onClick={(e) => toggleFavorite(selected.key, e)}
              >
                <Star size={14} fill={favorites.includes(selected.key) ? 'currentColor' : 'none'} />
                {favorites.includes(selected.key) ? 'Đã lưu' : 'Lưu mục này'}
              </button>

              <div className="uxh-actions-right">
                {selected.kind === 'resource' && (
                  <button
                    type="button"
                    className="uxh-btn"
                    onClick={() => bridges.chat?.openExternal(selected.data.url)}
                  >
                    <ExternalLink size={14} /> Mở trang web
                  </button>
                )}
                <button
                  type="button"
                  className="uxh-btn uxh-btn-primary"
                  onClick={() => sendEntryPrompt(selected)}
                >
                  {canSendDirect ? <Send size={14} /> : <Copy size={14} />}
                  {canSendDirect ? 'Gửi cho Agent' : 'Copy Prompt'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const mount = document.getElementById('app') || document.body;
createRoot(mount).render(<UxUiHaoApp />);
