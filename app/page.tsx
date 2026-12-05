"use client";

import {
  type ChangeEvent,
  type CSSProperties,
  type DragEvent,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import DOMPurify from "dompurify";
import {
  Bold,
  Braces,
  Check,
  CheckSquare,
  Code2,
  Download,
  Eraser,
  FileCode2,
  FileDown,
  FileImage,
  FileText,
  FileUp,
  FunctionSquare,
  Heading2,
  ImagePlus,
  Link2,
  List,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Printer,
  Quote,
  Redo2,
  Table2,
} from "lucide-react";
import { AdvancedMarkdownHydrator } from "./advanced-markdown";
import { DocumentTools, type DocumentToolId } from "./document-tools";
import {
  DEFAULT_THEME_ID,
  DOCUMENT_THEME_BY_ID,
  DOCUMENT_THEMES,
  THEME_STORAGE_KEY,
  createCustomTheme,
  getThemeStyle,
  type CustomDocumentTheme,
  type DocumentTheme,
} from "./document-themes";
import { decodeTextBuffer } from "./file-encoding";
import { documentShell } from "./html-export";
import { renderMarkdown } from "./markdown-render";
import {
  DOCUMENT_TEMPLATES,
  addHeadingIds,
  extractOutline,
  prepareAdvancedMarkdown,
  readingTimeMinutes,
  runDocumentDiagnostics,
  type DocumentDiagnostic,
  type DocumentTemplate,
  type OutlineItem,
} from "./markdown-workspace";
import { ThemeSelector } from "./theme-selector";
import {
  DEFAULT_PAGE_SETTINGS,
  VERSION_STORAGE_KEY,
  clearWorkspaceDraft,
  createVersion,
  loadVersions,
  loadWorkspaceDraft,
  saveVersions,
  saveWorkspaceDraft,
  type DocumentVersion,
  type PageSettings,
  type WorkspaceDraft,
} from "./workspace-storage";

const EXAMPLE = `# Relatório de acompanhamento

## Resumo executivo

Este documento apresenta os **principais resultados** do período e os próximos passos do projeto.

> [!NOTE]
> Transparência e clareza transformam informação em decisões melhores.

### Destaques

- [x] Entrega da primeira etapa concluída
- [ ] Próxima revisão prevista para agosto
- Índice de satisfação de **92%**

| Indicador | Meta | Resultado |
| --- | ---: | ---: |
| Atendimento | 1.000 | 1.148 |
| Satisfação | 90% | 92% |

A evolução mensal pode ser descrita por $resultado = realizado / meta$.[^fonte]

[^fonte]: Indicadores consolidados pela equipe responsável.
`;

const DEFAULT_CUSTOM_THEME: CustomDocumentTheme = {
  name: "Meu tema",
  page: "#fffdf8",
  ink: "#293241",
  heading: "#173f5f",
  accent: "#00a896",
  soft: "#e8f5f2",
  font: "sans",
};

const PAPER_MM = {
  a4: { width: 210, height: 297 },
  letter: { width: 215.9, height: 279.4 },
} as const;

type Notice = { kind: "success" | "error"; text: string } | null;

function safeName(value: string) {
  return (
    value
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9-_ ]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "documento"
  );
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
}

function draftFromState(
  markdown: string,
  fileName: string,
  themeId: string,
  pageSettings: PageSettings,
  customTheme: CustomDocumentTheme | null,
): Omit<WorkspaceDraft, "schema" | "savedAt"> {
  return { markdown, fileName, themeId, pageSettings, customTheme };
}

