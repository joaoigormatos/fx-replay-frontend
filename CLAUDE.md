# CLAUDE.md - Frontend

## Comandos

```bash
npm start       # Dev server (porta 4200)
npm test        # Testes unitarios com Vitest
npm run build   # Build de producao
```

## Estrutura do Projeto

```
src/
  index.html                       # HTML com class="always-dark" no <html>
  main.ts                          # Bootstrap da aplicacao
  styles.css                       # Tema dark global, variaveis CSS, overrides PrimeNG
  app/
    app.ts                         # Componente raiz com topbar e navegacao
    app.html                       # Template do shell (topbar + router-outlet)
    app.css                        # Estilos do shell
    app.routes.ts                  # Rotas: /trades, /trades/new, /trades/:id
    app.config.ts                  # Providers: router, http, PrimeNG Aura dark
    models/
      trade-order.model.ts         # Interfaces: TradeOrder, Create/Update DTOs, PaginatedResponse
    services/
      trade-order.service.ts       # HTTP service apontando para localhost:3001
    pages/
      trade-list/trade-list.ts     # Tabela paginada com lazy loading
      trade-new/trade-new.ts       # Formulario de criacao
      trade-detail/trade-detail.ts # Edicao/exclusao de ordem
```

## Convencoes

- TDD obrigatorio: testes primeiro, depois implementacao
- Standalone components (sem NgModules)
- Signals para estado reativo nos componentes
- Templates inline nos componentes (sem arquivos .html separados para pages)
- Manter todos os atributos `data-testid` nos templates (usados pelos testes)
- PrimeNG Aura theme com dark mode permanente via `darkModeSelector: '.always-dark'`
- API base URL: `http://localhost:3001/trade_orders`

## Testes

- Vitest 4 como test runner (configurado no angular.json)
- Angular TestBed para testes de componentes
- HttpTestingController para mock de HTTP
- Testes de componentes usam `fixture.detectChanges()` para disparar lifecycle hooks
- PrimeNG lazy table dispara `onLazyLoad` no init — testes consideram isso

## Estilo

- Tema dark de trading terminal
- Fontes: JetBrains Mono (mono) + Plus Jakarta Sans (body)
- CSS variables para cores, superficies, bordas
- Classes customizadas para tags: `.tag-buy`, `.tag-sell`, `.tag-status-*`, `.tag-type`
- Overrides de PrimeNG em styles.css
