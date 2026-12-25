import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { StateStore } from "./storage.js";
import { NotesStore } from "./notes.js";
import { fetchReference } from "./source.js";

const HOST_DIR = path.dirname(fileURLToPath(import.meta.url));
const BRAND_SLUG_RE = /^[a-z0-9-]+$/;
const OPEN_UI_CODE_RE = /^\d{10}$/;
const OPEN_UI_RAW_BASE = "https://raw.githubusercontent.com/21ar/open-ui/main";

function resolveDesignMdRoot(customDir) {
  const candidates = [
    customDir,
    path.resolve(HOST_DIR, "..", "data", "design-md"),
    path.resolve(HOST_DIR, "..", "..", "data", "design-md"),
    path.resolve(process.cwd(), "data", "design-md"),
  ].filter(Boolean);
  for (const dir of candidates) {
    if (existsSync(dir)) return dir;
  }
  return candidates[0] || path.resolve(HOST_DIR, "..", "data", "design-md");
}

const CLIPBOARD_MAX_BYTES = 2 * 1024 * 1024;
const CLIPBOARD_TIMEOUT_MS = 5000;

function runClipboardCommand(cmd, args, text, extraEnv = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: ["pipe", "ignore", "pipe"],
      env: { ...process.env, ...extraEnv },
      windowsHide: true,
    });
    let stderr = "";
    let settled = false;
    const finish = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (err) reject(err);
      else resolve();
    };
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      finish(new Error(`Clipboard command timed out: ${cmd}`));
    }, CLIPBOARD_TIMEOUT_MS);

    child.stderr?.on("data", (chunk) => {
      if (stderr.length < 1024) stderr += String(chunk);
    });
    child.on("error", finish);
    child.on("close", (code) => {
      if (code === 0) finish(null);
      else finish(new Error(stderr.trim() || `${cmd} exited with code ${code}`));
    });
    child.stdin.on("error", () => {});
    child.stdin.end(text, "utf8");
  });
}

export async function writeSystemClipboard(text, platform = process.platform) {
  if (typeof text !== "string") {
    throw new Error("Clipboard text must be a string");
  }
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes > CLIPBOARD_MAX_BYTES) {
    throw new Error("Clipboard text exceeds 2 MB limit");
  }
  if (platform === "darwin") {
    await runClipboardCommand("pbcopy", [], text, {
      LANG: "en_US.UTF-8",
      LC_ALL: "en_US.UTF-8",
    });
    return bytes;
  }
  if (platform === "win32") {
    await runClipboardCommand("clip", [], text);
    return bytes;
  }
  const candidates = [
    ["wl-copy", []],
    ["xclip", ["-selection", "clipboard"]],
    ["xsel", ["--clipboard", "--input"]],
  ];
  let lastError = new Error("No clipboard utility found");
  for (const [cmd, args] of candidates) {
    try {
      await runClipboardCommand(cmd, args, text);
      return bytes;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

export class UiLearnHost {
  constructor(options = {}) {
    const dataDir =
      options.dataDir ||
      path.join(homedir(), ".qiaomu-agy", "qiaomu-ui-learn");
    this.store = new StateStore(dataDir);
    this.notes = new NotesStore(
      options.notesRoot || path.join(path.dirname(this.store.file), "notes"),
    );
    this.clipboardWriter =
      typeof options.clipboardWriter === "function"
        ? options.clipboardWriter
        : writeSystemClipboard;
    this.designMdRoot = resolveDesignMdRoot(options.designMdDir);
    this.openUiCacheDir =
      options.openUiCacheDir ||
      path.join(path.dirname(this.store.file), "open-ui-guides");
    this.fetchFn = typeof options.fetchFn === "function" ? options.fetchFn : fetch;
  }

  notesList(request = {}) {
    return this.notes.list(request?.folder || "");
  }

  notesRead(request) {
    return this.notes.read(request.path);
  }

  notesWrite(request) {
    return this.notes.write(request);
  }

  referenceSource(request) {
    return fetchReference(request);
  }

  brandDesignRead(request = {}) {
    const slug = String(request?.slug || "").trim().toLowerCase();
    if (!BRAND_SLUG_RE.test(slug)) {
      throw new Error(`Invalid brand slug: ${slug}`);
    }
    const filePath = path.join(this.designMdRoot, slug, "DESIGN.md");
    if (!existsSync(filePath)) {
      throw new Error(`Brand DESIGN.md not found: ${slug}`);
    }
    const markdown = readFileSync(filePath, "utf8");
    return { slug, markdown, bytes: Buffer.byteLength(markdown, "utf8") };
  }

  async openUiGuideRead(request = {}) {
    const code = String(request?.code || request?.referenceCode || "").trim();
    if (!OPEN_UI_CODE_RE.test(code)) {
      throw new Error(`Invalid Open UI reference code: ${code}`);
    }
    const sourceUrl = `${OPEN_UI_RAW_BASE}/guides/references/${code}/DESIGN.md`;
    const cachePath = path.join(this.openUiCacheDir, `${code}.md`);
    if (existsSync(cachePath)) {
      const markdown = readFileSync(cachePath, "utf8");
      return { code, markdown, bytes: Buffer.byteLength(markdown, "utf8"), sourceUrl, cached: true };
    }
    const res = await this.fetchFn(sourceUrl, {
      signal: AbortSignal.timeout(10_000),
      headers: { "User-Agent": "ux-ui-hao-mcp" },
    });
    if (!res.ok) {
      throw new Error(`Open UI DESIGN.md fetch failed (HTTP ${res.status}) for ${code}`);
    }
    const markdown = await res.text();
    try {
      mkdirSync(this.openUiCacheDir, { recursive: true });
      writeFileSync(cachePath, markdown, "utf8");
    } catch {
      // Cache write failure is non-fatal
    }
    return { code, markdown, bytes: Buffer.byteLength(markdown, "utf8"), sourceUrl, cached: false };
  }

  async copyText(request = {}) {
    const text = request?.text;
    if (typeof text !== "string") {
      throw new Error("Clipboard text must be a string");
    }
    const bytes = Buffer.byteLength(text, "utf8");
    if (bytes > CLIPBOARD_MAX_BYTES) {
      throw new Error("Clipboard text exceeds 2 MB limit");
    }
    await this.clipboardWriter(text);
    return { ok: true, bytes };
  }

  load() {
    return this.store.load();
  }

  save(request) {
    return this.store.save(request);
  }
}

export default UiLearnHost;
