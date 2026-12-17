# VYZO Studio — Site oficial e portfólio autoral

Repositório público do site oficial da VYZO Studio, disponível em:
https://vyzo-studio.github.io/portifolio-vyzo/

## Política de divulgação

Este site exibe **somente trabalhos próprios da VYZO e estudos conceituais claramente identificados**.
Projetos de clientes não são publicados sem autorização expressa de divulgação.
Não incluir marcas, nomes, imagens, capturas, apresentações comerciais, arquivos ou links de clientes sem essa permissão.

## Estrutura

- `index.html`: apresentação comercial, catálogo de serviços, portfólio autoral e briefing.
- `styles.css`: linguagem visual premium e layout responsivo.
- `data.js`: serviços, itens do portfólio e notas transparentes de cada case.
- `app.js`: filtros, modal com detalhes, menu, animações e briefing.
- `assets/`: identidade oficial da VYZO e previews gráficos próprios.
- `privacidade.html` / `termos.html`: páginas de informação ao visitante.
- `QA.md`: checklist e limitações de testes.

## Sobre os cases

- Identidade, campanha e website: projetos da própria VYZO.
- Apresentação visual: **estudo autoral demonstrativo**, não realizado para cliente.
- A prévia gráfica do website e a apresentação são ilustrativas, não screenshots nem indicadores reais.
- Não há depoimentos, estatísticas, certificações ou clientes inventados.

## Contato

O formulário prepara um resumo textual; o usuário o copia e abre o Instagram Direct.
Não existe envio automático a um servidor nem armazenagem de briefing pelo site.

## Publicação

O workflow `.github/workflows/pages.yml` publica o site estático da branch `main`.
GitHub Pages deve estar configurado para publicar via **GitHub Actions**.


## Evolução V5 — navegação e componentes

- Ponto de recuperação anterior à V5: commit `8b9029fcf7c8e9732a203d3ddd5f9245c8aaa380`.
- Serviços: carrossel manual com CSS scroll-snap, botões anteriores/próximos, indicadores, rolagem por toque e teclado. A opção de serviço continua preparando o briefing.
- Processo: mapa interativo das seis etapas com um único painel de descrição, sem carrossel e sem novas etapas.
- Briefing: removido permanentemente o campo de prazo; nenhum formulário envia dados ao servidor.
- Portfólio: imagens inteiras nos cards e nos detalhes; somente materiais próprios e estudos autorais identificados.
- Revelação cinematográfica: módulo independente preservado no index.html.


## Evolução V6 (candidato)
- Oito categorias comerciais, mantendo carrossel e mapa de seis etapas.
- Cases autorais com contexto, decisões, galeria, links compartilháveis e projetos relacionados.
- Lab em página independente: painel fictício com cálculos e filtros, automação por regras (sem IA), interface adaptável e aplicação de identidade.
- Planner local com serviços complementares, perguntas contextuais, revisão editável e encaminhamento manual ao Instagram. Nenhuma submissão automática, nem armazenamento de dados pessoais.
- SEO: descrição, metadados, JSON-LD e sitemap incluindo Lab e páginas informativas.
- QA: `qa/v6.spec.cjs`, regressão V5 adaptada apenas para o novo total de serviços e matriz ampliada; três motores em Ubuntu 24.04.
- Consulte `docs/V6_EXECUTION_LEDGER.md` e `docs/V6_QA_REPORT.md` para os estados e evidências.

Para testar: instale `@playwright/test@1.56.1`, instale os motores com `npx playwright install`, inicie `python3 -m http.server 4173 --bind 127.0.0.1` e execute `npx playwright test`. Para comparar o V5, sirva o checkout b81aa338 em outra porta e configure `VYZO_BASELINE_URL`.
