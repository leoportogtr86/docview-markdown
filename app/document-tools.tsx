"use client";

import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  FileClock,
  FileImage,
  FileStack,
  History,
  LayoutTemplate,
  Palette,
  PanelTop,
  Ruler,
  Save,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type { CustomDocumentTheme } from "./document-themes";
import type { DocumentDiagnostic, DocumentTemplate, OutlineItem } from "./markdown-workspace";
import type { DocumentVersion, PageSettings } from "./workspace-storage";

export type DocumentToolId = "outline" | "templates" | "page" | "quality" | "theme" | "history";

type DocumentToolsProps = {
  activeTool: DocumentToolId | null;
  onToggleTool: (tool: DocumentToolId) => void;
  outline: readonly OutlineItem[];
  onNavigate: (item: OutlineItem) => void;
  templates: readonly DocumentTemplate[];
  onApplyTemplate: (template: DocumentTemplate) => void;
  onChooseImage: () => void;
  pageSettings: PageSettings;
  onPageSettings: (settings: PageSettings) => void;
  estimatedPages: number;
  diagnostics: readonly DocumentDiagnostic[];
  onDiagnostic: (diagnostic: DocumentDiagnostic) => void;
  customTheme: CustomDocumentTheme;
  onCustomTheme: (theme: CustomDocumentTheme) => void;
  versions: readonly DocumentVersion[];
  onSaveVersion: (label: string) => void;
  onRestoreVersion: (version: DocumentVersion) => void;
  onDeleteVersion: (version: DocumentVersion) => void;
  savedAt: string | null;
  onClearDraft: () => void;
};

const TOOL_BUTTONS: readonly { id: DocumentToolId; label: string; icon: typeof BookOpen }[] = [
  { id: "outline", label: "Sumário", icon: BookOpen },
  { id: "templates", label: "Modelos", icon: LayoutTemplate },
  { id: "page", label: "Página", icon: Ruler },
  { id: "quality", label: "Qualidade", icon: ShieldCheck },
  { id: "theme", label: "Meu tema", icon: Palette },
  { id: "history", label: "Versões", icon: History },
];

