# Portfólio · João Paulo

Portfólio estático em **Next.js 16 + React 19 + TypeScript + Tailwind CSS 3**. Os estilos usam classes BEM e diretivas `@apply`. O build usa o Webpack integrado ao Next.js.

## Executar

Use Node.js LTS de 22 a 26 e npm (o arquivo `.nvmrc` indica a 24 para quem usa `nvm`). O Node.js 27 não é compatível com o Next.js 16: toda requisição falha com `headers.hasOwnProperty is not a function`. Por isso, `npm run dev` e `npm run build` verificam a versão antes de começar e param com uma mensagem clara fora dessa faixa.

```sh
npm ci
npm run dev
```

Abra `http://localhost:3000/pt-BR/`. Há cinco tipos de página em português, inglês e espanhol: início, sobre, contatos, índice de projetos e detalhes. O português é o idioma padrão: endereços sem prefixo de idioma (`/`, `/about/`, `/projects/`, `/contact/` e `/projects/<slug>/`) exibem as páginas em português. Elas ficam em `app/(default)/`, um grupo de rotas que reaproveita as páginas de `app/[language]/` e não acrescenta segmento à URL.

## Reconstruir após editar JSON

```sh
npm run rebuild
npm run preview
```

`rebuild` valida conteúdo e gera todo o site em `out/`. Não é necessário modificar código para editar textos ou cadastrar projetos. O modo `dev` é adequado ao desenvolvimento; após alterações em arquivos lidos do disco, atualize a página. Ele roda sem a exportação estática, para que endereços inexistentes mostrem a página 404 em vez de erro 500; o `build` continua aplicando todas as regras da exportação. No site publicado, as alterações só aparecem depois de um novo build/deploy.

## Projetos

Cada arquivo `projects/*.json` define exatamente um projeto. Copie um existente e escolha um `slug` único com letras minúsculas, números e hífens. `Primary` entra nos destaques; `Secondary` entra no grid Metro. Ambos aparecem no índice com busca e filtros.

```json
{
  "slug": "meu-projeto",
  "type": "Secondary",
  "project_name": "projects.meu-projeto.project_name",
  "description": "projects.meu-projeto.description",
  "technologies": ["Rust"],
  "image_links": [
    {
      "link": "meu-projeto/tela-inicial.png",
      "description": "projects.meu-projeto.media.overview"
    }
  ],
  "video_links": [
    {
      "link": "meu-projeto/demonstracao.mp4",
      "description": "projects.meu-projeto.media.demo"
    }
  ],
  "github_repo": "https://github.com/redlintles/meu-projeto",
  "successes": "projects.meu-projeto.successes",
  "project_link": "",
  "failures": "projects.meu-projeto.failures"
}
```

Os campos textuais contêm **chaves de tradução** resolvidas em `locale/{language}.json`. Acrescente a entrada correspondente em `projects` nos três arquivos de idioma:

```json
"meu-projeto": {
  "project_name": "Meu projeto",
  "description": "Descrição do projeto.",
  "successes": "Resultados e aprendizados do projeto.",
  "failures": "",
  "media": {
    "overview": "Visão geral do processamento de texto.",
    "demo": "Demonstração de um pipeline."
  }
}
```

Não adicione comentários ou vírgulas finais aos JSONs. `project_link` pode estar ausente ou vazio; nesse caso, a página informa que o projeto não está publicado. O link do Textforge aponta para sua biblioteca no crates.io. `video_links` contém links para vídeos locais ou externos, sem embeds de terceiros. As duas listas de mídia são obrigatórias; use `[]` quando não houver assets.

### Imagens e Base64

Cada item de `image_links` e `video_links` é um objeto com:

- `link`: endereço do asset.
- `description`: chave de tradução com uma frase curta sobre o asset, no namespace `projects.<slug>`.

As descrições devem existir e ser não vazias nos três arquivos de idioma. Na página de detalhes, a seção **Galeria** mostra as imagens num grid de quadros 16:9 de tamanho fixo (a imagem é ajustada sem cortes); a descrição traduzida é o `alt` e aparece como legenda no hover ou foco do teclado, e fica sempre visível em telas de toque. Os vídeos aparecem abaixo, com controles nativos em tema escuro e a descrição como legenda. A primeira imagem ilustra o cartão. Links locais recebem automaticamente o prefixo do GitHub Pages.

