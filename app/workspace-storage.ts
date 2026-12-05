import type { CustomDocumentTheme } from "./document-themes";

export const WORKSPACE_STORAGE_KEY = "docview:workspace:v2";
export const VERSION_STORAGE_KEY = "docview:versions:v1";
export const MAX_LOCAL_VERSIONS = 20;

export type PaperFormat = "a4" | "letter";
export type PageOrientation = "portrait" | "landscape";

export type PageSettings = {
  paper: PaperFormat;
  orientation: PageOrientation;
  marginMm: number;
  showHeader: boolean;
  headerText: string;
  showFooter: boolean;
  footerText: string;
  showPageNumbers: boolean;
  showCover: boolean;
  pagedPreview: boolean;
};

export const DEFAULT_PAGE_SETTINGS: PageSettings = {
  paper: "a4",
  orientation: "portrait",
  marginMm: 18,
  showHeader: false,
  headerText: "",
  showFooter: true,
  footerText: "DocView",
  showPageNumbers: true,
  showCover: false,
  pagedPreview: true,
};

export type WorkspaceDraft = {
  schema: 2;
  markdown: string;
  fileName: string;
  themeId: string;
  pageSettings: PageSettings;
  customTheme: CustomDocumentTheme | null;
  savedAt: string;
};

export type DocumentVersion = Omit<WorkspaceDraft, "schema" | "savedAt"> & {
  id: string;
  label: string;
  createdAt: string;
  automatic: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function normalizePageSettings(value: unknown): PageSettings {
  if (!isRecord(value)) return DEFAULT_PAGE_SETTINGS;
  return {
    paper: value.paper === "letter" ? "letter" : "a4",
    orientation: value.orientation === "landscape" ? "landscape" : "portrait",
    marginMm: typeof value.marginMm === "number" && value.marginMm >= 8 && value.marginMm <= 35
      ? value.marginMm
      : DEFAULT_PAGE_SETTINGS.marginMm,
    showHeader: value.showHeader === true,
    headerText: typeof value.headerText === "string" ? value.headerText.slice(0, 120) : "",
    showFooter: value.showFooter !== false,
    footerText: typeof value.footerText === "string" ? value.footerText.slice(0, 120) : "DocView",
    showPageNumbers: value.showPageNumbers !== false,
    showCover: value.showCover === true,
    pagedPreview: value.pagedPreview !== false,
  };
}

function normalizeCustomTheme(value: unknown): CustomDocumentTheme | null {
  if (!isRecord(value)) return null;
  const required = ["name", "page", "ink", "heading", "accent", "soft", "font"];
  if (!required.every((key) => typeof value[key] === "string")) return null;
  return {
    name: String(value.name).slice(0, 40),
    page: String(value.page),
    ink: String(value.ink),
    heading: String(value.heading),
    accent: String(value.accent),
    soft: String(value.soft),
    font: value.font === "serif" || value.font === "mono" ? value.font : "sans",
  };
}

export function parseWorkspaceDraft(raw: string | null): WorkspaceDraft | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || value.schema !== 2 || typeof value.markdown !== "string") return null;
    return {
      schema: 2,
      markdown: value.markdown,
      fileName: typeof value.fileName === "string" ? value.fileName : "documento",
      themeId: typeof value.themeId === "string" ? value.themeId : "brasil-civico",
      pageSettings: normalizePageSettings(value.pageSettings),
      customTheme: normalizeCustomTheme(value.customTheme),
      savedAt: typeof value.savedAt === "string" ? value.savedAt : new Date(0).toISOString(),
    };
  } catch {
    return null;
  }
}

export function loadWorkspaceDraft(storage: Pick<Storage, "getItem">): WorkspaceDraft | null {
  return parseWorkspaceDraft(storage.getItem(WORKSPACE_STORAGE_KEY));
}

export function saveWorkspaceDraft(storage: Pick<Storage, "setItem">, draft: WorkspaceDraft) {
  storage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(draft));
}

export function clearWorkspaceDraft(storage: Pick<Storage, "removeItem">) {
  storage.removeItem(WORKSPACE_STORAGE_KEY);
}

export function parseVersions(raw: string | null): DocumentVersion[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.flatMap((item): DocumentVersion[] => {
      if (!isRecord(item) || typeof item.id !== "string" || typeof item.markdown !== "string") return [];
      return [{
        id: item.id,
        label: typeof item.label === "string" ? item.label : "Versão",
        createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date(0).toISOString(),
        automatic: item.automatic === true,
        markdown: item.markdown,
        fileName: typeof item.fileName === "string" ? item.fileName : "documento",
        themeId: typeof item.themeId === "string" ? item.themeId : "brasil-civico",
        pageSettings: normalizePageSettings(item.pageSettings),
        customTheme: normalizeCustomTheme(item.customTheme),
      }];
    }).slice(0, MAX_LOCAL_VERSIONS);
  } catch {
    return [];
  }
}

export function loadVersions(storage: Pick<Storage, "getItem">) {
  return parseVersions(storage.getItem(VERSION_STORAGE_KEY));
}

export function saveVersions(storage: Pick<Storage, "setItem">, versions: DocumentVersion[]) {
  storage.setItem(VERSION_STORAGE_KEY, JSON.stringify(versions.slice(0, MAX_LOCAL_VERSIONS)));
}

export function createVersion(
  draft: Omit<WorkspaceDraft, "schema" | "savedAt">,
  label: string,
  automatic = false,
  now = new Date(),
): DocumentVersion {
  return {
    ...draft,
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    label: label.trim().slice(0, 60) || "Versão",
    createdAt: now.toISOString(),
    automatic,
  };
}
