// Learn pane: UI 词典 / 风格图鉴 as specimen galleries (every card shows the live
// component), a rotating daily pick, and the quiz host. Mode switching and the
// shared search box live in gallery-view.ts.

import localResources from "../../data/local-resources.json";
import brandDesigns from "../../data/brand-designs.json";
import openUiData from "../../data/open-ui-interactions.json";
import { Modal, Notice, setIcon } from "../harness-ui";
import { lang, t } from "./i18n";
import { pickEntryTagline, pickEntryTitle, pickStyleTagline, pickStyleTitle } from "./learn-locale";
import { dailyPick, LearnData, LearnEntry, LearnStyle, searchLearn } from "./learnui-data";
import { LearnEntryModal } from "./learn-entry-modal";
import { LearnStyleModal } from "./learn-style-modal";
import { LearnQuiz } from "./learn-quiz";
import { copyText, mountSpecimen, specimenSlot } from "./learn-shared";
import { segmented } from "./ui";
import type QiaomuProductGalleryPlugin from "./main";

export type LearnMode = "dictionary" | "styles" | "brands" | "interactions" | "resources" | "quiz";

interface OpenUiInteractionItem {
  code: string;
  k: "shots" | "motion" | "appsites";
  app: string;
  t: string;
  cat: string;
  tags: string[];
  d: string;
  p: string;
  v: string;
  s: number;
}

const OPEN_UI_RAW_BASE = (openUiData as { meta?: { rawBase?: string } })?.meta?.rawBase || "https://raw.githubusercontent.com/21ar/open-ui/main";
const OPEN_UI_ITEMS = ((openUiData as { items?: OpenUiInteractionItem[] })?.items || []) as OpenUiInteractionItem[];
const OPEN_UI_TOP_TAGS = ((openUiData as { meta?: { topTags?: { name: string; count: number }[] } })?.meta?.topTags || []);

function openUiMediaUrl(relPath: string): string {
  if (!relPath) return "";
  return `${OPEN_UI_RAW_BASE}/library/${relPath.split("/").map(encodeURIComponent).join("/")}`;
}

interface BrandDesignItem {
  slug: string;
  name: string;
  category: string;
  categoryVi: string;
  mode: "light" | "dark";
  accent: string;
  canvas: string;
  surface: string;
  ink: string;
  tagline: string;
  previewUrl: string;
}

interface LocalResourceItem {
  id: string;
  name: string;
  category: string;
  source: string;
  skill: string;
  summaryVi: string;
  summaryEn: string;
  tags: string[];
  promptVi: string;
  promptEn: string;
}

export class LearnPane {
  private plugin: QiaomuProductGalleryPlugin;
  private root: HTMLElement;
  private mode: LearnMode = "dictionary";
  private queries: Record<"dictionary" | "styles" | "brands" | "interactions" | "resources", string> = {
    dictionary: "",
    styles: "",
    brands: "",
    interactions: "",
    resources: "",
  };
  private platform = "all";
  private resCategory = "all";
  private brandCategory = "all";
  private brandMode: "all" | "light" | "dark" = "all";
  private brandLimit = 60;
  private interactionSection: "all" | "shots" | "motion" | "appsites" = "all";
  private interactionTag = "all";
  private interactionLimit = 48;
  private onCount: (n: number, mode: LearnMode) => void;

  private barEl!: HTMLElement;
  private titleEl!: HTMLElement;
  private subEl!: HTMLElement;
  private filterEl!: HTMLElement;
  private contentEl!: HTMLElement;
  private quizHost!: HTMLElement;
  private quiz: LearnQuiz | null = null;
  private specObserver: IntersectionObserver | null = null;

  constructor(root: HTMLElement, plugin: QiaomuProductGalleryPlugin, onCount: (n: number, mode: LearnMode) => void) {
    this.root = root;
    this.plugin = plugin;
    this.onCount = onCount;
    this.build();
    if (!plugin.learnui) {
      plugin.onLearnuiReady.push(() => {
        if (this.mode === "quiz") this.quiz?.render();
        else this.renderContent();
        this.buildFilters();
      });
    }
  }