Clicar numa imagem (ou no botão **Ampliar** de um vídeo) abre o visualizador em tela cheia (`components/media-viewer.tsx`), com fundo escuro, botão de fechar no canto superior esquerdo, contador de posição e uma faixa de miniaturas com todas as imagens e vídeos do projeto, nessa ordem. A mídia nunca troca sozinha: troca pelas miniaturas, pelas setas laterais ou pelas teclas ← e → do teclado, voltando ao início depois da última. Com um vídeo focado, as teclas de seta continuam controlando o vídeo. Esc, o botão de fechar ou um clique na área escura fecham o visualizador; trocar de mídia ou fechar interrompe o vídeo em reprodução. O visualizador usa o elemento nativo `<dialog>`, que prende o foco do teclado enquanto aberto e o devolve ao item clicado ao fechar.

Imagens aceitam três formatos:

- **Nome de arquivo** (recomendado): coloque a imagem em `public/assets/` e escreva no JSON só o nome, como `tela.png`. Subpastas são permitidas para organizar, como `meu-projeto/tela.png`. O projeto junta o nome com `/assets/` e acrescenta o prefixo do GitHub Pages. Espaços e acentos são aceitos. Extensões válidas: `png`, `jpg`, `jpeg`, `webp`, `gif`, `avif` e `svg`.
- **URL HTTPS** externa, usada sem alteração.
- **Data URL raster** completa, como `data:image/png;base64,...`.

Caminhos iniciados por `/`, `..` e barras invertidas são recusados em `image_links`. O build e o modo `dev` falham, indicando o campo, quando um nome de arquivo não existe em `public/assets/`. SVG em Data URL é recusado. Vídeos são exibidos num player nativo (`<video controls>`), então o link precisa ser um arquivo de vídeo: um nome de arquivo em `public/assets/` (como `meu-projeto/demo.mp4`) ou uma URL HTTPS terminada em `.mp4`, `.webm`, `.ogv` ou `.ogg`. Links de páginas, como YouTube, e Data URLs de vídeo são recusados. Prefira MP4 com H.264 e AAC, que todos os navegadores reproduzem. Projetos sem imagens usam `illustration_link`, quando configurado. Sem imagens ou ilustração, a galeria exibe um estado vazio.

### Trajetória (opcional)

Projetos maiores podem contar sua história na página de detalhes. O campo opcional `story` é uma lista de seções, cada uma com duas chaves de tradução, e aparece abaixo de "Conquistas" e "Desafios", com o título "Trajetória":

```json
"story": [
  {
    "title": "projects.meu-projeto.story.origem.title",
    "body": "projects.meu-projeto.story.origem.body"
  }
]
```

Os textos ficam em `projects.<slug>.story` nos três idiomas e não podem ficar vazios. Uma linha em branco (`\n\n`) no `body` começa um novo parágrafo. Sem `story`, a seção não aparece. O Textforge (`projects/textforge.json`) é o exemplo completo.

### Migração do formato anterior

Esta mudança altera o contrato dos JSONs. Os 12 projetos incluídos já estão migrados.

1. Troque cada string em `image_links` por `{ "link": "...", "description": "projects.<slug>.media.<identificador>" }`.
2. Substitua `video_link` por `video_links`. Um vídeo passa a ser uma lista com um objeto; um valor vazio passa a `[]`.
3. Adicione as descrições nas traduções de português, inglês e espanhol.
4. Remova o campo antigo `video_link` e execute `npm run rebuild`.

A validação rejeita o campo antigo, listas de strings, objetos incompletos, links inválidos e traduções ausentes ou vazias, indicando o campo a corrigir.

Base64 aumenta o tamanho do HTML e dos dados enviados ao navegador. Prefira imagens comprimidas quando possível. A foto genérica da Home fica localmente em `public/images/workspace.jpg`; sua fonte e licença estão em `locale/site.json` e `ASSETS.md`.

## Certificações

Cada arquivo `certifications/*.json` define uma certificação, exibida na seção de formação da Home, abaixo dos cursos. Sem arquivos (ou sem a pasta), o bloco não aparece.

```json
{
  "slug": "toeic-listening-reading",
  "name": "TOEIC Listening & Reading",
  "issuer": "ETS",
  "status": "obtained",
  "date": "2026-11-16",
  "result": {
    "type": "score",
    "value": 835,
    "max": 990,
    "items": [
      { "label": "Listening", "value": 460, "max": 495 },
      { "label": "Reading", "value": 375, "max": 495 }
    ]
  },
  "verification_url": ""
}
```

- `name` e `issuer` são nomes oficiais e aparecem iguais nos três idiomas.
- `status`: `obtained`, `in_progress` ou `planned`. Só `obtained` tem resultado e exige `date` (`AAAA-MM-DD`).
- `result.type` define o formato do resultado:
  - `score`: `value` e `max`; cada item de `items` tem `value` e `max`.
  - `pass_fail`: `passed` (`true`/`false`); cada item tem `passed`. Exemplo: LPIC-1 com os exames 101 e 102.
  - `none`: sem resultado, para certificações em preparação ou planejadas.
