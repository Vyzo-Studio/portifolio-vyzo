# VYZO Studio — site e portfólio

https://vyzo-studio.github.io/portifolio-vyzo/

Site estático, sem banco de dados e sem dependências em produção (apenas Google Fonts).

- `index.html`, `privacidade.html`, `termos.html`: conteúdo
- `styles.css`, `app.js`: visual e comportamento (destaque, formulário para WhatsApp, bloqueio de iframe)
- `assets/work/`: capturas reais dos projetos publicados

## Testes

`npm install --no-save @playwright/test && npx playwright test`

## Publicação

Em Settings → Pages, a fonte precisa ser **GitHub Actions**. O deploy só acontece se os testes passarem.

## Regra editorial

Todo projeto informa se é de cliente, conceitual ou em desenvolvimento. Trabalho de cliente só com autorização. Sem métricas ou depoimentos não verificados.
