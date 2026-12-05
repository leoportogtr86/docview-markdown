import assert from "node:assert/strict";
import test from "node:test";
import { renderMarkdown } from "../app/markdown-render.ts";

test("mantém linhas simples no mesmo parágrafo sem inserir quebras artificiais", () => {
  const html = renderMarkdown("Primeira linha do mesmo parágrafo\ncontinuação do texto.");

  assert.match(html, /^<p>Primeira linha do mesmo parágrafo\ncontinuação do texto\.<\/p>\n$/);
  assert.doesNotMatch(html, /<br\s*\/?\s*>/i);
});

test("preserva quebras de linha explicitamente solicitadas no Markdown", () => {
  const html = renderMarkdown("Primeira linha  \nsegunda linha.");

  assert.match(html, /Primeira linha<br>segunda linha\./);
});
