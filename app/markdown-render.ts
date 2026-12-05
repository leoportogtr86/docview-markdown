import { marked } from "marked";

const MARKDOWN_OPTIONS = {
  gfm: true,
  breaks: false,
} as const;

export function renderMarkdown(markdown: string) {
  return String(marked.parse(markdown, MARKDOWN_OPTIONS));
}