  private build(): void {
    this.root.empty();
    this.root.addClass("qpg-learn");

    this.barEl = this.root.createDiv("qpg-toolbar qpg-learn-bar");
    const heading = this.barEl.createDiv("qpg-heading");
    this.titleEl = heading.createDiv("qpg-heading-title");
    this.subEl = heading.createDiv("qpg-heading-sub");
    this.barEl.createDiv("qpg-top-spacer");
    this.filterEl = this.barEl.createDiv("qpg-learn-filters");

    this.contentEl = this.root.createDiv("qpg-learn-content qpg-learn-list");
    this.quizHost = this.root.createDiv("qpg-quiz-host is-hidden");
  }

  // ---- public API used by GalleryView ----------------------------------------

  setMode(mode: LearnMode): void {
    const prev = this.mode;
    this.mode = mode;
    const isQuiz = mode === "quiz";
    this.barEl.toggleClass("is-hidden", isQuiz);
    this.contentEl.toggleClass("is-hidden", isQuiz);
    this.quizHost.toggleClass("is-hidden", !isQuiz);
    if (isQuiz) {
      if (!this.quiz) this.quiz = new LearnQuiz(this.quizHost, this.plugin);
      this.quiz.setActive(true);
      return;
    }
    this.quiz?.setActive(false);
    if (prev !== mode) this.contentEl.scrollTop = 0;
    this.buildFilters();
    this.renderContent();
  }

  leaveQuiz(): void {
    this.quiz?.setActive(false);
  }

  setQuery(q: string): void {
    if (this.mode === "quiz") return;
    this.queries[this.mode] = q;
    if (this.mode === "brands") this.brandLimit = 60;
    if (this.mode === "interactions") this.interactionLimit = 48;
    this.renderContent();
  }

  getQuery(mode: ViewModeLike): string {
    return mode === "dictionary" || mode === "styles" || mode === "brands" || mode === "interactions" || mode === "resources" ? this.queries[mode] : "";
  }

  refreshCount(): void {
    this.renderContent();
  }

  destroy(): void {
    this.specObserver?.disconnect();
    this.specObserver = null;
    this.quiz?.destroy();
    this.quiz = null;
  }

  // ---- rendering -------------------------------------------------------------

  private buildFilters(): void {
    this.filterEl.empty();
    if (this.mode === "brands") {
      const isVi = lang() === "vi";
      segmented<"all" | "light" | "dark">(
        this.filterEl,
        [
          { id: "all", label: t("brands.mode.all") },
          { id: "light", label: t("brands.mode.light") },
          { id: "dark", label: t("brands.mode.dark") },
        ],
        this.brandMode,
        (id) => {
          this.brandMode = id;
          this.brandLimit = 60;
          this.renderContent();
        },
        "qpg-seg-sm",
      );
      const cats = Array.from(new Set((brandDesigns as BrandDesignItem[]).map((b) => b.category)));
      const catViMap = new Map((brandDesigns as BrandDesignItem[]).map((b) => [b.category, b.categoryVi]));
      const select = this.filterEl.createEl("select", {
        cls: "qpg-brand-filter-select",
        attr: { "aria-label": isVi ? "Lọc theo ngành" : "Filter by category" },
      });
      select.createEl("option", { text: isVi ? "Tất cả ngành (300)" : "All categories (300)", attr: { value: "all" } });
      for (const c of cats) {
        select.createEl("option", { text: isVi ? (catViMap.get(c) ?? c) : c, attr: { value: c } });
      }
      select.value = this.brandCategory;
      select.addEventListener("change", () => {
        this.brandCategory = select.value;
        this.brandLimit = 60;
        this.renderContent();
      });
      return;
    }
    if (this.mode === "interactions") {
      const isVi = lang() === "vi";
      segmented<"all" | "shots" | "motion" | "appsites">(
        this.filterEl,
        [
          { id: "all", label: t("interactions.section.all") },
          { id: "shots", label: t("interactions.section.shots") },
          { id: "motion", label: t("interactions.section.motion") },
          { id: "appsites", label: t("interactions.section.appsites") },
        ],
        this.interactionSection,
        (id) => {
          this.interactionSection = id;
          this.interactionLimit = 48;
          this.renderContent();
        },
        "qpg-seg-sm",
      );
      const select = this.filterEl.createEl("select", {
        cls: "qpg-brand-filter-select",
        attr: { "aria-label": isVi ? "Lọc theo thẻ tương tác" : "Filter by interaction tag" },
      });
      select.createEl("option", {
        text: isVi ? "Tất cả cử chỉ / hiệu ứng" : "All gestures & effects",
        attr: { value: "all" },
      });
      for (const tg of OPEN_UI_TOP_TAGS) {
        select.createEl("option", { text: `${tg.name} (${tg.count})`, attr: { value: tg.name } });
      }
      select.value = this.interactionTag;
      select.addEventListener("change", () => {
        this.interactionTag = select.value;
        this.interactionLimit = 48;
        this.renderContent();
      });
      return;
    }
    if (this.mode === "resources") {
      const cats = ["all", ...Array.from(new Set((localResources as LocalResourceItem[]).map((r) => r.category)))];
      segmented<string>(
        this.filterEl,
        cats.map((c) => ({ id: c, label: c === "all" ? t("learn.platform.all") : c })),
        this.resCategory,
        (id) => {
          this.resCategory = id;
          this.renderContent();
        },
        "qpg-seg-sm",
      );
      return;
    }
    const data = this.plugin.learnui;
    if (this.mode !== "dictionary" || !data) return;
    const platforms = ["all", ...Array.from(new Set(data.entries.map((e) => e.platform)))];
    if (platforms.length < 3) return;
    segmented<string>(
      this.filterEl,
      platforms.map((p) => ({ id: p, label: p === "all" ? t("learn.platform.all") : p === "macos" ? "macOS" : p === "web" ? "Web" : p })),
      this.platform,
      (id) => {
        this.platform = id;
        this.renderContent();
      },
      "qpg-seg-sm",
    );
  }

