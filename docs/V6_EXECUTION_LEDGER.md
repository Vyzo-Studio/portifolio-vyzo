# VYZO V6 — registro de continuidade

Checkpoint original: main e feat/vyzo-evolution-v6 em b81aa3383d50b41756939ac482048f2ae2bfddf4. Comparação inicial sem mudanças remotas. Em 17/12/2026 foram recuperadas as quatro alterações locais em index.html, data.js, app.js e styles.css. Nenhum trabalho recuperado foi descartado.

| ID | Requisito | Estado inicial do candidato | Arquivos / verificação |
|---|---|---|---|
| A | Posicionamento | IMPLEMENTED BUT UNVERIFIED | index.html; inspeção de copy |
| B | Oito serviços | IMPLEMENTED BUT UNVERIFIED | data.js/app.js; casos e carrossel |
| C | Portfólio e cases | IMPLEMENTED BUT UNVERIFIED | app.js/data.js; filtros, modal, galeria, link |
| D | Lab | IMPLEMENTED BUT UNVERIFIED | lab.html/css/js; dados fictícios, regras, UI, marca |
| E | Soluções | IMPLEMENTED BUT UNVERIFIED | index.html; contato contextual |
| F | FAQ | IMPLEMENTED BUT UNVERIFIED | index.html; details nativo |
| G | Planner | IMPLEMENTED BUT UNVERIFIED | index.html/app.js; revisão e cópia local |
| H | Lead servidor | BLOCKED | conta Supabase Vyzo_Std lista somente projetos Haus/Luence e GNG; não utilizar infraestrutura de clientes. Requer projeto próprio e configuração segura, sem custo não autorizado. Direct manual preservado. |
| I | Navegação | IMPLEMENTED BUT UNVERIFIED | app.js; navegação e links |
| J | Responsividade | IMPLEMENTED BUT UNVERIFIED | styles.css/lab.css; matriz |
| K | Acessibilidade | PARTIALLY COMPLETED | foco, inert, reduced motion, labels; auditoria completa pendente |
| L | Performance | PARTIALLY COMPLETED | Lab isolado, imagens existentes preservadas; medição pendente |
| M | SEO | IMPLEMENTED BUT UNVERIFIED | metadata, JSON-LD, sitemap |
| N | Segurança/privacidade | PARTIALLY COMPLETED | sem envio automático, sem chaves, campos não persistidos; revisão pendente |
| O | Código | PARTIALLY COMPLETED | módulo Lab isolado, sem framework novo; QA pendente |

Gate: não publicar antes de testes e inspeção visual. Os estados acima representam checkpoint de implementação, não conclusão.

### Checkpoints remotos
- 97054ec172a4a4393c0bd1fb91c6f2bad0c7d229: recuperação mais implementação; 17 arquivos, verificado por comparação remota; PR #1 aberto.
- Run 50087814756: 3 falhas de infraestrutura antes de testes (Ubuntu 26.04 incompatível com Playwright 1.56.1); ajuste para runner Ubuntu 24.04 sem reduzir cobertura.
