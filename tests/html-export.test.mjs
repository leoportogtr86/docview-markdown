import assert from "node:assert/strict";
import test from "node:test";
import { DOCUMENT_THEMES } from "../app/document-themes.ts";
import { documentShell, prepareHtmlExportContent } from "../app/html-export.ts";
import { DEFAULT_PAGE_SETTINGS } from "../app/workspace-storage.ts";

test("remove o rodapé da prévia antes de exportar HTML", () => {
  const content = '<div class="document-content"><h1>Relatório</h1></div><footer class="document-running-footer"><input value="Equipe"><span>Página 1 de 3</span></footer>';
  const cleaned = prepareHtmlExportContent(content);

  assert.match(cleaned, /Relatório/);
  assert.doesNotMatch(cleaned, /document-running-footer|Página 1 de 3|<input/);
});

test("exporta somente o rodapé personalizado, sem contagem de páginas", () => {
  const html = documentShell(
    '<div class="document-content"><p>Conteúdo</p></div><footer class="document-running-footer"><span>Meu rodapé</span><span>Página 1 de 2</span></footer>',
    "Relatório",
    DOCUMENT_THEMES[0],
    { ...DEFAULT_PAGE_SETTINGS, footerText: "Rodapé personalizado", showFooter: true, showPageNumbers: true },
  );

  assert.match(html, /<footer class="export-footer">Rodapé personalizado<\/footer>/);
  assert.doesNotMatch(html, /Página|página|document-running-footer/);
});
