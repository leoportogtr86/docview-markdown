export type ThemeFamily = "Institucional" | "Editorial" | "Expressivo";
export type ThemeVariant = "civic" | "editorial" | "notebook" | "soft" | "dark" | "bold";

export type CustomDocumentTheme = {
  name: string;
  page: string;
  ink: string;
  heading: string;
  accent: string;
  soft: string;
  font: "sans" | "serif" | "mono";
};

export type DocumentTheme = {
  id: string;
  name: string;
  family: ThemeFamily;
  description: string;
  palette: readonly [string, string, string];
  variant: ThemeVariant;
  tokens: {
    page: string;
    ink: string;
    muted: string;
    heading: string;
    accent: string;
    soft: string;
    line: string;
    codeBackground: string;
    codeText: string;
    headingFont: string;
    bodyFont: string;
    radius: string;
  };
};

export const THEME_STORAGE_KEY = "docview:document-theme:v1";
export const DEFAULT_THEME_ID = "brasil-civico";

export const DOCUMENT_THEMES: readonly DocumentTheme[] = [
  {
    id: "brasil-civico",
    name: "Brasil Cívico",
    family: "Institucional",
    description: "Azul soberano e amarelo de sinalização, com leitura pública direta.",
    palette: ["#1351b4", "#ffcd07", "#e8f1ff"],
    variant: "civic",
    tokens: { page: "#ffffff", ink: "#252525", muted: "#3e4858", heading: "#1351b4", accent: "#ffcd07", soft: "#e8f1ff", line: "#c4cad3", codeBackground: "#071d41", codeText: "#f8f8f8", headingFont: "Arial, sans-serif", bodyFont: "Arial, sans-serif", radius: "7px" },
  },
  {
    id: "servico-claro",
    name: "Serviço Claro",
    family: "Institucional",
    description: "Verde de serviço, alto contraste e superfícies leves e acessíveis.",
    palette: ["#071d41", "#168821", "#edf7f0"],
    variant: "soft",
    tokens: { page: "#ffffff", ink: "#17251c", muted: "#4f6256", heading: "#071d41", accent: "#168821", soft: "#edf7f0", line: "#bfd3c5", codeBackground: "#071d41", codeText: "#f4fff7", headingFont: "Arial, sans-serif", bodyFont: "Arial, sans-serif", radius: "10px" },
  },
  {
    id: "azul-federal",
    name: "Azul Federal",
    family: "Institucional",
    description: "Hierarquia rigorosa em azuis para relatórios e documentos oficiais.",
    palette: ["#0c326f", "#2e70d1", "#e7f0ff"],
    variant: "civic",
    tokens: { page: "#ffffff", ink: "#17243a", muted: "#475b77", heading: "#0c326f", accent: "#2e70d1", soft: "#e7f0ff", line: "#b6c8e5", codeBackground: "#071d41", codeText: "#f5f8ff", headingFont: "Arial, sans-serif", bodyFont: "Arial, sans-serif", radius: "3px" },
  },
  {
    id: "amazonia-publica",
    name: "Amazônia Pública",
    family: "Institucional",
    description: "Verdes territoriais e dourado para políticas públicas e meio ambiente.",
    palette: ["#115c36", "#ddaa01", "#e9f5ee"],
    variant: "soft",
    tokens: { page: "#ffffff", ink: "#183226", muted: "#53685c", heading: "#115c36", accent: "#ddaa01", soft: "#e9f5ee", line: "#b8d7c5", codeBackground: "#123326", codeText: "#effff5", headingFont: "Arial, sans-serif", bodyFont: "Arial, sans-serif", radius: "12px" },
  },
  {
    id: "atlantico",
    name: "Atlântico",
    family: "Editorial",
    description: "Serifas e azul profundo para uma leitura longa e editorial.",
    palette: ["#0b2f4f", "#3fa7d6", "#f2efe9"],
    variant: "editorial",
    tokens: { page: "#fbfaf7", ink: "#26343c", muted: "#526a79", heading: "#0b2f4f", accent: "#3fa7d6", soft: "#e4f4f8", line: "#b9d0d7", codeBackground: "#0b2f4f", codeText: "#f6fbff", headingFont: "Georgia, 'Times New Roman', serif", bodyFont: "Georgia, 'Times New Roman', serif", radius: "0px" },
  },
  {
    id: "caderno",
    name: "Caderno",
    family: "Editorial",
    description: "Papel pautado, tinta e acento terracota para notas mais humanas.",
    palette: ["#1c1a17", "#d35f3b", "#f5f0e5"],
    variant: "notebook",
    tokens: { page: "#f8f3e8", ink: "#24211d", muted: "#696159", heading: "#1c1a17", accent: "#d35f3b", soft: "#efe1d0", line: "#cabda9", codeBackground: "#2b2925", codeText: "#fff9ef", headingFont: "Georgia, 'Times New Roman', serif", bodyFont: "Georgia, 'Times New Roman', serif", radius: "2px" },
  },
  {
    id: "aurora",
    name: "Aurora",
    family: "Expressivo",
    description: "Violeta e coral com formas suaves para projetos de inovação.",
    palette: ["#6d3bf5", "#ff7a59", "#f4eaff"],
    variant: "soft",
    tokens: { page: "#fffaf7", ink: "#2d2145", muted: "#6d5b82", heading: "#6d3bf5", accent: "#ff7a59", soft: "#f4eaff", line: "#d7c3f4", codeBackground: "#27164e", codeText: "#fff7ff", headingFont: "Arial, sans-serif", bodyFont: "Arial, sans-serif", radius: "16px" },
  },
  {
    id: "cobalto",
    name: "Cobalto",
    family: "Expressivo",
    description: "Página noturna com acentos elétricos e contraste imersivo.",
    palette: ["#0a1028", "#6c8cff", "#ddfe73"],
    variant: "dark",
    tokens: { page: "#0a1028", ink: "#f4f7ff", muted: "#aeb9da", heading: "#ddfe73", accent: "#6c8cff", soft: "#172044", line: "#354372", codeBackground: "#050817", codeText: "#eaf0ff", headingFont: "Arial, sans-serif", bodyFont: "Arial, sans-serif", radius: "10px" },
  },
  {
    id: "terracota",
    name: "Terracota",
    family: "Editorial",
    description: "Uma voz cultural e acolhedora com ritmo de publicação impressa.",
    palette: ["#7c2d22", "#db8e63", "#f8ebdd"],
    variant: "editorial",
    tokens: { page: "#fbf2e9", ink: "#4b201b", muted: "#755d56", heading: "#7c2d22", accent: "#db8e63", soft: "#f1d7c2", line: "#d3b2a0", codeBackground: "#4b201b", codeText: "#fff8f1", headingFont: "Georgia, 'Times New Roman', serif", bodyFont: "Georgia, 'Times New Roman', serif", radius: "0px" },
  },
  {
    id: "neo-brasil",
    name: "Neo Brasil",
    family: "Expressivo",
    description: "Contraste gráfico e cores vivas para documentos de alto impacto.",
    palette: ["#161616", "#00bfa6", "#ff4d7d"],
    variant: "bold",
    tokens: { page: "#fffefa", ink: "#161616", muted: "#4b4b4b", heading: "#161616", accent: "#00bfa6", soft: "#fff0a8", line: "#161616", codeBackground: "#161616", codeText: "#fffefa", headingFont: "Arial, sans-serif", bodyFont: "Arial, sans-serif", radius: "0px" },
  },
] as const;

