import type { DocumentTheme } from "./document-themes";
import type { PageSettings } from "./workspace-storage";

function cleanInlineMarkdown(value: string) {
  return value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_~`]/g, "")
    .replace(/<[^>]+>/g, "")
    .trim();
}

function hex(value: string) {
  const normalized = value.replace("#", "").trim();
  return /^[0-9a-f]{6}$/i.test(normalized) ? normalized.toUpperCase() : "202936";
}

export async function createDocxBlob(
  markdown: string,
  title: string,
  theme: DocumentTheme,
  settings: PageSettings,
) {
  const {
    AlignmentType,
    BorderStyle,
    Document,
    Footer,
    Header,
    HeadingLevel,
    Packer,
    PageNumber,
    PageOrientation,
    Paragraph,
    ShadingType,
    Table,
    TableCell,
    TableLayoutType,
    TableRow,
    TextRun,
    VerticalAlignTable,
    WidthType,
  } = await import("docx");

  const pageSizes = settings.paper === "letter"
    ? { width: 12240, height: 15840 }
    : { width: 11906, height: 16838 };
  const landscape = settings.orientation === "landscape";
  const marginTwips = Math.round(settings.marginMm * 56.6929);
  const pageWidth = landscape ? pageSizes.height : pageSizes.width;
  const contentWidth = Math.max(1440, pageWidth - (marginTwips * 2));
  const children: Array<InstanceType<typeof Paragraph> | InstanceType<typeof Table>> = [];
  const lines = markdown.split(/\r?\n/);
  let inCode = false;
  let codeLines: string[] = [];

  function addCodeBlock() {
    if (!codeLines.length) return;
    children.push(new Paragraph({
      children: [new TextRun({ text: codeLines.join("\n"), font: "Consolas", size: 18, color: hex(theme.tokens.codeText) })],
      shading: { type: ShadingType.CLEAR, color: "auto", fill: hex(theme.tokens.codeBackground) },
      spacing: { before: 160, after: 160 },
      wordWrap: true,
    }));
    codeLines = [];
  }

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (/^```/.test(line.trim())) {
      if (inCode) addCodeBlock();
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }

    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) {
      const levels = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3, HeadingLevel.HEADING_4, HeadingLevel.HEADING_5, HeadingLevel.HEADING_6];
      children.push(new Paragraph({
        text: cleanInlineMarkdown(heading[2]),
        heading: levels[heading[1].length - 1],
        spacing: { before: 260, after: 120 },
      }));
      continue;
    }

    if (/^\|.+\|\s*$/.test(line) && index + 1 < lines.length && /^\|?\s*:?-+/.test(lines[index + 1])) {
      const tableLines = [line];
      index += 2;
      while (index < lines.length && /^\|.+\|\s*$/.test(lines[index])) {
        tableLines.push(lines[index]);
        index += 1;
      }
      index -= 1;
      const tableCells = tableLines.map((tableLine) => tableLine
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((cell) => cleanInlineMarkdown(cell)));
      const columnCount = Math.max(1, ...tableCells.map((row) => row.length));
      const baseColumnWidth = Math.floor(contentWidth / columnCount);
      const columnWidths = Array.from({ length: columnCount }, (_, columnIndex) => (
        columnIndex === columnCount - 1
          ? contentWidth - (baseColumnWidth * (columnCount - 1))
          : baseColumnWidth
      ));
      const rows = tableCells.map((cells, rowIndex) => new TableRow({
        tableHeader: rowIndex === 0,
        children: Array.from({ length: columnCount }, (_, columnIndex) => new TableCell({
          width: { size: columnWidths[columnIndex], type: WidthType.DXA },
          margins: { top: 100, bottom: 100, left: 120, right: 120, marginUnitType: WidthType.DXA },
          verticalAlign: VerticalAlignTable.CENTER,
          children: [new Paragraph({
            children: [new TextRun({ text: cells[columnIndex] ?? "", bold: rowIndex === 0 })],
            wordWrap: true,
            spacing: { before: 0, after: 0, line: 276 },
          })],
          shading: rowIndex === 0 ? { type: ShadingType.CLEAR, color: "auto", fill: hex(theme.tokens.soft) } : undefined,
        })),
      }));
      children.push(new Table({
        width: { size: contentWidth, type: WidthType.DXA },
        columnWidths,
        layout: TableLayoutType.FIXED,
        margins: { top: 100, bottom: 100, left: 120, right: 120, marginUnitType: WidthType.DXA },
        rows,
        borders: {
          top: { style: BorderStyle.SINGLE, size: 2, color: hex(theme.tokens.line) },
          bottom: { style: BorderStyle.SINGLE, size: 2, color: hex(theme.tokens.line) },
          left: { style: BorderStyle.SINGLE, size: 2, color: hex(theme.tokens.line) },
          right: { style: BorderStyle.SINGLE, size: 2, color: hex(theme.tokens.line) },
          insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: hex(theme.tokens.line) },
          insideVertical: { style: BorderStyle.SINGLE, size: 1, color: hex(theme.tokens.line) },
        },
      }));
      continue;
    }

    const unordered = /^\s*[-*+]\s+(.+)$/.exec(line);
    const ordered = /^\s*\d+[.)]\s+(.+)$/.exec(line);
    if (unordered || ordered) {
      children.push(new Paragraph({
        text: cleanInlineMarkdown((unordered ?? ordered)?.[1] ?? ""),
        bullet: unordered ? { level: 0 } : undefined,
        numbering: ordered ? { reference: "docview-numbering", level: 0 } : undefined,
      }));
      continue;
    }

    const quote = /^>\s?(.*)$/.exec(line);
    if (quote) {
      children.push(new Paragraph({
        children: [new TextRun({ text: cleanInlineMarkdown(quote[1]), italics: true, color: hex(theme.tokens.muted) })],
        indent: { left: 420 },
        border: { left: { style: BorderStyle.SINGLE, size: 18, color: hex(theme.tokens.accent), space: 12 } },
      }));
      continue;
    }

    if (/!\[[^\]]*\]\(data:image\//.test(line)) {
      children.push(new Paragraph({ text: `[Imagem incorporada: ${cleanInlineMarkdown(line) || "sem descrição"}]` }));
      continue;
    }

    children.push(new Paragraph({
      children: [new TextRun({ text: cleanInlineMarkdown(line), color: hex(theme.tokens.ink) })],
      spacing: { after: line.trim() ? 100 : 20, line: 320 },
    }));
  }
  addCodeBlock();

  const footerRuns = [new TextRun(settings.footerText || title)];
  if (settings.showPageNumbers) {
    footerRuns.push(new TextRun("  •  "), new TextRun({ children: [PageNumber.CURRENT] }));
  }

  const document = new Document({
    numbering: {
      config: [{ reference: "docview-numbering", levels: [{ level: 0, format: "decimal", text: "%1.", alignment: AlignmentType.START }] }],
    },
    styles: {
      default: { document: { run: { font: "Arial", size: 22, color: hex(theme.tokens.ink) } } },
      paragraphStyles: [{
        id: "Title",
        name: "Title",
        basedOn: "Normal",
        next: "Normal",
        run: { size: 44, bold: true, color: hex(theme.tokens.heading) },
      }],
    },
    sections: [{
      properties: {
        page: {
          size: {
            width: pageSizes.width,
            height: pageSizes.height,
            orientation: landscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT,
          },
          margin: { top: marginTwips, bottom: marginTwips, left: marginTwips, right: marginTwips },
        },
      },
      headers: settings.showHeader ? {
        default: new Header({ children: [new Paragraph({ text: settings.headerText || title, alignment: AlignmentType.RIGHT })] }),
      } : undefined,
      footers: settings.showFooter || settings.showPageNumbers ? {
        default: new Footer({ children: [new Paragraph({ children: footerRuns, alignment: AlignmentType.CENTER })] }),
      } : undefined,
      children: settings.showCover
        ? [new Paragraph({ text: title, heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER }), ...children]
        : children,
    }],
  });

  return Packer.toBlob(document);
}
