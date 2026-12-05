export type OutlineItem = {
  id: string;
  level: number;
  text: string;
  line: number;
};

export type DiagnosticSeverity = "error" | "warning" | "info";

export type DocumentDiagnostic = {
  id: string;
  severity: DiagnosticSeverity;
  line: number;
  title: string;
  detail: string;
};

export type DocumentTemplate = {
  id: string;
  name: string;
  category: string;
  description: string;
  content: string;
};

function localDate() {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(new Date());
}

export const DOCUMENT_TEMPLATES: readonly DocumentTemplate[] = [
  {
    id: "oficio",
    name: "Ofício",
    category: "Gov.br",
    description: "Comunicação oficial com identificação, assunto e assinatura.",
    content: `# OFÍCIO Nº 001/2026\n\n**Órgão:** [Nome do órgão]\n\n**Destinatário:** [Nome e cargo]\n\n**Assunto:** [Assunto do ofício]\n\nSenhor(a) [tratamento],\n\n1. Apresentamos, por meio deste ofício, [objetivo da comunicação].\n\n2. [Contexto e providências solicitadas.]\n\nAtenciosamente,\n\n**[Nome da autoridade]**  \n[Cargo]\n\n${localDate()}`,
  },
  {
    id: "nota-tecnica",
    name: "Nota técnica",
    category: "Gov.br",
    description: "Análise técnica com contexto, evidências e recomendação.",
    content: `# Nota Técnica nº 001/2026\n\n## 1. Assunto\n\n[Descreva o objeto da análise.]\n\n## 2. Contexto\n\n[Apresente os antecedentes relevantes.]\n\n## 3. Análise técnica\n\n[Registre evidências, critérios e alternativas.]\n\n## 4. Conclusão e recomendação\n\n[Consolide o entendimento e as providências propostas.]\n\n> [!IMPORTANT]\n> Registre aqui condicionantes ou riscos que não podem ser ignorados.`,
  },
  {
    id: "relatorio",
    name: "Relatório executivo",
    category: "Gestão",
    description: "Resultados, indicadores, riscos e próximos passos.",
    content: `# Relatório executivo\n\n## Resumo\n\n[Apresente a conclusão principal em poucas linhas.]\n\n## Indicadores\n\n| Indicador | Meta | Resultado | Situação |\n| --- | ---: | ---: | --- |\n| Entrega | 100% | 92% | Em andamento |\n\n## Entregas realizadas\n\n- [x] Primeira entrega\n- [ ] Próxima entrega\n\n## Riscos e respostas\n\n> [!WARNING]\n> Descreva o principal risco e a estratégia de resposta.\n\n## Próximos passos\n\n1. [Próxima ação]\n2. [Responsável e prazo]`,
  },
  {
    id: "manual",
    name: "Manual",
    category: "Documentação",
    description: "Guia estruturado com requisitos, etapas e solução de problemas.",
    content: `# Manual de [processo ou sistema]\n\n## Objetivo\n\n[Explique o resultado esperado.]\n\n## Antes de começar\n\n- Requisito 1\n- Requisito 2\n\n## Procedimento\n\n### Etapa 1\n\n[Instrução objetiva.]\n\n### Etapa 2\n\n[Instrução objetiva.]\n\n## Solução de problemas\n\n| Sintoma | Causa provável | Solução |\n| --- | --- | --- |\n| Exemplo | Exemplo | Exemplo |`,
  },
  {
    id: "ata",
    name: "Ata de reunião",
    category: "Gestão",
    description: "Participantes, pauta, decisões e responsabilidades.",
    content: `# Ata de reunião\n\n**Data:** ${localDate()}  \n**Horário:** [início – fim]  \n**Local:** [presencial ou remoto]\n\n## Participantes\n\n- [Nome — área]\n\n## Pauta\n\n1. [Item]\n\n## Decisões\n\n- [Decisão registrada]\n\n## Ações\n\n| Ação | Responsável | Prazo |\n| --- | --- | --- |\n| [Ação] | [Nome] | [Data] |`,
  },
] as const;

export function slugifyHeading(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-") || "secao";
}

