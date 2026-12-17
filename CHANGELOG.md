# Histórico de alterações

## Graduação na Fatec Cotia

- O primeiro item da formação passa a mostrar o nome oficial do curso, "Tecnólogo em Desenvolvimento de Software Multiplataforma", com "Superior Tecnólogo · Fatec Cotia · 2024 – 2026 · Concluído" (traduzido em inglês e espanhol).
- Itens de `education` aceitam o campo opcional `topics`, uma lista de tecnologias e disciplinas exibida como etiquetas abaixo do item (estilos `education__topics` e `education__topic` em `app/globals.css`). A graduação lista 21 itens da grade, como Java, C, React, Android com Kotlin, SQL, testes, métodos ágeis, CI/CD, nuvem, CentOS e IIS.
- Nova chave de idioma `educationTopics`, usada como rótulo acessível da lista.

## Ícone e título da guia

- Novo ícone da guia: uma pasta de portfólio com o símbolo `</>`, em branco sobre o fundo escuro do site. Arquivos `app/icon.svg` (navegadores atuais), `app/favicon.ico` (16, 32 e 48 px) e `app/apple-icon.png` (180 px, tela inicial do iOS), incluídos automaticamente pelo Next.js. Créditos em `ASSETS.md`.
- O título da guia passa a ser "Portfólio - João Paulo" na Home (inglês: "Portfolio - João Paulo"; espanhol: "Portafolio - João Paulo"). As páginas internas usam "página · Portfólio - João Paulo", como "Projetos · Portfólio - João Paulo".
- A chave de idioma `meta` passa a ter apenas `title`, substituindo `name` e `role`.

## Contribuições open-source

- Nova pasta `contributions/`, com um JSON por pull request (título, número, link, status, data, descrição traduzida, repositório e fork opcional), lida no build como `courses/`. Dois PRs cadastrados no GNS3/gns3-gui: #3865 (incorporado) e #3859 (rascunho). Ícone do GNS3 em `public/images/contributions/gns3.png`, tirado do próprio repositório (créditos em `ASSETS.md`).
- Novo componente `Contributions` (`components/contributions.tsx`), exibido como seção "05 / Open source" da Home, depois da formação. Linhas compactas em vez de cartões: repositório, número, data e status de um lado; título, descrição e links (PR, repositório, fork) do outro. Campo opcional `icon` com o ícone do projeto, ao lado do nome do repositório; sem ele, aparece a inicial do repositório. O título mostra a quantidade de PRs e quantos foram incorporados, com singular e plural por idioma.
- Validação em `lib/validation.mjs` (`validateContribution`, `validateContributionTranslations`): links HTTPS, PR dentro do repositório e terminando com o próprio número, status e data válidos e descrição traduzida. Usada pelo build, por `scripts/validate.mjs` e pelos testes em `tests/contributions.test.mjs`.
- Estilos BEM `contributions__*` e `contribution__*` em `app/globals.css`; as variantes de status ficam escritas por extenso no componente para o Tailwind não removê-las.
- Novas chaves de idioma `contributionsLabel`, `contributionsTitle`, `contributionsBody` e `contributions`.

## Título das páginas

- O título da guia do navegador deixou de repetir o descritor do cabeçalho ("João Paulo de Amorim Silva · PORTFÓLIO / DESENVOLVIMENTO") em todas as páginas.
- Home: "João Paulo · Desenvolvedor de Software" (inglês: "Software Developer"; espanhol: "Desarrollador de Software").
- Páginas internas têm título próprio, completado pelo template: "Sobre · João Paulo", "Projetos · João Paulo", "Contato · João Paulo" e, nos detalhes, o nome traduzido do projeto ("TextForge · João Paulo"). Vale também para os endereços sem prefixo de idioma.
- Nova chave de idioma `meta` (`name` e `role`), usada apenas no título. Novo auxiliar `projectTitle` em `lib/content.ts`.
- O layout raiz usa um título simples, sem template, para não repetir o nome na Home; ele cobre a página 404.

## Cursos