- `items` é opcional. Cada item usa `label` (nome oficial, como um código de exame) ou `label_key` (chave traduzida em `certifications.items.` nos três arquivos de idioma), nunca os dois.
- `verification_url`: página HTTPS pública onde terceiros conferem o resultado. Vazio ou ausente, o botão "Verificar resultado" não aparece.

O build falha com uma mensagem indicando o campo quando o JSON tem formato inválido, nota fora do intervalo, data inexistente ou status incompatível com o resultado. Outros formatos de resultado (por exemplo, níveis A1–C2) exigem um novo `type` em `lib/validation.mjs`, `lib/content.ts` e `components/certifications.tsx`.

## Cursos

Cada arquivo `courses/*.json` define um curso, exibido na seção de formação da Home, entre a lista de formação e as certificações. Sem arquivos (ou sem a pasta), o bloco não aparece.

```json
{
  "slug": "nodejs-complete-guide",
  "name": "NodeJS - The Complete Guide (MVC, REST APIs, GraphQL, Deno)",
  "url": "https://www.udemy.com/course/nodejs-the-complete-guide",
  "platform": "Udemy",
  "instructor": "Maximilian Schwarzmüller",
  "duration_hours": 40.5,
  "language": "en",
  "status": "completed",
  "image": "/images/courses/nodejs.svg"
}
```

- `name`, `platform` e `instructor` são nomes oficiais e aparecem iguais nos três idiomas.
- `url`: página HTTPS do curso, aberta em nova guia pelo botão "Ver curso".
- `duration_hours`: número positivo; decimais usam ponto no JSON (`42.5`) e aparecem no formato de cada idioma ("42,5 h" em português).
- `language`: idioma em que o curso é ministrado: `pt-BR`, `en` ou `es`. O nome exibido vem de `courses.languages` nos arquivos de idioma.
- `status`: `completed` ou `in_progress`.
- `image`: caminho de uma imagem dentro de `public/`, começando com `/`. As ilustrações atuais ficam em `public/images/courses/` e mantêm as cores, em contraste com o restante da página.

Os cursos aparecem do mais longo para o mais curto (empate em ordem alfabética). O título do bloco mostra a quantidade de cursos e a soma das horas. Cada cartão exibe ilustração, plataforma, nome e duração; no hover ou no foco do teclado, um overlay cobre o cartão com instrutor, duração, idioma, plataforma, status e o botão do curso. Em telas de toque, essas informações ficam sempre visíveis abaixo do nome.

O build falha com uma mensagem indicando o campo quando o JSON tem link sem HTTPS, duração inválida, idioma ou status desconhecido, ou imagem inexistente. A validação fica em `lib/validation.mjs` (`validateCourse`, `validateCourseAssets`), usada pelo build, por `scripts/validate.mjs` e pelos testes em `tests/courses.test.mjs`.

## Contribuições open-source

Cada arquivo `contributions/*.json` define um pull request enviado a um projeto de terceiros, exibido na seção "05 / Open source" da Home, depois da formação. Sem arquivos (ou sem a pasta), a seção não aparece.

```json
{
  "slug": "gns3-gui-3865",
  "title": "Zoom towards the mouse cursor with Ctrl+wheel",
  "number": 3865,
  "url": "https://github.com/GNS3/gns3-gui/pull/3865",
  "status": "merged",
  "date": "2026-11-21",
  "description": "contributions.items.gns3-gui-3865",
  "repository": {
    "name": "GNS3/gns3-gui",
    "url": "https://github.com/GNS3/gns3-gui"
  },
  "icon": "/images/contributions/gns3.png",
  "fork_url": "https://github.com/redlintles/gns3-gui"
}
```

- `title`: título do PR como está no repositório; aparece igual nos três idiomas.
- `number` e `url`: número e página HTTPS do PR. O link precisa estar dentro de `repository.url` e terminar com o número (vale para GitHub `/pull/12` e GitLab `/-/merge_requests/12`).
- `status`: `open`, `draft`, `merged` ou `closed`. `merged` aparece em destaque (selo branco) e `draft` com borda tracejada.
- `date`: data de abertura do PR (`AAAA-MM-DD`). Os PRs aparecem do mais recente para o mais antigo.
- `description`: chave `contributions.items.<slug>` com o que o PR adiciona ao projeto, traduzida nos três arquivos de idioma.
- `repository`: nome exibido (normalmente `dono/repositório`) e link HTTPS do projeto.
- `icon`: opcional. Caminho de uma imagem dentro de `public/`, começando com `/`, exibida ao lado do nome do repositório. Os ícones ficam em `public/images/contributions/` e mantêm as cores. Sem `icon`, aparece a inicial do repositório num quadrado.
- `fork_url`: opcional. Vazio ou ausente, o link "Fork" não aparece.

