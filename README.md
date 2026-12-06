# Meu hub de links — versão 2.0.0

Dashboard pessoal responsivo com tema claro/escuro, busca global, filtros de cursos e dados centralizados.

## Executar

O projeto carrega `data.json` com `fetch`, então deve ser executado por um servidor HTTP local ou no GitHub Pages.

Exemplo com Python:

```bash
python -m http.server 8000
```

Depois acesse `http://localhost:8000` dentro da pasta do projeto.

## Editar os links e conteúdos

Todos os dados ficam em `data.json`:

- `site`: título, headline, descrição e rodapé.
- `navigation`: rótulos e âncoras da navegação.
- `pinned`: seis atalhos fixados: três links externos e três âncoras para as seções do hub.
- `courses`: plataformas de cursos, categorias, cor de marca e prioridade visual.
- `ai`: ferramentas de IA.
- `leisure`: serviços de lazer.
- `categories`: categorias exibidas nos filtros.

Para configurar um destino, preencha o campo `url` do item, por exemplo:

```json
{ "name": "LinkedIn", "url": "https://www.linkedin.com/", "icon": "linkedin" }
```

## Busca e filtros

- A busca pesquisa nome, descrição e categoria em todos os grupos.
- O atalho `/` coloca o foco no campo de busca.
- `Esc` limpa a busca quando o campo está focado.
- Os filtros de categoria afetam somente a biblioteca de cursos e exibem o total encontrado.
- O tema escolhido é salvo no navegador.

## Identidade visual

- Tema escuro baseado no preto/grafite da referência original.
- Tema claro com superfícies brancas, texto escuro e contraste reforçado.
- Cards de cursos com destaque sólido para os prioritários e preenchimento de cor da marca no hover.
- Ilustrações originais do astronauta da referência incluídas em `assets/images/`.
- Ícones de serviços repetidos usam o mesmo tratamento visual.

## Logotipos (desativados)

Todos os logos aparecem em um tile claro, com a logo colorida. O campo `icon` aceita:

- caminho de um SVG local, por exemplo `assets/icons/netflix.svg`;
- `favicon:dominio.com`, que busca o ícone do site no serviço de favicons do Google;
- vazio: o card mostra um monograma com as iniciais.