export function DocumentTools({
  activeTool,
  onToggleTool,
  outline,
  onNavigate,
  templates,
  onApplyTemplate,
  onChooseImage,
  pageSettings,
  onPageSettings,
  estimatedPages,
  diagnostics,
  onDiagnostic,
  customTheme,
  onCustomTheme,
  versions,
  onSaveVersion,
  onRestoreVersion,
  onDeleteVersion,
  savedAt,
  onClearDraft,
}: DocumentToolsProps) {
  const [versionLabel, setVersionLabel] = useState("");
  const errors = diagnostics.filter((item) => item.severity === "error").length;
  const warnings = diagnostics.filter((item) => item.severity === "warning").length;

  function patchPage(patch: Partial<PageSettings>) {
    onPageSettings({ ...pageSettings, ...patch });
  }

  function patchTheme(patch: Partial<CustomDocumentTheme>) {
    onCustomTheme({ ...customTheme, ...patch });
  }

  return (
    <section className="document-tools" aria-label="Ferramentas do documento">
      <div className="document-tools-rail">
        <div className="tool-buttons" role="toolbar" aria-label="Abrir ferramenta">
          {TOOL_BUTTONS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className={activeTool === id ? "active" : ""} aria-pressed={activeTool === id} onClick={() => onToggleTool(id)}>
              <Icon size={17} />
              <span>{label}</span>
              {id === "quality" && diagnostics.length ? <small>{diagnostics.length}</small> : null}
            </button>
          ))}
        </div>
        <div className="save-state" title={savedAt ? `Último salvamento: ${savedAt}` : "Aguardando primeira alteração"}>
          <CheckCircle2 size={15} /> {savedAt ? "Salvo localmente" : "Rascunho local"}
        </div>
      </div>

      {activeTool ? (
        <div className="tool-panel">
          {activeTool === "outline" ? (
            <div className="outline-tool">
              <div className="tool-panel-heading"><div><BookOpen size={19} /><h3>Sumário do documento</h3></div><span>{outline.length} seções</span></div>
              {outline.length ? (
                <nav aria-label="Sumário gerado">
                  {outline.map((item) => (
                    <button key={`${item.id}-${item.line}`} type="button" style={{ paddingLeft: `${12 + (item.level - 1) * 16}px` }} onClick={() => onNavigate(item)}>
                      <small>H{item.level}</small><span>{item.text}</span><em>L{item.line}</em>
                    </button>
                  ))}
                </nav>
              ) : <p className="tool-empty">Adicione títulos com <code>#</code> para gerar o sumário.</p>}
            </div>
          ) : null}

          {activeTool === "templates" ? (
            <div>
              <div className="tool-panel-heading"><div><FileStack size={19} /><h3>Modelos prontos</h3></div><button type="button" className="compact-action" onClick={onChooseImage}><FileImage size={15} /> Inserir imagem</button></div>
              <div className="template-grid">
                {templates.map((template) => (
                  <button key={template.id} type="button" onClick={() => onApplyTemplate(template)}>
                    <small>{template.category}</small><strong>{template.name}</strong><span>{template.description}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {activeTool === "page" ? (
            <div>
              <div className="tool-panel-heading"><div><PanelTop size={19} /><h3>Configuração da página</h3></div><span>{estimatedPages} {estimatedPages === 1 ? "página estimada" : "páginas estimadas"}</span></div>
              <div className="settings-grid">
                <label>Formato<select value={pageSettings.paper} onChange={(event) => patchPage({ paper: event.target.value === "letter" ? "letter" : "a4" })}><option value="a4">A4</option><option value="letter">Carta</option></select></label>
                <label>Orientação<select value={pageSettings.orientation} onChange={(event) => patchPage({ orientation: event.target.value === "landscape" ? "landscape" : "portrait" })}><option value="portrait">Retrato</option><option value="landscape">Paisagem</option></select></label>
                <label>Margens<select value={pageSettings.marginMm} onChange={(event) => patchPage({ marginMm: Number(event.target.value) })}><option value="10">10 mm</option><option value="15">15 mm</option><option value="18">18 mm</option><option value="20">20 mm</option><option value="25">25 mm</option><option value="30">30 mm</option></select></label>
                <label className="check-setting"><input type="checkbox" checked={pageSettings.pagedPreview} onChange={(event) => patchPage({ pagedPreview: event.target.checked })} /> Guias de página</label>
                <label className="check-setting"><input type="checkbox" checked={pageSettings.showCover} onChange={(event) => patchPage({ showCover: event.target.checked })} /> Página de capa</label>
                <label className="check-setting"><input type="checkbox" checked={pageSettings.showPageNumbers} onChange={(event) => patchPage({ showPageNumbers: event.target.checked })} /> Numerar páginas</label>
                <label className="check-setting"><input type="checkbox" checked={pageSettings.showHeader} onChange={(event) => patchPage({ showHeader: event.target.checked })} /> Cabeçalho</label>
                <label className="wide-setting">Texto do cabeçalho<input type="text" value={pageSettings.headerText} disabled={!pageSettings.showHeader} onChange={(event) => patchPage({ headerText: event.target.value })} placeholder="Nome do órgão ou documento" /></label>
                <label className="check-setting"><input type="checkbox" checked={pageSettings.showFooter} onChange={(event) => patchPage({ showFooter: event.target.checked })} /> Rodapé</label>
                <label className="wide-setting">Texto do rodapé<input type="text" value={pageSettings.footerText} disabled={!pageSettings.showFooter} onChange={(event) => patchPage({ footerText: event.target.value })} placeholder="Informação institucional" /></label>
              </div>
            </div>
          ) : null}

          {activeTool === "quality" ? (
            <div>
              <div className="tool-panel-heading"><div><ShieldCheck size={19} /><h3>Qualidade do documento</h3></div><span>{errors} erros · {warnings} alertas</span></div>
              {diagnostics.length ? (
                <div className="diagnostic-list">
                  {diagnostics.map((diagnostic) => (
                    <button type="button" key={diagnostic.id} className={diagnostic.severity} onClick={() => onDiagnostic(diagnostic)}>
                      <span>{diagnostic.severity === "error" ? "!" : diagnostic.severity === "warning" ? "△" : "i"}</span>
                      <div><strong>{diagnostic.title}</strong><p>{diagnostic.detail}</p></div><small>L{diagnostic.line}</small>
                    </button>
                  ))}
                </div>
              ) : <p className="tool-empty success"><CheckCircle2 size={18} /> Nenhum problema estrutural encontrado.</p>}
            </div>
          ) : null}

          {activeTool === "theme" ? (
            <div>
              <div className="tool-panel-heading"><div><Palette size={19} /><h3>Construtor de tema</h3></div><span>Salvo neste dispositivo</span></div>
              <div className="theme-builder">
                <label className="theme-name">Nome do tema<input value={customTheme.name} onChange={(event) => patchTheme({ name: event.target.value })} maxLength={40} /></label>
                <label>Página<input type="color" value={customTheme.page} onChange={(event) => patchTheme({ page: event.target.value })} /></label>
                <label>Texto<input type="color" value={customTheme.ink} onChange={(event) => patchTheme({ ink: event.target.value })} /></label>
                <label>Títulos<input type="color" value={customTheme.heading} onChange={(event) => patchTheme({ heading: event.target.value })} /></label>
                <label>Destaque<input type="color" value={customTheme.accent} onChange={(event) => patchTheme({ accent: event.target.value })} /></label>
                <label>Superfície<input type="color" value={customTheme.soft} onChange={(event) => patchTheme({ soft: event.target.value })} /></label>
                <label>Tipografia<select value={customTheme.font} onChange={(event) => patchTheme({ font: event.target.value === "serif" || event.target.value === "mono" ? event.target.value : "sans" })}><option value="sans">Sem serifa</option><option value="serif">Editorial</option><option value="mono">Monoespaçada</option></select></label>
              </div>
            </div>
          ) : null}

          {activeTool === "history" ? (
            <div>
              <div className="tool-panel-heading"><div><FileClock size={19} /><h3>Histórico local</h3></div><button className="compact-action danger" type="button" onClick={onClearDraft}><Trash2 size={15} /> Apagar rascunho</button></div>
              <div className="version-create"><input value={versionLabel} onChange={(event) => setVersionLabel(event.target.value)} placeholder="Nome da versão (opcional)" /><button type="button" onClick={() => { onSaveVersion(versionLabel); setVersionLabel(""); }}><Save size={15} /> Salvar versão</button></div>
              {versions.length ? (
                <div className="version-list">
                  {versions.map((version) => (
                    <div key={version.id}><div><strong>{version.label}</strong><small>{new Date(version.createdAt).toLocaleString("pt-BR")}{version.automatic ? " · automática" : ""}</small></div><button type="button" onClick={() => onRestoreVersion(version)}>Restaurar</button><button type="button" className="icon-danger" onClick={() => onDeleteVersion(version)} aria-label={`Excluir versão ${version.label}`}><Trash2 size={15} /></button></div>
                  ))}
                </div>
              ) : <p className="tool-empty">As versões salvas aparecerão aqui.</p>}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
