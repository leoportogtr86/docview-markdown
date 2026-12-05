import assert from "node:assert/strict";
import test from "node:test";
import JSZip from "jszip";
import {
  DOCUMENT_TEMPLATES,
  addHeadingIds,
  extractOutline,
  prepareAdvancedMarkdown,
  runDocumentDiagnostics,
} from "../app/markdown-workspace.ts";
import {
  DEFAULT_PAGE_SETTINGS,
  createVersion,
  parseVersions,
  parseWorkspaceDraft,
} from "../app/workspace-storage.ts";
import { createDocxBlob } from "../app/docx-export.ts";
import { DOCUMENT_THEMES } from "../app/document-themes.ts";

test("gera sumário e âncoras únicas para títulos repetidos", () => {
  const markdown = "# Início\n\n## Etapa\n\n## Etapa\n\n```md\n# Ignorado\n```";
  const outline = extractOutline(markdown);
  assert.deepEqual(outline.map(({ id, level, line }) => ({ id, level, line })), [
    { id: "inicio", level: 1, line: 1 },
    { id: "etapa", level: 2, line: 3 },
    { id: "etapa-2", level: 2, line: 5 },
  ]);
  assert.match(addHeadingIds("<h1>Início</h1><h2>Etapa</h2><h2>Etapa</h2>", outline), /id="etapa-2"/);
});

test("prepara alertas, fórmulas e notas de rodapé", () => {
  const prepared = prepareAdvancedMarkdown("> [!WARNING]\n> Atenção\n\nValor $x^2$.[^a]\n\n[^a]: Fonte local");
  assert.match(prepared, /md-alert-warning/);
  assert.match(prepared, /data-math="x%5E2"/);
  assert.match(prepared, /class="footnotes"/);
  assert.match(prepared, /Fonte local/);
});

test("diagnostica problemas estruturais de alto valor", () => {
  const diagnostics = runDocumentDiagnostics("# Título\n### Salto\n![](imagem.png)\n[](https://exemplo.com)\n```");
  assert.ok(diagnostics.some((item) => item.title === "Nível de título ignorado"));
  assert.ok(diagnostics.some((item) => item.title === "Imagem sem descrição"));
  assert.ok(diagnostics.some((item) => item.title === "Link sem texto"));
  assert.ok(diagnostics.some((item) => item.title === "Bloco de código não fechado"));
});

test("normaliza rascunho local e rejeita esquema inválido", () => {
  const valid = parseWorkspaceDraft(JSON.stringify({ schema: 2, markdown: "# Documento", fileName: "doc", themeId: "brasil-civico", pageSettings: DEFAULT_PAGE_SETTINGS, savedAt: "2026-08-02T12:00:00.000Z" }));
  assert.equal(valid?.markdown, "# Documento");
  assert.equal(valid?.pageSettings.paper, "a4");
  assert.equal(parseWorkspaceDraft('{"schema":1}'), null);
  assert.equal(parseWorkspaceDraft("inválido"), null);
});

test("mantém versões limitadas e modelos documentais oficiais", () => {
  const base = { markdown: "# A", fileName: "a", themeId: "brasil-civico", pageSettings: DEFAULT_PAGE_SETTINGS, customTheme: null };
  const version = createVersion(base, "Marco", false, new Date("2026-08-02T12:00:00.000Z"));
  assert.equal(version.label, "Marco");
  const parsed = parseVersions(JSON.stringify(Array.from({ length: 25 }, (_, index) => ({ ...version, id: String(index) }))));
  assert.equal(parsed.length, 20);
  assert.deepEqual(DOCUMENT_TEMPLATES.map((item) => item.name), ["Ofício", "Nota técnica", "Relatório executivo", "Manual", "Ata de reunião"]);
});

test("gera um pacote DOCX OOXML válido", async () => {
  const blob = await createDocxBlob("# Documento\n\n- Item\n\n| A | B |\n| --- | --- |\n| 1 | 2 |", "Documento", DOCUMENT_THEMES[0], DEFAULT_PAGE_SETTINGS);
  const bytes = new Uint8Array(await blob.arrayBuffer());
  assert.equal(String.fromCharCode(bytes[0], bytes[1]), "PK");
  assert.ok(bytes.length > 1_000);
});

test("mantém tabelas DOCX dentro da largura útil da página", async () => {
  const settings = { ...DEFAULT_PAGE_SETTINGS, paper: "letter", orientation: "landscape" };
  const markdown = "| Coluna extensa | Status | Observação |\n| --- | --- | --- |\n| "
    + "identificador-sem-espacos-que-precisa-quebrar".repeat(3)
    + " | Concluído | Conteúdo de validação |";
  const blob = await createDocxBlob(markdown, "Geometria", DOCUMENT_THEMES[0], settings);
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const documentXml = await zip.file("word/document.xml").async("string");

  assert.match(documentXml, /<w:tblW w:type="dxa" w:w="13800"\/>/);
  assert.match(documentXml, /<w:tblLayout w:type="fixed"\/>/);
  assert.match(documentXml, /<w:tblGrid><w:gridCol w:w="4600"\/><w:gridCol w:w="4600"\/><w:gridCol w:w="4600"\/><\/w:tblGrid>/);
  assert.match(documentXml, /<w:tblHeader\/>/);
  assert.match(documentXml, /<w:pgSz w:w="15840" w:h="12240" w:orient="landscape"\/>/);
  assert.doesNotMatch(documentXml, /<w:tblW w:type="pct"/);
});