export const DOCUMENT_THEME_BY_ID = new Map(DOCUMENT_THEMES.map((theme) => [theme.id, theme]));

const CUSTOM_FONT_STACKS = {
  sans: "Arial, Helvetica, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "'IBM Plex Mono', Consolas, monospace",
} as const;

export function createCustomTheme(custom: CustomDocumentTheme): DocumentTheme {
  return {
    id: "custom-local",
    name: custom.name || "Meu tema",
    family: "Expressivo",
    description: "Tema personalizado salvo neste dispositivo.",
    variant: "soft",
    palette: [custom.heading, custom.accent, custom.soft],
    tokens: {
      page: custom.page,
      ink: custom.ink,
      muted: custom.ink,
      heading: custom.heading,
      accent: custom.accent,
      soft: custom.soft,
      line: custom.accent,
      codeBackground: custom.soft,
      codeText: custom.heading,
      headingFont: CUSTOM_FONT_STACKS[custom.font],
      bodyFont: CUSTOM_FONT_STACKS[custom.font],
      radius: "8px",
    },
  };
}

export function getThemeStyle(theme: DocumentTheme) {
  return {
    "--doc-page": theme.tokens.page,
    "--doc-ink": theme.tokens.ink,
    "--doc-muted": theme.tokens.muted,
    "--doc-heading": theme.tokens.heading,
    "--doc-accent": theme.tokens.accent,
    "--doc-soft": theme.tokens.soft,
    "--doc-line": theme.tokens.line,
    "--doc-code-bg": theme.tokens.codeBackground,
    "--doc-code-text": theme.tokens.codeText,
    "--doc-heading-font": theme.tokens.headingFont,
    "--doc-body-font": theme.tokens.bodyFont,
    "--doc-radius": theme.tokens.radius,
  };
}

