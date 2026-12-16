import learnVi from "../../data/learnui-vi.json";
import { lang } from "./i18n";

type ViMap = {
  entries: Record<string, { name: string; tagline: string }>;
  styles: Record<string, { name: string; tagline: string }>;
};

const viData = learnVi as ViMap;

export function pickLocaleText(
  viText: string | null | undefined,
  zhText: string | null | undefined,
  enText: string | null | undefined,
): string {
  const cur = lang();
  if (cur === "zh") return zhText ?? enText ?? "";
  if (cur === "vi") return viText ?? enText ?? "";
  return enText ?? "";
}

export function pickEntryTitle(slug: string, name: string, nameZh: string | null | undefined): { main: string; sub: string | null } {
  const cur = lang();
  if (cur === "zh") {
    return { main: nameZh || name, sub: nameZh && nameZh !== name ? name : null };
  }
  if (cur === "vi") {
    const viName = viData.entries[slug]?.name;
    return { main: viName || name, sub: viName && viName !== name ? name : null };
  }
  return { main: name, sub: null };
}

export function pickEntryTagline(slug: string, tagline: string, taglineZh: string | null | undefined): string {
  const cur = lang();
  if (cur === "zh") return taglineZh ?? tagline ?? "";
  if (cur === "vi") return viData.entries[slug]?.tagline ?? tagline ?? "";
  return tagline ?? "";
}

export function pickStyleTitle(slug: string, name: string, nameZh: string | null | undefined): { main: string; sub: string | null } {
  const cur = lang();
  if (cur === "zh") {
    return { main: nameZh || name, sub: nameZh && nameZh !== name ? name : null };
  }
  if (cur === "vi") {
    const viName = viData.styles[slug]?.name;
    return { main: viName || name, sub: viName && viName !== name ? name : null };
  }
  return { main: name, sub: null };
}

export function pickStyleTagline(slug: string, tagline: string, taglineZh: string | null | undefined): string {
  const cur = lang();
  if (cur === "zh") return taglineZh ?? tagline ?? "";
  if (cur === "vi") return viData.styles[slug]?.tagline ?? tagline ?? "";
  return tagline ?? "";
}

export function joinLocalePair(viOrZh: string | null | undefined, en: string | null | undefined): string {
  const cur = lang();
  if (cur === "zh") return [viOrZh, en].filter(Boolean).join(" / ");
  return en || "";
}