Cada linha mostra ícone e repositório, número, data e status à esquerda; título (link para o PR), descrição e os links "Ver PR", "Repositório" e "Fork" à direita. O título da seção soma os PRs e quantos foram incorporados.

O build falha com uma mensagem indicando o campo quando o JSON tem link sem HTTPS, PR fora do repositório ou com número diferente, ícone inexistente, data inexistente, status desconhecido ou descrição sem tradução. A validação fica em `lib/validation.mjs` (`validateContribution`, `validateContributionTranslations`, `validateContributionAssets`), usada pelo build, por `scripts/validate.mjs` e pelos testes em `tests/contributions.test.mjs`.

## Textos e configurações

- `locale/pt-BR.json`, `locale/en.json`, `locale/es.json`: todos os textos traduzidos, biografia e qualificações.
- `meta.title` (nos arquivos de idioma): título da guia do navegador. A Home exibe "Portfólio - João Paulo" (inglês: "Portfolio - João Paulo"; espanhol: "Portafolio - João Paulo"); as demais páginas, "página · Portfólio - João Paulo".
- `app/icon.svg`, `app/favicon.ico` e `app/apple-icon.png`: ícone da guia (pasta de portfólio com `</>`), incluído automaticamente pelo Next.js em todas as páginas. O `.ico` cobre navegadores sem suporte a SVG e o PNG de 180 px serve à tela inicial do iOS. Ao alterar o SVG, gere os outros dois a partir dele.
- `locale/site.json`: contatos, notas das tecnologias e referência da fotografia.
- `projects/*.json`: projetos, tecnologias, mídias e links.
- `certifications/*.json`: certificações e seus resultados.
- `courses/*.json`: cursos, com link, instrutor, duração, idioma e ilustração.
- `contributions/*.json`: pull requests em projetos open-source de terceiros.
- `public/assets/`: imagens dos projetos, referenciadas pelo nome em `image_links`.
- `app/globals.css`: estilos BEM com `@apply`, responsividade, foco visível e redução de movimento.

As notas das tecnologias são autoavaliações. A tradução de `failures` pode ser uma string vazia: nesse caso, a seção de desafios é omitida. Os canais de contato são configurados em `locale/site.json`.

## GitHub Pages

O workflow `.github/workflows/deploy.yml` executa testes, build e verificação TypeScript em pushes para `main`. Em **Settings → Pages → Build and deployment**, escolha **GitHub Actions**. O nome do repositório configura automaticamente o prefixo da URL. Se sua branch principal tiver outro nome, altere o gatilho do workflow.

Para testar um prefixo localmente, use a mesma variável nos dois comandos:

```sh
NEXT_PUBLIC_BASE_PATH=/nome-do-repositorio npm run rebuild
NEXT_PUBLIC_BASE_PATH=/nome-do-repositorio npm run preview
```

Abra `http://localhost:3000/nome-do-repositorio/pt-BR/`. Imagens locais e navegação respeitam o prefixo. Para `redlintles.github.io`, o workflow usa prefixo vazio. Todas as rotas exportam `index.html` em diretórios, compatíveis com acesso direto e atualização no Pages. Não há servidor Node.js em produção, API, formulário ou serviço externo obrigatório.

## Verificações

```sh
npm test
npm run test:media-export
npm run build
npm run check
node scripts/verify-export.mjs
```

Os testes verificam contratos de entrada, esquemas de URL e resolução de traduções. `test:media-export` cria uma cópia temporária do projeto, adiciona múltiplas imagens e vídeos de teste e verifica o HTML real exportado nos três idiomas. Cobre legendas, textos alternativos, links de vídeo, os botões que abrem o visualizador de mídia, Base64, prioridade sobre a ilustração e caminhos do GitHub Pages. A cópia é removida ao final; os JSONs do portfólio não são alterados. O build valida slugs únicos, traduções e estrutura dos JSONs antes de gerar páginas. O TypeScript usa modo estrito. A navegação, os filtros, as tecnologias e o visualizador de mídia têm operação por teclado; os destaques mantêm ações visíveis em telas sem hover.

Se o build foi gerado com um prefixo, informe o mesmo `NEXT_PUBLIC_BASE_PATH` ao executar `scripts/verify-export.mjs`.

## Ilustrações de projetos sem interface

O campo opcional `illustration_link` aponta para uma imagem conceitual. Textforge, seus bindings, API PHP, scripts e templates Docker já incluem ilustrações vetoriais originais em `public/images/projects/`. Elas aparecem no cartão e nos detalhes, identificadas como imagens ilustrativas. Quando `image_links` contém capturas reais, elas têm prioridade e a ilustração deixa de aparecer. É possível trocar o caminho no JSON, inclusive por uma URL HTTPS ou Data URL raster.