- Nova pasta `courses/`, com um JSON por curso (nome, link, plataforma, instrutor, duração em horas, idioma, status e ilustração), lida no build como `certifications/`. Dez cursos da Udemy cadastrados.
- Novo componente `Courses` (`components/courses.tsx`), exibido na seção de formação da Home, entre a lista de formação e as certificações. O título mostra a quantidade de cursos e o total de horas, formatado no padrão de cada idioma.
- Cartões retangulares com ilustração colorida, plataforma, nome e duração. No hover ou no foco do teclado, um overlay cobre o cartão com instrutor, duração, idioma, plataforma, status e o botão "Ver curso" (nova guia). Em telas sem hover, as informações ficam visíveis abaixo do nome.
- Dez ilustrações vetoriais originais em `public/images/courses/`, uma por assunto (terminal Linux, topologia de rede, rotas REST e MVC, containers e cluster, grid do Bootstrap, aninhamento SCSS, árvore de componentes React, tipos TypeScript, event loop JavaScript e classes utilitárias do Tailwind). Sem fotos ou marcas de terceiros; créditos em `ASSETS.md`.
- Validação em `lib/validation.mjs` (`validateCourse`, `validateCourseAssets`), usada pelo build, por `scripts/validate.mjs` e pelos testes em `tests/courses.test.mjs`.
- Estilos BEM `courses`, `courses__heading`, `courses__summary`, `courses__list`, `course` e seus elementos em `app/globals.css`.
- Novas chaves de idioma em `courses`.

## Visualizador de mídia na galeria

- Novo componente cliente `MediaGallery` (`components/media-viewer.tsx`): clicar numa imagem da galeria (ou no botão "Ampliar" de um vídeo) abre a mídia em tela cheia, com fundo escuro e botão "X" no canto superior esquerdo.
- Abaixo da mídia, uma faixa de miniaturas lista todas as imagens e vídeos do projeto; a troca acontece apenas ao clicar numa miniatura (sem rotação automática). Um contador mostra a posição atual.
- Usa o elemento nativo `<dialog>`: Esc fecha, o foco fica preso no visualizador e volta ao item clicado ao fechar. Clicar na área escura ao redor da mídia também fecha, e a página de fundo não rola enquanto o visualizador está aberto.
- Trocar de mídia ou fechar o visualizador interrompe o vídeo em reprodução.
- `components/gallery.tsx` continua no servidor: resolve endereços e traduz legendas antes de entregá-los ao componente cliente.
- Novas chaves de idioma: `galleryViewer`, `galleryClose`, `galleryThumbnails`, `galleryExpand`.
- Setas laterais quadradas (anterior/próxima) e teclas ← → do teclado também trocam a mídia, voltando ao início após a última. Com um vídeo focado, as setas do teclado continuam avançando o vídeo. Novas chaves: `galleryPrevious`, `galleryNext`.
- Barra de rolagem das miniaturas fina, quadrada e monocromática (`scrollbar-width`/`scrollbar-color` e `::-webkit-scrollbar`).
- `test:media-export` voltou a passar: as legendas das imagens agora são `<span>` dentro de botões, e o teste também confere os botões que abrem o visualizador e o `<dialog>`.
- README: a seção de mídias descreve o visualizador, as setas, o teclado e o fechamento.

## Textforge em destaque

- `projects/textforge.json` ganhou 21 capturas e 4 vídeos gravados com VHS em `public/assets/textforge/`: CLI, linguagem, relatórios de erro, `tryi`, depuração, watchers, bytecode, modos de leitura, biblioteca Rust, bindings de Python e Node.js, o jogo `txfg`, testes, histórico de commits e documentação.
- Textos de descrição, conquistas e desafios reescritos nos três idiomas, com legendas para todas as mídias.
- Novo campo opcional `story` nos projetos: uma lista de seções (título e corpo, ambos chaves de tradução) exibida pelo componente `ProjectStory` (`components/project-story.tsx`) abaixo dos resultados, com o título "Trajetória" (chave `story`). Validado em `lib/validation.mjs` e coberto por testes em `tests/content.test.mjs`.
- Estilos BEM `story`, `story__title`, `story__section`, `story__heading` e `story__paragraph` em `app/globals.css`.

## Certificações

- Nova pasta `certifications/`, com um JSON por certificação, lida no build como `projects/`.
- O resultado tem um `type`: `score` (pontuação com partes opcionais), `pass_fail` (aprovação, opcionalmente por exame) ou `none` (em preparação ou planejada). Em TypeScript é uma união discriminada.
- Novo componente `Certifications` (`components/certifications.tsx`), exibido no fim da seção de formação da Home. Cartões retangulares com emissor, data localizada, status, resultado e botão "Verificar resultado" quando há `verification_url`.
- Validação em `lib/validation.mjs` (`validateCertification`, `validateCertificationTranslations`), usada pelo build, por `scripts/validate.mjs` e pelos testes em `tests/certifications.test.mjs`.
- Novas chaves de idioma em `certifications`.

## Links externos em nova guia

