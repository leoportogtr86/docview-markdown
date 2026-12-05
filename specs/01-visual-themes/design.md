# Design — temas visuais

## Referência visual

Conceito gerado para o DocView: seção aberta em grade 5×2, com cartões compactos, miniatura de papel, paleta e marca de seleção. A hierarquia existente do produto permanece intacta.

## Arquitetura

- `document-themes.ts`: catálogo estático, tokens de cada tema, utilitários para CSS de prévia e exportação.
- `theme-selector.tsx`: seção acessível e reutilizável, sem estado próprio.
- `page.tsx`: mantém a seleção, persiste a preferência versionada e entrega o tema à prévia/exportação.
- `globals.css`: estilos estruturais do seletor e regras genéricas da página controladas por variáveis CSS.

## Decisões

- O Markdown e o HTML sanitizado permanecem independentes da aparência.
- A prévia recebe tokens por variáveis CSS; isso evita duplicar regras para dez temas.
- HTML e Word recebem CSS concreto no arquivo exportado para maior compatibilidade.
- PDF clona a prévia já tematizada e usa a cor de página ativa no renderizador.
- O tema atual do DocView torna-se “Brasil Cívico”, preservando a aparência padrão existente.
- A preferência usa a chave local versionada `docview:document-theme:v1`.
- Código inline é apresentado como texto monoespaçado colorido, sem caixa de fundo, borda, preenchimento ou deslocamento vertical; blocos cercados por três crases mantêm seu painel próprio.
- A leitura do arquivo opera sobre bytes (`arrayBuffer`) e passa por um detector isolado. BOM tem precedência; sem BOM, UTF-16 é reconhecido pela distribuição de bytes nulos e UTF-8 estrito compete com Windows-1252 por uma pontuação de corrupção textual.
- O reparo de mojibake reconstrói bytes Windows-1252 e só substitui o texto quando a nova decodificação UTF-8 reduz de forma mensurável sequências suspeitas, caracteres de substituição ou controles.

## Famílias visuais

- Institucional: Brasil Cívico, Serviço Claro, Azul Federal e Amazônia Pública.
- Editorial: Atlântico, Caderno e Terracota.
- Expressiva: Aurora, Cobalto e Neo Brasil.

## Riscos e mitigação

- Compatibilidade limitada de CSS no Word: exportar valores resolvidos, sem depender de variáveis CSS.
- Fundo escuro no PDF: informar explicitamente a cor ao `html2canvas`.
- Preferência antiga inválida: validar o ID salvo contra o catálogo e voltar ao padrão.
- Grade densa em telas pequenas: reduzir colunas progressivamente e manter cartões legíveis.
- Falso positivo de encoding: dar prioridade a BOM/UTF-8 válido e exigir melhora objetiva antes de reparar mojibake.