export function extractOutline(markdown: string): OutlineItem[] {
  const counts = new Map<string, number>();
  let inFence = false;
  return markdown.split(/\r?\n/).flatMap((line, index): OutlineItem[] => {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      return [];
    }
    if (inFence) return [];
    const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) return [];
    const text = match[2].replace(/[*_`~\[\]]/g, "").trim();
    const base = slugifyHeading(text);
    const occurrence = counts.get(base) ?? 0;
    counts.set(base, occurrence + 1);
    return [{ id: occurrence ? `${base}-${occurrence + 1}` : base, level: match[1].length, text, line: index + 1 }];
  });
}

export function addHeadingIds(html: string, outline: readonly OutlineItem[]) {
  let index = 0;
  return html.replace(/<h([1-6])([^>]*)>/g, (full, level: string, attributes: string) => {
    const item = outline[index++];
    if (!item || Number(level) !== item.level) return full;
    const cleanAttributes = attributes.replace(/\s+id=(?:"[^"]*"|'[^']*')/i, "");
    return `<h${level}${cleanAttributes} id="${item.id}" data-source-line="${item.line}">`;
  });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

const CALLOUT_LABELS: Record<string, string> = {
  NOTE: "Nota",
  TIP: "Dica",
  IMPORTANT: "Importante",
  WARNING: "Atenção",
  CAUTION: "Cuidado",
};

export function prepareAdvancedMarkdown(markdown: string) {
  const definitions = new Map<string, string>();
  const withoutDefinitions = markdown.split(/\r?\n/).filter((line) => {
    const match = /^\[\^([^\]]+)\]:\s+(.+)$/.exec(line);
    if (!match) return true;
    definitions.set(match[1], match[2]);
    return false;
  }).join("\n");

  let prepared = withoutDefinitions.replace(/\$\$([\s\S]+?)\$\$/g, (_full, expression: string) =>
    `\n<div class="math-block" data-math="${encodeURIComponent(expression.trim())}" data-display="true">${escapeHtml(expression.trim())}</div>\n`,
  );
  prepared = prepared.replace(/(^|[^\\$])\$([^\n$]+?)\$/g, (_full, prefix: string, expression: string) =>
    `${prefix}<span class="math-inline" data-math="${encodeURIComponent(expression.trim())}">${escapeHtml(expression.trim())}</span>`,
  );

  const lines = prepared.split(/\r?\n/);
  const output: string[] = [];
  for (let index = 0; index < lines.length; index += 1) {
    const callout = /^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(.*)$/i.exec(lines[index]);
    if (!callout) {
      output.push(lines[index]);
      continue;
    }
    const kind = callout[1].toUpperCase();
    const body = [callout[2]];
    while (index + 1 < lines.length && /^>/.test(lines[index + 1])) {
      index += 1;
      body.push(lines[index].replace(/^>\s?/, ""));
    }
    output.push(`<aside class="md-alert md-alert-${kind.toLowerCase()}"><strong>${CALLOUT_LABELS[kind]}</strong><p>${escapeHtml(body.join(" ").trim())}</p></aside>`);
  }
  prepared = output.join("\n");

  prepared = prepared.replace(/\[\^([^\]]+)\]/g, (_full, id: string) => {
    if (!definitions.has(id)) return _full;
    return `<sup class="footnote-ref"><a href="#nota-${slugifyHeading(id)}" aria-label="Ir para nota ${escapeHtml(id)}">${escapeHtml(id)}</a></sup>`;
  });

  if (definitions.size) {
    const notes = Array.from(definitions, ([id, text]) => `<li id="nota-${slugifyHeading(id)}">${escapeHtml(text)}</li>`).join("");
    prepared += `\n<section class="footnotes"><h2>Notas</h2><ol>${notes}</ol></section>`;
  }
  return prepared;
}

export function runDocumentDiagnostics(markdown: string): DocumentDiagnostic[] {
  const diagnostics: DocumentDiagnostic[] = [];
  const lines = markdown.split(/\r?\n/);
  const outline = extractOutline(markdown);
  let lastLevel = 0;
  const headingCounts = new Map<string, number>();

  for (const heading of outline) {
    if (lastLevel && heading.level > lastLevel + 1) {
      diagnostics.push({
        id: `heading-skip-${heading.line}`,
        severity: "warning",
        line: heading.line,
        title: "Nível de título ignorado",
        detail: `O documento passa de H${lastLevel} para H${heading.level}.`,
      });
    }
    lastLevel = heading.level;
    const normalized = heading.text.toLowerCase();
    headingCounts.set(normalized, (headingCounts.get(normalized) ?? 0) + 1);
  }

  for (const heading of outline) {
    if ((headingCounts.get(heading.text.toLowerCase()) ?? 0) > 1) {
      diagnostics.push({
        id: `duplicate-${heading.line}`,
        severity: "info",
        line: heading.line,
        title: "Título repetido",
        detail: `“${heading.text}” aparece mais de uma vez; as âncoras receberão sufixos.`,
      });
    }
  }

  let fenceCount = 0;
  lines.forEach((line, index) => {
    if (/^\s*```/.test(line)) fenceCount += 1;
    if (/!\[\s*\]\([^)]*\)/.test(line)) {
      diagnostics.push({ id: `alt-${index}`, severity: "error", line: index + 1, title: "Imagem sem descrição", detail: "Adicione um texto alternativo entre os colchetes." });
    }
    if (/\[\s*\]\([^)]*\)/.test(line) && !/!\[/.test(line)) {
      diagnostics.push({ id: `link-${index}`, severity: "warning", line: index + 1, title: "Link sem texto", detail: "Use um texto descritivo para o link." });
    }
    if (line.length > 180) {
      diagnostics.push({ id: `long-${index}`, severity: "info", line: index + 1, title: "Linha muito longa", detail: `A linha possui ${line.length} caracteres e pode ser difícil de revisar.` });
    }
  });
  if (fenceCount % 2 !== 0) {
    diagnostics.push({ id: "fence", severity: "error", line: lines.length, title: "Bloco de código não fechado", detail: "Adicione três crases para encerrar o bloco." });
  }
  if (!outline.length && markdown.trim()) {
    diagnostics.push({ id: "no-heading", severity: "info", line: 1, title: "Documento sem títulos", detail: "Adicione um título para melhorar navegação e acessibilidade." });
  }
  return diagnostics;
}

export function readingTimeMinutes(markdown: string) {
  const words = markdown.trim() ? markdown.trim().split(/\s+/).length : 0;
  return words ? Math.max(1, Math.ceil(words / 220)) : 0;
}