export default function Home() {
  const [markdown, setMarkdown] = useState(EXAMPLE);
  const deferredMarkdown = useDeferredValue(markdown);
  const [fileName, setFileName] = useState("relatorio-de-acompanhamento");
  const [notice, setNotice] = useState<Notice>(null);
  const [exporting, setExporting] = useState<string | null>(null);
  const [editorVisible, setEditorVisible] = useState(true);
  const [themeId, setThemeId] = useState(DEFAULT_THEME_ID);
  const [customTheme, setCustomTheme] = useState(DEFAULT_CUSTOM_THEME);
  const [pageSettings, setPageSettings] = useState(DEFAULT_PAGE_SETTINGS);
  const [versions, setVersionState] = useState<DocumentVersion[]>([]);
  const [activeTool, setActiveTool] = useState<DocumentToolId | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [estimatedPages, setEstimatedPages] = useState(1);
  const [previewElement, setPreviewElement] = useState<HTMLElement | null>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLElement>(null);
  const lastAutomaticVersionRef = useRef(0);

  const activeTheme = themeId === "custom-local"
    ? createCustomTheme(customTheme)
    : DOCUMENT_THEME_BY_ID.get(themeId) ?? DOCUMENT_THEMES[0];
  const outline = useMemo(() => extractOutline(deferredMarkdown), [deferredMarkdown]);
  const diagnostics = useMemo(() => runDocumentDiagnostics(deferredMarkdown), [deferredMarkdown]);

  const rendered = useMemo(() => {
    if (!deferredMarkdown.trim()) return "";
    const prepared = prepareAdvancedMarkdown(deferredMarkdown);
    const html = renderMarkdown(prepared);
    const safeHtml = typeof window === "undefined" ? html : DOMPurify.sanitize(html);
    return addHeadingIds(safeHtml, outline);
  }, [deferredMarkdown, outline]);

  const stats = useMemo(() => {
    const words = markdown.trim() ? markdown.trim().split(/\s+/).length : 0;
    return { words, chars: markdown.length, minutes: readingTimeMinutes(markdown) };
  }, [markdown]);

  const paperDimensions = useMemo(() => {
    const base = PAPER_MM[pageSettings.paper];
    return pageSettings.orientation === "portrait" ? base : { width: base.height, height: base.width };
  }, [pageSettings.orientation, pageSettings.paper]);

  const previewStyle = useMemo(() => ({
    ...getThemeStyle(activeTheme),
    "--paper-width": `${paperDimensions.width}mm`,
    "--paper-height": `${paperDimensions.height}mm`,
    "--paper-margin": `${pageSettings.marginMm}mm`,
  } as CSSProperties), [activeTheme, pageSettings.marginMm, paperDimensions.height, paperDimensions.width]);

  const setPreviewNode = useCallback((node: HTMLElement | null) => {
    previewRef.current = node;
    setPreviewElement(node);
  }, []);

  const showNotice = useCallback((next: Notice) => {
    setNotice(next);
    window.setTimeout(() => setNotice(null), 4200);
  }, []);

  useEffect(() => {
    const draft = loadWorkspaceDraft(window.localStorage);
    const savedVersions = loadVersions(window.localStorage);
    const savedThemeId = window.localStorage.getItem(THEME_STORAGE_KEY);
    lastAutomaticVersionRef.current = savedVersions.find((version) => version.automatic)?.createdAt
      ? new Date(savedVersions.find((version) => version.automatic)?.createdAt ?? "").getTime()
      : Date.now();
    const frame = window.requestAnimationFrame(() => {
      if (draft) {
        setMarkdown(draft.markdown);
        setFileName(draft.fileName);
        setThemeId(draft.themeId);
        setPageSettings(draft.pageSettings);
        if (draft.customTheme) setCustomTheme(draft.customTheme);
        setSavedAt(new Date(draft.savedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
        showNotice({ kind: "success", text: "Seu último rascunho foi recuperado." });
      } else if (savedThemeId && DOCUMENT_THEME_BY_ID.has(savedThemeId)) {
        setThemeId(savedThemeId);
      }
      setVersionState(savedVersions);
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [showNotice]);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      const now = new Date();
      try {
        saveWorkspaceDraft(window.localStorage, {
          schema: 2,
          ...draftFromState(markdown, fileName, themeId, pageSettings, themeId === "custom-local" ? customTheme : null),
          savedAt: now.toISOString(),
        });
        setSavedAt(now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
        if (markdown.trim() && now.getTime() - lastAutomaticVersionRef.current > 5 * 60 * 1000) {
          const automatic = createVersion(
            draftFromState(markdown, fileName, themeId, pageSettings, themeId === "custom-local" ? customTheme : null),
            "Salvamento automático",
            true,
            now,
          );
          setVersionState((current) => {
            const next = [automatic, ...current].slice(0, 20);
            saveVersions(window.localStorage, next);
            return next;
          });
          lastAutomaticVersionRef.current = now.getTime();
        }
      } catch {
        showNotice({ kind: "error", text: "O armazenamento local está cheio. Remova imagens ou versões antigas." });
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [customTheme, fileName, hydrated, markdown, pageSettings, showNotice, themeId]);

  useEffect(() => {
    if (!previewElement) return;
    const frame = window.requestAnimationFrame(() => {
      const usableHeight = Math.max(80, paperDimensions.height - pageSettings.marginMm * 2);
      const usablePixels = usableHeight * (96 / 25.4);
      const contentHeight = previewElement.querySelector<HTMLElement>(".document-content")?.scrollHeight ?? previewElement.scrollHeight;
      setEstimatedPages(Math.max(1, Math.ceil(contentHeight / usablePixels) + (pageSettings.showCover ? 1 : 0)));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [deferredMarkdown, pageSettings.marginMm, pageSettings.showCover, paperDimensions.height, previewElement, rendered]);

  const selectTheme = useCallback((theme: DocumentTheme) => {
    setThemeId(theme.id);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme.id);
  }, []);

  function insert(before: string, after = "", placeholder = "texto") {
    const field = editorRef.current;
    if (!field) return;
    const start = field.selectionStart;
    const end = field.selectionEnd;
    const selected = markdown.slice(start, end) || placeholder;
    const next = markdown.slice(0, start) + before + selected + after + markdown.slice(end);
    setMarkdown(next);
    window.requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  function selectEditorLine(line: number) {
    const field = editorRef.current;
    if (!field) return;
    const lines = markdown.split(/\r?\n/);
    const start = lines.slice(0, Math.max(0, line - 1)).reduce((total, item) => total + item.length + 1, 0);
    const end = start + (lines[line - 1]?.length ?? 0);
    setEditorVisible(true);
    window.requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(start, end);
      const lineHeight = Number.parseFloat(window.getComputedStyle(field).lineHeight) || 24;
      field.scrollTop = Math.max(0, (line - 4) * lineHeight);
    });
  }

  function navigateOutline(item: OutlineItem) {
    previewRef.current?.querySelector<HTMLElement>(`#${CSS.escape(item.id)}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    selectEditorLine(item.line);
  }

  function focusDiagnostic(diagnostic: DocumentDiagnostic) {
    selectEditorLine(diagnostic.line);
  }

  async function importMarkdownFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".md")) {
      showNotice({ kind: "error", text: "Selecione um arquivo no formato .md." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showNotice({ kind: "error", text: "O arquivo deve ter no máximo 5 MB." });
      return;
    }
    try {
      const decoded = decodeTextBuffer(await file.arrayBuffer());
      if (!decoded.text.trim()) {
        showNotice({ kind: "error", text: "O arquivo Markdown está vazio." });
        return;
      }
      setMarkdown(decoded.text);
      setFileName(file.name.replace(/\.md$/i, ""));
      setEditorVisible(true);
      showNotice({ kind: "success", text: `${file.name} importado (${decoded.encoding}${decoded.adjusted ? ", ajustado automaticamente" : ""}).` });
      window.requestAnimationFrame(() => editorRef.current?.focus());
    } catch (error) {
      console.error(error);
      showNotice({ kind: "error", text: error instanceof Error && error.message.includes("texto Markdown válido") ? error.message : "Não foi possível identificar a codificação do arquivo Markdown." });
    }
  }

  async function insertImages(files: FileList | File[]) {
    const images = Array.from(files).filter((file) => file.type.startsWith("image/"));
    if (!images.length) {
      showNotice({ kind: "error", text: "Selecione uma imagem PNG, JPEG, GIF ou WebP." });
      return;
    }
    if (images.some((file) => file.size > 3 * 1024 * 1024)) {
      showNotice({ kind: "error", text: "Cada imagem deve ter no máximo 3 MB." });
      return;
    }
    const snippets = await Promise.all(images.map((file) => new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(`![${file.name.replace(/\.[^.]+$/, "")}](${String(reader.result)})`);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    })));
    insert("\n" + snippets.join("\n\n") + "\n", "", "");
    showNotice({ kind: "success", text: `${images.length} ${images.length === 1 ? "imagem inserida" : "imagens inseridas"} localmente.` });
  }

  async function handleImageInput(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    event.target.value = "";
    if (files) await insertImages(files);
  }

  async function handleImageDrop(event: DragEvent<HTMLTextAreaElement>) {
    event.preventDefault();
    if (event.dataTransfer.files.length) await insertImages(event.dataTransfer.files);
  }

  function applyTemplate(template: DocumentTemplate) {
    if (markdown.trim() && !window.confirm(`Aplicar o modelo “${template.name}” e substituir o conteúdo atual? Uma versão de segurança será criada.`)) return;
    saveNamedVersion(`Antes de ${template.name}`);
    setMarkdown(template.content);
    setFileName(safeName(template.name));
    setEditorVisible(true);
    showNotice({ kind: "success", text: `Modelo “${template.name}” aplicado.` });
  }

  function saveNamedVersion(label: string) {
    const version = createVersion(
      draftFromState(markdown, fileName, themeId, pageSettings, themeId === "custom-local" ? customTheme : null),
      label || `Versão de ${new Date().toLocaleString("pt-BR")}`,
    );
    setVersionState((current) => {
      const next = [version, ...current].slice(0, 20);
      saveVersions(window.localStorage, next);
      return next;
    });
    showNotice({ kind: "success", text: "Versão salva neste dispositivo." });
  }

  function restoreVersion(version: DocumentVersion) {
    if (!window.confirm(`Restaurar “${version.label}”? O estado atual será salvo como versão de segurança.`)) return;
    saveNamedVersion("Antes da restauração");
    setMarkdown(version.markdown);
    setFileName(version.fileName);
    setThemeId(version.themeId);
    setPageSettings(version.pageSettings);
    if (version.customTheme) setCustomTheme(version.customTheme);
    showNotice({ kind: "success", text: `Versão “${version.label}” restaurada.` });
  }

  function deleteVersion(version: DocumentVersion) {
    const next = versions.filter((item) => item.id !== version.id);
    setVersionState(next);
    saveVersions(window.localStorage, next);
    showNotice({ kind: "success", text: "Versão excluída." });
  }

  function clearDraft() {
    clearWorkspaceDraft(window.localStorage);
    window.localStorage.removeItem(VERSION_STORAGE_KEY);
    setVersionState([]);
    setSavedAt(null);
    showNotice({ kind: "success", text: "Rascunho e histórico locais foram apagados. O conteúdo aberto foi mantido." });
  }

  async function runExport(kind: "md" | "pdf" | "docx" | "html") {
    if (!markdown.trim() || !previewRef.current) {
      showNotice({ kind: "error", text: "Adicione algum conteúdo antes de exportar." });
      return;
    }
    const base = safeName(fileName);
    setExporting(kind);
    try {
      if (kind === "md") {
        downloadBlob(new Blob(["\ufeff", markdown], { type: "text/markdown;charset=utf-8" }), `${base}.md`);
      } else if (kind === "html") {
        downloadBlob(new Blob([documentShell(previewRef.current.innerHTML, fileName || "Documento", activeTheme, pageSettings)], { type: "text/html;charset=utf-8" }), `${base}.html`);
      } else if (kind === "docx") {
        const { createDocxBlob } = await import("./docx-export");
        downloadBlob(await createDocxBlob(markdown, fileName || "Documento", activeTheme, pageSettings), `${base}.docx`);
      } else {
        const { default: html2pdf } = await import("html2pdf.js");
        const exportHost = document.createElement("div");
        const exportDocument = previewRef.current.cloneNode(true) as HTMLElement;
        const contentWidthMm = Math.max(1, paperDimensions.width - (pageSettings.marginMm * 2));
        exportHost.className = "pdf-export-host";
        exportHost.style.setProperty("--pdf-content-width", `${contentWidthMm}mm`);
        exportDocument.className = "document-preview pdf-export-document";
        exportHost.appendChild(exportDocument);
        document.body.appendChild(exportHost);
        try {
          await document.fonts?.ready;
          const worker = html2pdf().set({
            margin: [pageSettings.marginMm, pageSettings.marginMm, pageSettings.marginMm, pageSettings.marginMm],
            filename: `${base}.pdf`,
            image: { type: "jpeg", quality: 0.98 },
            enableLinks: true,
            html2canvas: { scale: 2, useCORS: true, backgroundColor: activeTheme.tokens.page, logging: false, windowWidth: Math.ceil(contentWidthMm * 96 / 25.4), scrollX: 0, scrollY: 0 },
            jsPDF: { unit: "mm", format: pageSettings.paper, orientation: pageSettings.orientation },
            pagebreak: { mode: ["css", "legacy"], avoid: ["h1", "h2", "h3", "blockquote", "pre", "tr", "li", ".md-alert"] },
          } as never).from(exportDocument).toPdf();
          const pdf = await worker.get("pdf");
          const pageCount = pdf.internal.getNumberOfPages();
          await worker.save(`${base}.pdf`);
          showNotice({ kind: "success", text: `PDF gerado com sucesso (${pageCount} ${pageCount === 1 ? "página" : "páginas"}).` });
          return;
        } finally {
          exportHost.remove();
        }
      }
      showNotice({ kind: "success", text: `${kind === "docx" ? "DOCX" : kind.toUpperCase()} gerado com sucesso.` });
    } catch (error) {
      console.error(error);
      showNotice({ kind: "error", text: "Não foi possível gerar o arquivo. Tente novamente." });
    } finally {
      setExporting(null);
    }
  }

  const coverTitle = outline[0]?.text || fileName || "Documento";

  return (
    <main>
      <style>{`@media print{@page{size:${pageSettings.paper} ${pageSettings.orientation};margin:${pageSettings.marginMm}mm}}`}</style>
      <header className="topbar">
        <div className="brand" aria-label="DocView"><span className="brand-mark" aria-hidden="true">D</span><span><strong>Doc</strong>View</span></div>
        <div className="header-note"><Check size={16} aria-hidden="true" /> Processamento local e seguro</div>
      </header>

      <section className="hero" aria-labelledby="page-title">
        <div><p className="eyebrow">DOCUMENTOS SIMPLES, RESULTADOS PROFISSIONAIS</p><h1 id="page-title">Transforme Markdown em documentos prontos para compartilhar.</h1><p>Escreva, revise, personalize e exporte — com rascunhos e versões preservados somente neste dispositivo.</p></div>
        <div className="hero-decoration" aria-hidden="true"><span /><span /><span /></div>
      </section>

      <section className="workspace" aria-label="Editor e visualização">
        <div className="workspace-head">
          <div className="filename-field"><label htmlFor="filename">Nome do arquivo</label><div><FileText size={18} aria-hidden="true" /><input id="filename" value={fileName} onChange={(event) => setFileName(event.target.value)} placeholder="meu-documento" /><span>.formato</span></div></div>
          <div className="export-group" aria-label="Opções de arquivo e exportação">
            <input ref={fileInputRef} className="visually-hidden" type="file" accept=".md,text/markdown,text/plain" onChange={importMarkdownFile} aria-label="Selecionar arquivo Markdown" />
            <input ref={imageInputRef} className="visually-hidden" type="file" accept="image/png,image/jpeg,image/gif,image/webp" multiple onChange={handleImageInput} aria-label="Selecionar imagens" />
            <button className="btn secondary import-button" onClick={() => fileInputRef.current?.click()}><FileUp size={18} /> Importar .md</button>
            <button className="btn secondary" onClick={() => runExport("md")} disabled={!!exporting}><FileDown size={18} /> Markdown</button>
            <button className="btn secondary view-toggle" onClick={() => setEditorVisible((visible) => !visible)} aria-controls="markdown-editor" aria-expanded={editorVisible}>{editorVisible ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}{editorVisible ? "Ocultar editor" : "Mostrar editor"}</button>
            <button className="btn primary" onClick={() => runExport("pdf")} disabled={!!exporting}><Download size={18} />{exporting === "pdf" ? "Gerando…" : "PDF"}</button>
            <button className="btn secondary" onClick={() => runExport("docx")} disabled={!!exporting}><FileText size={18} />{exporting === "docx" ? "Gerando…" : "Word (.docx)"}</button>
            <button className="btn secondary" onClick={() => runExport("html")} disabled={!!exporting}><FileCode2 size={18} /> HTML</button>
            <button className="btn icon-btn" onClick={() => window.print()} title="Imprimir" aria-label="Imprimir documento"><Printer size={19} /></button>
          </div>
        </div>

        <DocumentTools
          activeTool={activeTool}
          onToggleTool={(tool) => setActiveTool((current) => current === tool ? null : tool)}
          outline={outline}
          onNavigate={navigateOutline}
          templates={DOCUMENT_TEMPLATES}
          onApplyTemplate={applyTemplate}
          onChooseImage={() => imageInputRef.current?.click()}
          pageSettings={pageSettings}
          onPageSettings={setPageSettings}
          estimatedPages={estimatedPages}
          diagnostics={diagnostics}
          onDiagnostic={focusDiagnostic}
          customTheme={customTheme}
          onCustomTheme={(theme) => { setCustomTheme(theme); setThemeId("custom-local"); }}
          versions={versions}
          onSaveVersion={saveNamedVersion}
          onRestoreVersion={restoreVersion}
          onDeleteVersion={deleteVersion}
          savedAt={savedAt}
          onClearDraft={clearDraft}
        />

        <ThemeSelector themes={DOCUMENT_THEMES} selectedId={activeTheme.id} onSelect={selectTheme} />

        <div className={`panels ${editorVisible ? "" : "preview-only"}`}>
          <section id="markdown-editor" className="panel editor-panel" aria-labelledby="editor-title" hidden={!editorVisible}>
            <div className="panel-title"><div><span className="status-dot" /><h2 id="editor-title">Editor Markdown</h2></div><button className="clear-btn" onClick={() => { if (window.confirm("Limpar todo o conteúdo?")) { saveNamedVersion("Antes de limpar"); setMarkdown(""); editorRef.current?.focus(); } }}><Eraser size={16} /> Limpar</button></div>
            <div className="toolbar" aria-label="Ferramentas de formatação">
              <button onClick={() => insert("## ", "", "Título")} aria-label="Inserir título" title="Título"><Heading2 size={18} /></button>
              <button onClick={() => insert("**", "**")} aria-label="Negrito" title="Negrito"><Bold size={18} /></button>
              <button onClick={() => insert("- ", "", "Item da lista")} aria-label="Lista" title="Lista"><List size={18} /></button>
              <button onClick={() => insert("- [ ] ", "", "Tarefa")} aria-label="Lista de tarefas" title="Lista de tarefas"><CheckSquare size={18} /></button>
              <button onClick={() => insert("> ", "", "Citação")} aria-label="Citação" title="Citação"><Quote size={18} /></button>
              <button onClick={() => insert("`", "`")} aria-label="Código em linha" title="Código em linha"><Code2 size={18} /></button>
              <button onClick={() => insert("[", "](https://)", "texto do link")} aria-label="Link" title="Link"><Link2 size={18} /></button>
              <button onClick={() => imageInputRef.current?.click()} aria-label="Imagem" title="Imagem"><ImagePlus size={18} /></button>
              <button onClick={() => insert("\n| Coluna | Valor |\n| --- | ---: |\n| Item | 10 |\n", "", "")} aria-label="Tabela" title="Tabela"><Table2 size={18} /></button>
              <button onClick={() => insert("$", "$", "x^2 + y^2")} aria-label="Fórmula" title="Fórmula"><FunctionSquare size={18} /></button>
              <button onClick={() => insert("\n```mermaid\nflowchart LR\n  A[Início] --> B[Fim]\n```\n", "", "")} aria-label="Diagrama Mermaid" title="Diagrama Mermaid"><Network size={18} /></button>
              <button onClick={() => insert("\n> [!IMPORTANT]\n> ", "", "Informação importante")} aria-label="Alerta" title="Alerta"><Braces size={18} /></button>
              <span className="toolbar-spacer" />
              <button onClick={() => setMarkdown(EXAMPLE)} aria-label="Restaurar exemplo" title="Restaurar exemplo"><Redo2 size={18} /></button>
            </div>
            <textarea ref={editorRef} value={markdown} onChange={(event) => setMarkdown(event.target.value)} onDrop={handleImageDrop} onDragOver={(event) => event.preventDefault()} spellCheck="true" aria-label="Conteúdo em Markdown" placeholder="# Comece com um título…\n\nArraste imagens para este campo." />
            <div className="editor-stats"><span>{stats.words} palavras</span><span>{stats.chars} caracteres</span><span>{stats.minutes ? `${stats.minutes} min de leitura` : ""}</span><span className="markdown-tag"><Braces size={14} /> Markdown</span></div>
          </section>

          <section className="panel preview-panel" aria-labelledby="preview-title">
            <div className="panel-title"><div><span className="status-dot live" /><h2 id="preview-title">Pré-visualização</h2></div><span className="live-label">{estimatedPages} {estimatedPages === 1 ? "página" : "páginas"}</span></div>
            <div className="preview-scroll">
              {rendered ? (
                <article ref={setPreviewNode} className={`document-preview ${pageSettings.pagedPreview ? "paged-preview" : ""}`} data-theme-variant={activeTheme.variant} style={previewStyle}>
                  {pageSettings.showHeader ? <header className="document-running-header">{pageSettings.headerText || coverTitle}</header> : null}
                  {pageSettings.showCover ? <section className="document-cover"><small>DOCUMENTO</small><h1>{coverTitle}</h1><p>{new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(new Date())}</p></section> : null}
                  <div className="document-content" dangerouslySetInnerHTML={{ __html: rendered }} />
                  {pageSettings.showFooter || pageSettings.showPageNumbers ? <footer className="document-running-footer">{pageSettings.showFooter ? <input className="document-footer-input" aria-label="Texto do rodapé na pré-visualização" value={pageSettings.footerText} maxLength={120} onChange={(event) => setPageSettings({ ...pageSettings, footerText: event.target.value })} /> : <span />}{pageSettings.showPageNumbers ? <span>Página 1 de {estimatedPages}</span> : null}</footer> : null}
                </article>
              ) : <div className="empty-state" role="status"><FileText size={38} /><h3>Seu documento aparecerá aqui</h3><p>Digite ou cole Markdown no editor para começar.</p></div>}
            </div>
          </section>
        </div>
      </section>

      <section className="help-strip" aria-label="Dicas de uso"><div><span>1</span><p><strong>Escreva ou importe</strong>Rascunhos são salvos automaticamente.</p></div><div><span>2</span><p><strong>Revise e personalize</strong>Use sumário, qualidade, página e temas.</p></div><div><span>3</span><p><strong>Exporte</strong>Baixe Markdown, PDF, DOCX ou HTML.</p></div><button className="syntax-link" onClick={() => setActiveTool("templates")}><FileImage size={16} /> Abrir modelos</button></section>

      <footer><p>DocView — documentos profissionais a partir de Markdown.</p><p>Seu conteúdo, imagens e versões permanecem somente neste dispositivo.</p></footer>

      <AdvancedMarkdownHydrator container={previewElement} html={rendered} />
      <div className={`notice ${notice?.kind ?? ""}`} role="status" aria-live="polite" aria-atomic="true">{notice ? <><span>{notice.kind === "success" ? <Check size={18} /> : "!"}</span>{notice.text}</> : null}</div>
    </main>
  );
}
