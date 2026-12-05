# DocView — desenho do espaço documental completo

## Princípios

1. Local-first e reversível: conteúdo e imagens permanecem no dispositivo.
2. Pipeline único: prévia e exportações partem do mesmo Markdown e preferências.
3. Carregamento sob demanda: DOCX, Mermaid e fórmulas não entram no carregamento inicial.
4. Estado versionado: rascunho e histórico possuem esquema explícito e migração tolerante.
5. Degradação segura: um recurso avançado inválido mostra um aviso localizado.

## Componentes

- `workspace-storage.ts`: rascunho, preferências, versões, limites e migração.
- `markdown-workspace.ts`: sumário, âncoras, diagnóstico, modelos e extensões leves.
- `advanced-markdown.tsx`: hidratação assíncrona de Mermaid e fórmulas.
- `document-controls.tsx`: painéis de sumário, modelos, página, qualidade, tema e histórico.
- `docx-export.ts`: conversão sob demanda do Markdown para OOXML.
- `page.tsx`: orquestra editor, prévia e exportações sem concentrar regras de domínio.

## Persistência

Um registro `docview:workspace:v2` mantém rascunho e preferências. O histórico usa `docview:versions:v1`, limitado a 20 entradas e com snapshots automáticos espaçados. Falhas de quota exibem aviso sem interromper a edição.

## Renderização avançada

Antes do `marked`, um pré-processador transforma notas de rodapé, alertas e fórmulas em marcadores seguros. Blocos Mermaid permanecem identificáveis. Após a sanitização, componentes assíncronos renderizam apenas os marcadores existentes. HTML e PDF clonam o resultado já hidratado.

## Prévia de páginas

A prévia usa as dimensões físicas do papel como proporção, aplica margens visualmente e sobrepõe guias calculadas. A estimativa usa altura rolável versus altura útil; o PDF continua sendo a referência final de paginação.

## DOCX

A exportação percorre tokens do `marked` e cria parágrafos, títulos, listas, tabelas, citações e código com o pacote `docx`. Cabeçalho, rodapé, paginação e dimensões seguem as configurações de página.

## Testes

- Unidade: storage, sumário, âncoras, diagnósticos, modelos e pré-processamento.
- Integração estática: presença dos fluxos e carregamento dinâmico.
- Build: compatibilidade vinext/Cloudflare.
- Navegador: restauração local, painel de ferramentas, modelo, tema, histórico, responsividade e console.
