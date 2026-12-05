import { getExportDocumentCss, type DocumentTheme } from "./document-themes.ts";
import type { PageSettings } from "./workspace-storage.ts";

function escapeText(value: string) {
  return value.replace(/[<>&]/g, "");
}

export function prepareHtmlExportContent(content: string) {
  return content.replace(
    /<footer\b[^>]*class=(["'])[^"']*\bdocument-running-footer\b[^"']*\1[^>]*>[\s\S]*?<\/footer>/gi,
    "",
  );
}

export function documentShell(content: string, title: string, theme: DocumentTheme, settings: PageSettings) {
  const escapedTitle = title.replace(/[<>&"]/g, "");
  const header = settings.showHeader ? `<header class="export-header">${escapeText(settings.headerText) || escapedTitle}</header>` : "";
  const footer = settings.showFooter ? `<footer class="export-footer">${escapeText(settings.footerText)}</footer>` : "";
  const exportContent = prepareHtmlExportContent(content);

  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapedTitle}</title><style>
${getExportDocumentCss(theme)}
.export-header,.export-footer{color:${theme.tokens.muted};font-size:11px;border-color:${theme.tokens.line}}.export-header{padding-bottom:8px;border-bottom:1px solid}.export-footer{margin-top:28px;padding-top:8px;border-top:1px solid;text-align:center}.document-cover{min-height:70vh;display:grid;place-content:center;text-align:center;page-break-after:always}.md-alert{margin:20px 0;padding:14px 18px;border-left:5px solid ${theme.tokens.accent};background:${theme.tokens.soft}}.footnotes{font-size:.9em;border-top:1px solid ${theme.tokens.line};margin-top:36px}.mermaid-rendered svg{max-width:100%;height:auto}.task-list-item{list-style:none}@page{size:${settings.paper} ${settings.orientation};margin:${settings.marginMm}mm}
</style></head><body>${header}${exportContent}${footer}</body></html>`;
}
