import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://docview-markdown.leoporto.chatgpt.site"),
  title: "DocView — Visualizador e editor de Markdown",
  description: "Visualize, edite e transforme Markdown em documentos prontos para compartilhar.",
  openGraph: {
    title: "DocView — Markdown com a aparência certa",
    description: "Edite Markdown, escolha entre dez temas visuais e exporte em PDF, Word ou HTML.",
    images: [{ url: "/og.png", width: 1693, height: 929, alt: "DocView com editor, pré-visualização e temas visuais" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "DocView — Markdown com a aparência certa",
    description: "Edite Markdown, escolha entre dez temas visuais e exporte em PDF, Word ou HTML.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body></html>;
}