  private ensureObserver(): IntersectionObserver {
    if (!this.specObserver) {
      this.specObserver = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            this.specObserver?.unobserve(e.target);
            void mountSpecimen(e.target as HTMLElement, this.plugin);
          }
        },
        { root: this.contentEl, rootMargin: "240px" },
      );
    }
    return this.specObserver;
  }

  private renderContent(): void {
    if (this.mode === "quiz") return;
    const data = this.plugin.learnui;
    this.specObserver?.disconnect();
    this.specObserver = null;
    this.contentEl.empty();
    if (this.mode === "brands") {
      this.titleEl.setText(t("tab.brands"));
      this.renderBrands();
      return;
    }
    if (this.mode === "interactions") {
      this.titleEl.setText(t("tab.interactions"));
      this.renderInteractions();
      return;
    }
    if (this.mode === "resources") {
      this.titleEl.setText(t("tab.resources"));
      this.renderResources();
      return;
    }
    this.titleEl.setText(this.mode === "styles" ? t("tab.styles") : t("tab.dictionary"));
    if (!data) {
      this.subEl.setText("");
      this.contentEl.createDiv("qpg-empty").createDiv(this.plugin.learnuiError ? "qpg-empty-title" : "qpg-spinner");
      if (!this.plugin.learnuiError) this.contentEl.querySelector(".qpg-empty")!.createDiv("qpg-empty-hint").setText(t("learn.loading"));
      else this.contentEl.querySelector(".qpg-empty-title")!.setText(t("view.error"));
      return;
    }
    if (this.mode === "styles") this.renderStyles(data);
    else this.renderEntries(data);
  }

  private buildBrandPrompt(b: BrandDesignItem, markdown?: string): string {
    const isVi = lang() === "vi";
    const header = isVi
      ? `Áp dụng hệ thiết kế "${b.name}" (${b.mode.toUpperCase()}, accent ${b.accent}, nhóm ${b.categoryVi}) từ bộ 300 Brand DESIGN.md của UX UI Hao cho giao diện hiện tại. Giữ 100% nội dung, thương hiệu và cấu trúc tính năng gốc của sản phẩm.`
      : `Apply the "${b.name}" design system (${b.mode.toUpperCase()}, accent ${b.accent}, ${b.category}) from UX UI Hao's 300 Brand DESIGN.md collection. Keep all copy, brand name, and product features 100% original.`;
    return markdown ? `${header}\n\n\`\`\`markdown\n${markdown}\n\`\`\`` : header;
  }

  private async fetchBrandSpec(slug: string): Promise<string | null> {
    const api = (this.plugin as unknown as {
      api?: { brandDesignRead?: (req: { slug: string }) => Promise<{ slug: string; markdown: string; bytes: number }> };
    }).api;
    if (!api?.brandDesignRead) return null;
    const res = await api.brandDesignRead({ slug });
    return res?.markdown ?? null;
  }

  private openBrandSpecModal(b: BrandDesignItem): void {
    const isVi = lang() === "vi";
    const dialog = new Modal(this.plugin.app);
    dialog.modalEl.addClass("qpg-learn-modal");
    dialog.contentEl.addClass("qpg-learn-content");

    const top = dialog.contentEl.createDiv("qpg-brand-modal-head");
    const titleWrap = top.createDiv();
    titleWrap.createEl("h2", { text: `${b.name} · DESIGN.md` });
    titleWrap.createDiv("qpg-brand-modal-meta").setText(
      `${isVi ? b.categoryVi : b.category} · ${b.mode.toUpperCase()} · Accent ${b.accent} · Canvas ${b.canvas}`,
    );

    const swatches = top.createDiv("qpg-brand-swatches");
    for (const color of [b.canvas, b.surface, b.ink, b.accent]) {
      const dot = swatches.createSpan("qpg-brand-swatch");
      dot.style.background = color;
      dot.setAttr("title", color);
    }

    const actions = dialog.contentEl.createDiv("qpg-brand-modal-actions");
    const pre = dialog.contentEl.createEl("pre", { cls: "qpg-brand-spec-pre" });
    pre.setText(t("brands.loadingSpec"));

    let loadedMd: string | null = null;
    const host = this.plugin as unknown as { canSendToAgent?: () => boolean; sendToAgent?: (p: string) => Promise<boolean> };

    if (host.canSendToAgent?.()) {
      const sendBtn = actions.createEl("button", { cls: "qpg-btn-primary", text: t("brands.sendSpec") });
      sendBtn.addEventListener("click", async () => {
        const prompt = this.buildBrandPrompt(b, loadedMd ?? undefined);
        await host.sendToAgent?.(prompt);
      });
    }

    const copyBtn = actions.createEl("button", { cls: "qpg-btn", text: t("brands.copySpec") });
    copyBtn.addEventListener("click", async () => {
      const text = loadedMd ?? this.buildBrandPrompt(b);
      if (await copyText(text)) {
        copyBtn.setText(t("modal.copied"));
        setTimeout(() => {
          if (copyBtn.isConnected) copyBtn.setText(t("brands.copySpec"));
        }, 1800);
      }
    });

    dialog.open();

    void this.fetchBrandSpec(b.slug)
      .then((md) => {
        loadedMd = md;
        if (pre.isConnected) {
          pre.setText(md || t("brands.specError"));
        }
      })
      .catch((err) => {
        if (pre.isConnected) {
          pre.setText(`${t("brands.specError")} (${err?.message || err})`);
        }
      });
  }

  private renderBrands(): void {
    const q = this.queries.brands.trim().toLowerCase();
    const isVi = lang() === "vi";
    const list = (brandDesigns as BrandDesignItem[]).filter((b) => {
      if (this.brandMode !== "all" && b.mode !== this.brandMode) return false;
      if (this.brandCategory !== "all" && b.category !== this.brandCategory) return false;
      if (!q) return true;
      return `${b.slug} ${b.name} ${b.category} ${b.categoryVi} ${b.mode} ${b.accent} ${b.tagline}`.toLowerCase().includes(q);
    });
    this.subEl.setText(t("learn.count.brands", { n: list.length }));
    this.onCount(list.length, "brands");

    const grid = this.contentEl.createDiv("qpg-lgrid");
    if (list.length === 0) return this.empty();

    const host = this.plugin as unknown as { canSendToAgent?: () => boolean; sendToAgent?: (p: string) => Promise<boolean> };
    const sendable = !!host.canSendToAgent?.();
    const visible = list.slice(0, this.brandLimit);

    for (const b of visible) {
      const card = grid.createDiv("qpg-lcard qpg-res-card qpg-brand-card");
      const strip = card.createDiv("qpg-brand-strip");
      strip.style.background = b.canvas;
      strip.style.borderBottom = `2px solid ${b.accent}`;
      const stripTitle = strip.createSpan("qpg-brand-strip-name");
      stripTitle.style.color = b.ink;
      stripTitle.setText(b.name);
      const swatches = strip.createDiv("qpg-brand-swatches");
      for (const color of [b.surface, b.ink, b.accent]) {
        const dot = swatches.createSpan("qpg-brand-swatch");
        dot.style.background = color;
        dot.setAttr("title", color);
      }

      const body = card.createDiv("qpg-lcard-body");
      const head = body.createDiv("qpg-res-head");
      head.createSpan("qpg-res-badge").setText(`${b.mode.toUpperCase()} · ${isVi ? b.categoryVi : b.category}`);
      head.createSpan("qpg-res-tag").setText(b.accent);

      if (b.tagline) {
        body.createDiv("qpg-lcard-tagline").setText(b.tagline);
      }

      const actions = body.createDiv("qpg-res-actions");
      const viewBtn = actions.createEl("button", { cls: "qpg-prompt-copy" });
      viewBtn.setText(t("brands.viewSpec"));
      viewBtn.addEventListener("click", () => this.openBrandSpecModal(b));

      if (sendable) {
        const sendBtn = actions.createEl("button", { cls: "qpg-prompt-send" });
        sendBtn.setText(t("brands.sendSpec"));
        sendBtn.addEventListener("click", async () => {
          try {
            const md = await this.fetchBrandSpec(b.slug);
            await host.sendToAgent?.(this.buildBrandPrompt(b, md ?? undefined));
          } catch (err: unknown) {
            new Notice((err as Error)?.message || t("brands.specError"));
          }
        });
      }
    }

    if (list.length > this.brandLimit) {
      const moreWrap = this.contentEl.createDiv("qpg-brand-more");
      const moreBtn = moreWrap.createEl("button", { cls: "qpg-btn" });
      moreBtn.setText(t("brands.showMore", { n: list.length - this.brandLimit }));
      moreBtn.addEventListener("click", () => {
        this.brandLimit += 60;
        this.renderContent();
      });
    }
  }

  private buildInteractionPrompt(item: OpenUiInteractionItem, markdown?: string): string {
    const isVi = lang() === "vi";
    const header = isVi
      ? `Thiết kế và xây dựng mẫu tương tác lấy cảm hứng từ "${item.app} — ${item.t}" (Open UI #${item.code}, nhóm ${item.cat || item.k}, tags: ${item.tags.join(", ")}). Xác định rõ trigger, điểm neo layout cố định, trạng thái trung gian, điều kiện hủy/xác nhận (cancel/commit), điều hướng bàn phím và hỗ trợ prefers-reduced-motion. Áp dụng vào component & design tokens hiện có của dự án, dùng asset nguyên bản.`
      : `Design and implement an interaction inspired by "${item.app} — ${item.t}" (Open UI #${item.code}, ${item.cat || item.k}, tags: ${item.tags.join(", ")}). Establish the trigger, persistent layout anchor, intermediate states, cancel/commit behavior, keyboard alternative, and prefers-reduced-motion fallback. Adapt to existing project components and design tokens with original assets.`;
    return markdown ? `${header}\n\n\`\`\`markdown\n${markdown}\n\`\`\`` : header;
  }

  private async fetchInteractionSpec(code: string): Promise<string | null> {
    const api = (this.plugin as unknown as {
      api?: { openUiGuideRead?: (req: { code: string }) => Promise<{ code: string; markdown: string; bytes: number }> };
    }).api;
    if (!api?.openUiGuideRead) return null;
    const res = await api.openUiGuideRead({ code });
    return res?.markdown ?? null;
  }

  private openInteractionModal(item: OpenUiInteractionItem): void {
    const dialog = new Modal(this.plugin.app);
    dialog.modalEl.addClass("qpg-learn-modal");
    dialog.contentEl.addClass("qpg-learn-content");

    const top = dialog.contentEl.createDiv("qpg-brand-modal-head");
    const titleWrap = top.createDiv();
    titleWrap.createEl("h2", { text: `${item.app} · ${item.t}` });
    titleWrap.createDiv("qpg-brand-modal-meta").setText(
      `Open UI #${item.code} · ${item.k.toUpperCase()}${item.cat ? ` · ${item.cat}` : ""}${item.s ? ` · ${item.s}s` : ""}`,
    );

    if (item.v) {
      const videoWrap = dialog.contentEl.createDiv("qpg-int-video-wrap");
      const video = videoWrap.createEl("video", {
        cls: "qpg-int-video",
        attr: {
          src: openUiMediaUrl(item.v),
          poster: openUiMediaUrl(item.p),
          controls: "true",
          autoplay: "true",
          loop: "true",
          muted: "true",
          playsinline: "true",
          preload: "metadata",
        },
      });
      video.muted = true;
    }

    const actions = dialog.contentEl.createDiv("qpg-brand-modal-actions");
    const pre = dialog.contentEl.createEl("pre", { cls: "qpg-brand-spec-pre" });
    pre.setText(t("interactions.loadingSpec"));

    let loadedMd: string | null = null;
    const host = this.plugin as unknown as { canSendToAgent?: () => boolean; sendToAgent?: (p: string) => Promise<boolean> };

    if (host.canSendToAgent?.()) {
      const sendBtn = actions.createEl("button", { cls: "qpg-btn-primary", text: t("interactions.sendSpec") });
      sendBtn.addEventListener("click", async () => {
        const prompt = this.buildInteractionPrompt(item, loadedMd ?? undefined);
        await host.sendToAgent?.(prompt);
      });
    }

    const copyBtn = actions.createEl("button", { cls: "qpg-btn", text: t("interactions.copySpec") });
    copyBtn.addEventListener("click", async () => {
      const text = loadedMd ?? this.buildInteractionPrompt(item);
      if (await copyText(text)) {
        copyBtn.setText(t("modal.copied"));
        setTimeout(() => {
          if (copyBtn.isConnected) copyBtn.setText(t("interactions.copySpec"));
        }, 1800);
      }
    });

    dialog.open();

    void this.fetchInteractionSpec(item.code)
      .then((md) => {
        loadedMd = md;
        if (pre.isConnected) {
          pre.setText(md || t("interactions.specError"));
        }
      })
      .catch((err) => {
        if (pre.isConnected) {
          pre.setText(`${t("interactions.specError")} (${err?.message || err})`);
        }
      });
  }

  private renderInteractions(): void {
    const q = this.queries.interactions.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    const list = OPEN_UI_ITEMS.filter((item) => {
      if (this.interactionSection !== "all" && item.k !== this.interactionSection) return false;
      if (this.interactionTag !== "all" && !item.tags.includes(this.interactionTag)) return false;
      if (!terms.length) return true;
      const hay = `${item.code} ${item.app} ${item.t} ${item.cat} ${item.k} ${item.tags.join(" ")} ${item.d}`.toLowerCase();
      return terms.every((term) => hay.includes(term));
    });
    this.subEl.setText(t("learn.count.interactions", { n: list.length }));
    this.onCount(list.length, "interactions");

    const grid = this.contentEl.createDiv("qpg-lgrid");
    if (list.length === 0) return this.empty();

    const host = this.plugin as unknown as { canSendToAgent?: () => boolean; sendToAgent?: (p: string) => Promise<boolean> };
    const sendable = !!host.canSendToAgent?.();
    const visible = list.slice(0, this.interactionLimit);

    for (const item of visible) {
      const card = grid.createDiv("qpg-lcard qpg-res-card qpg-int-card");
      if (item.p) {
        const media = card.createDiv("qpg-int-media");
        const img = media.createEl("img", {
          cls: "qpg-int-poster",
          attr: {
            src: openUiMediaUrl(item.p),
            alt: `${item.app} — ${item.t}`,
            loading: "lazy",
            decoding: "async",
          },
        });
        img.addEventListener("error", () => {
          media.addClass("is-hidden");
        });
        if (item.s) {
          media.createSpan("qpg-int-duration").setText(`${item.s}s`);
        }
        media.addEventListener("click", () => this.openInteractionModal(item));
      }

      const body = card.createDiv("qpg-lcard-body");
      const head = body.createDiv("qpg-res-head");
      head.createSpan("qpg-lcard-zh").setText(item.app);
      head.createSpan("qpg-res-badge").setText(item.cat ? `${item.k} · ${item.cat}` : item.k);

      body.createDiv("qpg-int-title").setText(item.t);
      if (item.d) {
        body.createDiv("qpg-lcard-tagline").setText(item.d);
      }

      if (item.tags.length) {
        const tags = body.createDiv("qpg-res-tags");
        for (const tag of item.tags.slice(0, 5)) {
          tags.createSpan("qpg-res-tag").setText(`#${tag}`);
        }
      }

      const actions = body.createDiv("qpg-res-actions");
      const viewBtn = actions.createEl("button", { cls: "qpg-prompt-copy" });
      viewBtn.setText(t("interactions.viewDetail"));
      viewBtn.addEventListener("click", () => this.openInteractionModal(item));

      if (sendable) {
        const sendBtn = actions.createEl("button", { cls: "qpg-prompt-send" });
        sendBtn.setText(t("interactions.sendSpec"));
        sendBtn.addEventListener("click", async () => {
          try {
            const md = await this.fetchInteractionSpec(item.code);
            await host.sendToAgent?.(this.buildInteractionPrompt(item, md ?? undefined));
          } catch {
            await host.sendToAgent?.(this.buildInteractionPrompt(item));
          }
        });
      }
    }

    if (list.length > this.interactionLimit) {
      const moreWrap = this.contentEl.createDiv("qpg-brand-more");
      const moreBtn = moreWrap.createEl("button", { cls: "qpg-btn" });
      moreBtn.setText(t("interactions.showMore", { n: list.length - this.interactionLimit }));
      moreBtn.addEventListener("click", () => {
        this.interactionLimit += 48;
        this.renderContent();
      });
    }
  }

  private renderResources(): void {
    const q = this.queries.resources.trim().toLowerCase();
    const isVi = lang() === "vi";
    const list = (localResources as LocalResourceItem[]).filter((r) => {
      if (this.resCategory !== "all" && r.category !== this.resCategory) return false;
      if (!q) return true;
      return `${r.name} ${r.category} ${r.skill} ${r.summaryVi} ${r.summaryEn} ${r.tags.join(" ")}`.toLowerCase().includes(q);
    });
    this.subEl.setText(t("learn.count.resources", { n: list.length }));
    this.onCount(list.length, "resources");

    const grid = this.contentEl.createDiv("qpg-lgrid");
    if (list.length === 0) return this.empty();
    const sendable = (this.plugin as unknown as { canSendToAgent?: () => boolean }).canSendToAgent?.();

    for (const r of list) {
      const card = grid.createDiv("qpg-lcard qpg-res-card");
      const body = card.createDiv("qpg-lcard-body");
      const head = body.createDiv("qpg-res-head");
      head.createSpan("qpg-lcard-zh").setText(r.name);
      head.createSpan("qpg-res-badge").setText(`${r.source} · ${r.category}`);
      body.createDiv("qpg-lcard-tagline").setText(isVi ? r.summaryVi : r.summaryEn);
      const tags = body.createDiv("qpg-res-tags");
      for (const tag of r.tags) {
        tags.createSpan("qpg-res-tag").setText(`#${tag}`);
      }
      const actions = body.createDiv("qpg-res-actions");
      const prompt = isVi ? r.promptVi : r.promptEn;
      if (sendable) {
        const sendBtn = actions.createEl("button", { cls: "qpg-prompt-send" });
        sendBtn.setText(isVi ? "Gửi cho Agent" : "Send to Agent");
        sendBtn.addEventListener("click", () => {
          void (this.plugin as unknown as { sendToAgent: (p: string) => Promise<boolean> }).sendToAgent(prompt);
        });
      }
      const copyBtn = actions.createEl("button", { cls: "qpg-prompt-copy" });
      copyBtn.setText(t("modal.copyPrompt"));
      copyBtn.addEventListener("click", async () => {
        if (await copyText(prompt)) {
          const orig = t("modal.copyPrompt");
          copyBtn.setText(t("modal.copied"));
          setTimeout(() => {
            if (copyBtn.isConnected) copyBtn.setText(orig);
          }, 1800);
        }
      });
    }
  }

  private feature(data: LearnData): void {
    const isStyle = this.mode === "styles";
    const item: LearnEntry | LearnStyle = isStyle ? dailyPick(data.styles, 17) : dailyPick(data.entries, 0);
    const open = () => (isStyle ? new LearnStyleModal(this.plugin, item as LearnStyle) : new LearnEntryModal(this.plugin, item as LearnEntry)).open();

    const card = this.contentEl.createDiv("qpg-feature");
    card.setAttr("tabindex", "0");
    card.setAttr("role", "button");
    const stage = card.createDiv("qpg-feature-stage");
    const slot = specimenSlot(stage, isStyle ? "style" : "entry", item.slug);
    this.ensureObserver().observe(slot);
    const body = card.createDiv("qpg-feature-body");
    body.createDiv("qpg-kicker").setText(t("learn.daily.label"));
    const title = body.createDiv("qpg-feature-title");
    const picked = isStyle
      ? pickStyleTitle(item.slug, item.name, item.nameZh)
      : pickEntryTitle(item.slug, item.name, item.nameZh);
    title.createSpan("qpg-feature-zh").setText(picked.main);
    if (picked.sub) title.createSpan("qpg-feature-en").setText(picked.sub);
    const tag = isStyle
      ? pickStyleTagline(item.slug, item.tagline, item.taglineZh)
      : pickEntryTagline(item.slug, item.tagline, item.taglineZh);
    body.createDiv("qpg-feature-tag").setText(tag);
    const cta = body.createDiv("qpg-feature-cta");
    cta.createSpan().setText(isStyle ? t("learn.openStyle") : t("learn.open"));
    setIcon(cta.createSpan("qpg-feature-arrow"), "arrow-right");
    body.createDiv("qpg-feature-hint").setText(t("learn.daily.hint"));
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  }

  private card(grid: HTMLElement, i: number, o: {
    kind: "entry" | "style";
    slug: string;
    nameZh: string | null;
    name: string;
    tagline: string;
    tag?: string;
    open: () => void;
  }): void {
    const card = grid.createDiv("qpg-lcard");
    card.setAttr("tabindex", "0");
    card.setAttr("role", "button");
    card.style.setProperty("--qpg-i", String(Math.min(i, 12)));
    const stage = card.createDiv("qpg-lcard-stage");
    const slot = specimenSlot(stage, o.kind, o.slug);
    this.ensureObserver().observe(slot);
    if (o.tag) stage.createDiv("qpg-lcard-tag").setText(o.tag);
    const body = card.createDiv("qpg-lcard-body");
    const title = body.createDiv("qpg-lcard-title");
    if (o.nameZh) title.createSpan("qpg-lcard-zh").setText(o.nameZh);
    title.createSpan("qpg-lcard-en").setText(o.name);
    body.createDiv("qpg-lcard-tagline").setText(o.tagline);
    card.addEventListener("click", o.open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        o.open();
      }
    });
  }

  private renderEntries(data: LearnData): void {
    const q = this.queries.dictionary;
    let { entries } = searchLearn(data, q);
    if (this.platform !== "all") entries = entries.filter((e) => e.platform === this.platform);
    this.subEl.setText(t("learn.count.entries", { n: entries.length }));
    this.onCount(entries.length, "dictionary");
    if (!q && this.platform === "all") this.feature(data);

    const grid = this.contentEl.createDiv("qpg-lgrid");
    if (entries.length === 0) return this.empty();
    entries.forEach((e, i) => {
      const picked = pickEntryTitle(e.slug, e.name, e.nameZh);
      this.card(grid, i, {
        kind: "entry",
        slug: e.slug,
        nameZh: picked.sub ? picked.main : null,
        name: picked.sub ?? picked.main,
        tagline: pickEntryTagline(e.slug, e.tagline, e.taglineZh),
        tag: e.platform === "macos" ? "macOS" : undefined,
        open: () => new LearnEntryModal(this.plugin, e).open(),
      });
    });
  }

  private renderStyles(data: LearnData): void {
    const q = this.queries.styles;
    const { styles } = searchLearn(data, q);
    const sorted = [...styles].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    this.subEl.setText(t("learn.count.styles", { n: sorted.length }));
    this.onCount(sorted.length, "styles");
    if (!q) this.feature(data);

    const grid = this.contentEl.createDiv("qpg-lgrid");
    if (sorted.length === 0) return this.empty();
    sorted.forEach((s, i) => {
      const tag = pickStyleTagline(s.slug, s.tagline, s.taglineZh);
      const picked = pickStyleTitle(s.slug, s.name, s.nameZh);
      this.card(grid, i, {
        kind: "style",
        slug: s.slug,
        nameZh: picked.sub ? picked.main : null,
        name: picked.sub ?? picked.main,
        tagline: tag.length > 70 ? tag.slice(0, 70) + "…" : tag,
        open: () => new LearnStyleModal(this.plugin, s).open(),
      });
    });
  }

  private empty(): void {
    const box = this.contentEl.createDiv("qpg-empty");
    setIcon(box.createDiv("qpg-empty-icon"), "search-x");
    box.createDiv("qpg-empty-title").setText(t("view.empty.title"));
    box.createDiv("qpg-empty-hint").setText(t("view.empty.hint"));
  }
}

type ViewModeLike = "gallery" | LearnMode;
