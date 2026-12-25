"use client";

import { useEffect } from "react";
import "katex/dist/katex.min.css";

type AdvancedMarkdownProps = {
  container: HTMLElement | null;
  html: string;
};

let mermaidInitialized = false;

export function AdvancedMarkdownHydrator({ container, html }: AdvancedMarkdownProps) {
  useEffect(() => {
    if (!container) return;
    let cancelled = false;

    async function hydrate() {
      const mathNodes = Array.from(container.querySelectorAll<HTMLElement>("[data-math]"));
      if (mathNodes.length) {
        const { default: katex } = await import("katex");
        if (cancelled) return;
        for (const node of mathNodes) {
          try {
            const expression = decodeURIComponent(node.dataset.math ?? "");
            node.innerHTML = katex.renderToString(expression, {
              displayMode: node.dataset.display === "true",
              throwOnError: false,
              strict: "ignore",
              output: "htmlAndMathml",
            });
            node.classList.add("math-rendered");
          } catch {
            node.classList.add("advanced-render-error");
          }
        }
      }

      const diagramNodes = Array.from(container.querySelectorAll<HTMLElement>("pre > code.language-mermaid"));
      if (!diagramNodes.length) return;
      const { default: mermaid } = await import("mermaid");
      if (!mermaidInitialized) {
        mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "neutral", suppressErrorRendering: true });
        mermaidInitialized = true;
      }
      for (let index = 0; index < diagramNodes.length; index += 1) {
        if (cancelled) return;
        const code = diagramNodes[index];
        const host = code.parentElement;
        if (!host) continue;
        try {
          const source = code.textContent ?? "";
          const { svg } = await mermaid.render(`docview-diagram-${Date.now()}-${index}`, source);
          if (cancelled) return;
          host.innerHTML = svg;
          host.classList.add("mermaid-rendered");
          host.setAttribute("aria-label", "Diagrama Mermaid");
        } catch {
          if (cancelled) return;
          const message = document.createElement("strong");
          message.textContent = "Não foi possível renderizar este diagrama.";
          const fallback = document.createElement("code");
          fallback.textContent = code.textContent ?? "";
          host.replaceChildren(message, fallback);
          host.classList.add("advanced-render-error");
        }
      }
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [container, html]);

  return null;
}
