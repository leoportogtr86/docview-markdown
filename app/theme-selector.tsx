import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import type { DocumentTheme } from "./document-themes";

type ThemeSelectorProps = {
  themes: readonly DocumentTheme[];
  selectedId: string;
  onSelect: (theme: DocumentTheme) => void;
};

export function ThemeSelector({ themes, selectedId, onSelect }: ThemeSelectorProps) {
  return (
    <section className="appearance-section" aria-labelledby="appearance-title">
      <div className="appearance-heading">
        <div>
          <h2 id="appearance-title">Aparência do documento</h2>
          <p>Escolha um estilo para a pré-visualização e para os arquivos exportados.</p>
        </div>
        <span>10 estilos</span>
      </div>
      <div className="theme-grid" role="radiogroup" aria-label="Tema visual do documento">
        {themes.map((theme) => {
          const selected = theme.id === selectedId;
          const paletteStyle = {
            "--theme-primary": theme.palette[0],
            "--theme-accent": theme.palette[1],
            "--theme-soft": theme.palette[2],
            "--theme-page": theme.tokens.page,
            "--theme-ink": theme.tokens.ink,
          } as CSSProperties;

          return (
            <button
              className={`theme-option ${selected ? "selected" : ""}`}
              key={theme.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${theme.name}, ${theme.family}. ${theme.description}`}
              onClick={() => onSelect(theme)}
              style={paletteStyle}
            >
              <span className="theme-paper" aria-hidden="true">
                <i className="paper-heading" />
                <i className="paper-rule long" />
                <i className="paper-rule medium" />
                <i className="paper-rule short" />
              </span>
              <span className="theme-option-meta">
                <small>{theme.family}</small>
                <strong>{theme.name}</strong>
                <span className="theme-swatches" aria-hidden="true">
                  {theme.palette.map((color) => <i key={color} style={{ backgroundColor: color }} />)}
                </span>
              </span>
              <span className="theme-selected-mark" aria-hidden="true"><Check size={13} strokeWidth={3} /></span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
