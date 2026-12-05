# DocView — espaço documental completo

## Objetivo

Transformar o DocView em um ambiente local-first para criar, revisar, personalizar e exportar documentos Markdown profissionais sem perder a simplicidade atual.

## Requisitos

- `REQ-201` Salvar automaticamente o conteúdo, nome e preferências no dispositivo, recuperando o último rascunho após uma recarga e permitindo apagá-lo.
- `REQ-202` Permitir baixar o conteúdo atual como arquivo Markdown UTF-8.
- `REQ-203` Oferecer formato de papel, orientação, margens, cabeçalho, rodapé, numeração e capa para prévia e exportações.
- `REQ-204` Gerar um sumário navegável a partir de H1–H6, com âncoras estáveis para títulos repetidos.
- `REQ-205` Exportar um arquivo `.docx` OOXML válido, incluindo estrutura básica, cabeçalho, rodapé e configurações de página.
- `REQ-206` Disponibilizar modelos locais de ofício, nota técnica, relatório, manual e ata, com confirmação antes de substituir conteúdo existente.
- `REQ-207` Exibir guias e estimativa de páginas na prévia, coerentes com papel, orientação e margens escolhidos.
- `REQ-208` Aceitar imagens por seleção e arrastar/soltar, inserindo-as no Markdown como dados locais e validando tipo e tamanho.
- `REQ-209` Diagnosticar hierarquia de títulos, links vazios, imagens sem descrição, títulos duplicados, linhas excessivas e blocos de código não fechados.
- `REQ-210` Renderizar listas de tarefas, notas de rodapé, alertas, fórmulas e diagramas Mermaid com falha isolada e segura.
- `REQ-211` Permitir criar um tema local com nome, cores e tipografia, reutilizado na prévia e exportações.
- `REQ-212` Manter versões locais nomeadas ou automáticas, permitindo restaurar e excluir versões.
- `REQ-213` Manter digitação responsiva, carregar recursos pesados somente quando usados e preservar sanitização do HTML.
- `REQ-214` Todos os novos controles devem funcionar por teclado, possuir nomes acessíveis e se adaptar a telas móveis.

## Critérios de aceite

1. Alterar o documento, recarregar a página e encontrar o rascunho, nome, tema e página restaurados.
2. Baixar `.md`, `.docx`, HTML e PDF sem substituir o conteúdo em edição.
3. Alterar papel, orientação e margens e observar atualização na prévia e exportação.
4. Selecionar um item do sumário e navegar até o título correspondente.
5. Aplicar cada modelo, inserir uma imagem local e receber diagnósticos acionáveis.
6. Renderizar checklist, nota de rodapé, alerta, fórmula e Mermaid sem quebrar o documento em caso de erro.
7. Criar um tema personalizado, salvar uma versão, modificar o texto e restaurar a versão.
8. Usar os fluxos essenciais em desktop e viewport móvel sem rolagem horizontal da página.

## Fora de escopo

- Sincronização em nuvem, colaboração em tempo real ou publicação pública de documentos.
- Upload permanente de imagens para servidor.
- Compatibilidade integral com todos os recursos do Microsoft Word.