- Novo componente `ExternalLink` (`components/external-link.tsx`): links para fora do portfólio abrem em nova guia com `rel="noopener noreferrer"` e um aviso oculto para leitores de tela (chave de idioma `newTab`).
- Aplicado em "Código no GitHub", "Acessar projeto", contatos, crédito da foto da Home, GitHub do rodapé e link alternativo dos vídeos.
- Links `mailto:` e `tel:` continuam abrindo no aplicativo correspondente, sem nova guia.

## Erros 500 no servidor de desenvolvimento

- `next.config.ts` aplica `output: "export"` apenas fora do `next dev`. No modo de exportação, o servidor de desenvolvimento respondia endereços inexistentes (`/home/`, `/favicon.ico`) com erro 500 em vez de 404.
- `scripts/check-node.mjs` interrompe `dev` e `build` em versões do Node.js fora de 22 a 26. No Node.js 27, os cabeçalhos das requisições não têm `hasOwnProperty`, que o Next.js 16 usa, e toda página retorna 500.
- `engines` passou a `>=22.0.0 <27.0.0`; `.nvmrc` indica a versão 24.

## Português como idioma padrão

- Endereços sem prefixo de idioma (`/about/`, `/projects/`, `/contact/`, `/projects/<slug>/`) deixavam de existir e retornavam erro 500 no modo `dev`; agora exibem as páginas em português.
- As rotas ficam no grupo `app/(default)/`, que reaproveita as páginas de `app/[language]/`. A antiga `app/page.tsx` passou para esse grupo.
- O cabeçalho reconhece essas rotas: destaca o item atual do menu e mantém a página ao trocar de idioma.
- `SiteFrame` (`components/site-frame.tsx`) e `siteMetadata` (`lib/content.ts`) concentram a moldura e os metadados compartilhados pelas duas árvores de rotas.

## Galeria na página de detalhes

- Nova seção Galeria (`components/gallery.tsx`): imagens num grid de quadros 16:9 fixos, com legenda revelada no hover ou foco do teclado e sempre visível em telas de toque.
- Vídeos agora são reproduzidos num `<video controls>` com tema escuro, em vez de links.
- `video_links[].link` passa a aceitar o nome de um arquivo em `public/assets/` ou uma URL HTTPS de arquivo de vídeo (`mp4`, `webm`, `ogv`, `ogg`). Caminhos iniciados por `/` e links de páginas são recusados; a validação também confere se o arquivo existe.
- Novas chaves de idioma: `images`, `videoFallback`; `gallery` e `video` tiveram os textos ajustados.
- `projects/colour.json` passou a usar chaves de tradução, com textos em português, inglês e espanhol.

## Pasta de assets para imagens

- Nova pasta `public/assets/` para as imagens dos projetos.
- `image_links[].link` aceita apenas o nome do arquivo (com subpastas opcionais); o caminho completo é montado como `/assets/<nome>` com o prefixo do GitHub Pages.
- URLs HTTPS e Data URLs raster continuam aceitas. Caminhos iniciados por `/` deixam de ser aceitos em `image_links`; `illustration_link` e `video_links` não mudam.
- O build e o modo `dev` falham quando o arquivo referenciado não existe.
- `mediaUrl` foi movido de `lib/content.ts` para `lib/media.ts`, que pode ser importado por componentes cliente.

Validação: testes unitários de nomes, caminhos e existência de arquivos, exportação com imagem em subpasta e nome com espaço, TypeScript, build com prefixo e integridade dos links exportados.

## Limpeza editorial

- Comentários descrevem o comportamento do código, sem referências à solicitação de desenvolvimento.
- A documentação descreve a configuração e o uso do projeto.
- Seções de desafios sem conteúdo são omitidas, sem mensagens de preenchimento.
- Galerias vazias apresentam um estado neutro, sem promessas de conteúdo futuro.

Validação: contratos de conteúdo, testes de validação e TypeScript.

## Mídias com descrição

Mudança incompatível no contrato de `projects/*.json`:

- `image_links`: de `string[]` para `{ link: string; description: string }[]`.
- `video_link`: removido; substituído por `video_links`, também uma lista de objetos `{ link, description }`.
- `description` referencia uma frase curta nos arquivos de idioma, permitindo tradução independente por asset.
- Imagens exibem a descrição como texto alternativo e legenda; cada vídeo tem seu próprio link descritivo.
- O cartão usa o `link` da primeira imagem. Ilustrações continuam como fallback.
- A validação de build e de desenvolvimento verifica todos os objetos e suas traduções.
- Os 12 JSONs existentes foram migrados. As listas vazias permanecem válidas.

Migração e exemplos completos: `README.md`, seção Projetos.

Validação: testes unitários do contrato, exportação com múltiplas mídias em ambiente temporário, TypeScript, build estático e integridade dos links exportados.
