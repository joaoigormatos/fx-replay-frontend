# TradeX - Frontend

Interface de gerenciamento de ordens de trade, construida com Angular 21 e PrimeNG 21.

## Requisitos

- Node.js >= 20.19
- Backend rodando em `http://localhost:3001`

## Setup

```bash
npm install
```

## Executando

```bash
npm start
```

A aplicacao sobe em `http://localhost:4200`.

## Testes

```bash
npm test
```

Usa Vitest como test runner com Angular TestBed.

## Paginas

### /trades - Lista de Ordens

- Tabela paginada com lazy loading (server-side)
- Colunas: par, side, tipo, quantidade, preco, status, data
- Acoes: visualizar detalhes, deletar
- Estado de erro com retry
- Estado vazio com CTA para criar primeira ordem

### /trades/new - Nova Ordem

- Formulario com campos: side, type, pair, amount, price
- Status fixo como "open"
- Validacao: todos os campos obrigatorios, amount >= 0.01
- Mensagens de sucesso/erro

### /trades/:id - Detalhe da Ordem

- Edicao de todos os campos incluindo status
- Metadados: ID, status, datas de criacao/atualizacao
- Acoes: salvar, deletar, voltar

## Stack

- [Angular](https://angular.dev/) 21 (standalone components, signals)
- [PrimeNG](https://primeng.org/) 21 (Aura dark theme)
- [PrimeIcons](https://primeng.org/icons)
- [Vitest](https://vitest.dev/) 4
- [TypeScript](https://www.typescriptlang.org/) 5.9