function variantExportCss(theme: DocumentTheme) {
  switch (theme.variant) {
    case "editorial":
      return "h1{font-size:34px;font-weight:600;border-bottom-width:1px}h2{font-weight:600}blockquote{border-left-width:2px;font-style:italic}";
    case "notebook":
      return `body{background-color:${theme.tokens.page};background-image:repeating-linear-gradient(to bottom,transparent 0,transparent 27px,${theme.tokens.line}55 28px)}h1{border-bottom:0}blockquote{background:${theme.tokens.soft}cc}`;
    case "soft":
      return `blockquote,pre{border-radius:${theme.tokens.radius}}table{border-radius:${theme.tokens.radius};overflow:hidden}`;
    case "dark":
      return `html{background:${theme.tokens.page}}a{color:${theme.tokens.accent}}p code,li code{color:${theme.tokens.heading}}`;
    case "bold":
      return `h1{text-transform:uppercase;border-bottom:8px solid ${theme.tokens.accent};letter-spacing:-1.2px}h2{border-left:8px solid ${theme.tokens.accent};padding-left:12px}th,td{border-width:2px}blockquote{box-shadow:6px 6px 0 ${theme.palette[2]}}`;
    default:
      return "";
  }
}

export function getExportDocumentCss(theme: DocumentTheme) {
  const t = theme.tokens;
  return `html{background:${t.page}}body{font-family:${t.bodyFont};background:${t.page};color:${t.ink};line-height:1.68;max-width:820px;margin:48px auto;padding:0 32px}h1,h2,h3{font-family:${t.headingFont};color:${t.heading};line-height:1.25}h1{font-size:30px;border-bottom:4px solid ${t.accent};padding-bottom:12px}h2{font-size:23px;margin-top:32px}h3{font-size:19px;margin-top:26px}a{color:${t.heading}}blockquote{margin:24px 0;padding:14px 20px;border-left:5px solid ${t.accent};background:${t.soft};color:${t.muted}}table{width:100%;border-collapse:collapse;margin:24px 0}th{background:${t.soft};color:${t.heading};text-align:left}th,td{border:1px solid ${t.line};padding:10px 12px}pre{background:${t.codeBackground};color:${t.codeText};padding:18px;border-radius:${t.radius};overflow:auto}code{font-family:Consolas,monospace}p code,li code{display:inline;background:transparent;border:0;color:${t.heading};padding:0;line-height:inherit;vertical-align:baseline;border-radius:0;font-weight:650;white-space:normal;overflow-wrap:anywhere}img{max-width:100%}${variantExportCss(theme)}@media print{body{margin:0;max-width:none}}`;
}
