# DocView — temas visuais para Markdown

## Objetivo

Permitir que a pessoa escolha a apresentação visual do documento Markdown sem alterar seu conteúdo, mantendo a mesma aparência na pré-visualização e nas exportações.

## Requisitos

- `REQ-001` Exibir uma seção “Aparência do documento” antes dos painéis de edição e pré-visualização.
- `REQ-002` Disponibilizar exatamente dez temas: Brasil Cívico, Serviço Claro, Azul Federal, Amazônia Pública, Atlântico, Caderno, Aurora, Cobalto, Terracota e Neo Brasil.
- `REQ-003` Cada opção deve mostrar uma miniatura, o nome e três cores representativas.
- `REQ-004` A seleção deve atualizar imediatamente a tipografia, cores, superfícies, títulos, links, citações, tabelas e blocos de código da pré-visualização.
- `REQ-005` A seleção deve ser persistida somente no dispositivo e restaurada em uma nova visita.
- `REQ-006` PDF, Word, HTML e impressão devem refletir o tema selecionado.
- `REQ-007` O seletor deve funcionar com teclado, expor o estado selecionado e manter contraste/foco visível.
- `REQ-008` A seção deve se adaptar a telas menores sem causar rolagem horizontal na página.
- `REQ-009` Código inline deve permanecer na linha-base do texto, usando apenas tipografia e cor do tema, sem fundo ou borda.
- `REQ-010` A importação deve detectar UTF-8, UTF-8 com BOM, UTF-16 LE/BE e Windows-1252, normalizando o conteúdo para Unicode antes da renderização.
- `REQ-011` Mojibake comum de UTF-8, como `Ã©` no lugar de `é`, deve ser reparado automaticamente somente quando a transformação reduzir sinais objetivos de corrupção.
- `REQ-012` Após importar, a interface deve informar a codificação detectada e se houve ajuste automático.

## Critérios de aceite

1. Ao selecionar “Cobalto”, o documento fica escuro, a opção recebe estado selecionado e a preferência permanece após recarregar.
2. Ao selecionar um tema editorial, títulos e corpo assumem a família tipográfica prevista sem alterar o Markdown.
3. O HTML exportado contém as cores e fontes do tema ativo.
4. A geração do PDF usa a cor de página do tema ativo.
5. Todas as dez opções podem ser alcançadas e ativadas por teclado.
6. Em viewport móvel, os cartões reorganizam-se e editor/prévia continuam utilizáveis.
7. Trechos envoltos em crases simples não criam caixas nem alteram a altura visual da linha.
8. Arquivos equivalentes em UTF-8, UTF-16 LE/BE e Windows-1252 produzem o mesmo texto legível na pré-visualização.
9. Um arquivo UTF-8 já correto não sofre alteração destrutiva.

## Fora de escopo

- Criação de temas personalizados.
- Sincronização de preferências entre dispositivos.
- Alteração do conteúdo Markdown ao trocar de tema.
