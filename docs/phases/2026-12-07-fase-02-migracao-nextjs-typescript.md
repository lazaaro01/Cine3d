# Fase 02 — Migração para Next.js (App Router) + TypeScript

- **Data de execução:** 2026-12-07
- **Plano executado:** [04-migracao-nextjs-typescript.md](../plans/04-migracao-nextjs-typescript.md)
- **Status:** Concluído

## O que foi implementado

1. **Configuração do projeto Next.js + TypeScript**
   - Criados [package.json](../../package.json), [tsconfig.json](../../tsconfig.json), [next.config.ts](../../next.config.ts) e [.gitignore](../../.gitignore).
   - Instaladas as dependências `next`, `react`, `react-dom`, `three` e as tipagens `typescript`, `@types/node`, `@types/react`, `@types/react-dom` e `@types/three`.
   - Removidos os arquivos estáticos legados (`index.html`, `style.css` e `script.js`) da raiz após a migração.

2. **Separação tipada de domínio, dados e lógica (`src/`)**
   - [src/types/cinema.ts](../../src/types/cinema.ts): interfaces e tipos (`Film`, `Cinema`, `SeatMetrics`, `AppState`, `ViewMode`, `TicketType`, etc.).
   - [src/data/catalog.ts](../../src/data/catalog.ts): catálogo de filmes, os 8 shoppings de Fortaleza, horários, bomboniere, preços e utilitários de data/moeda.
   - [src/lib/seats.ts](../../src/lib/seats.ts): cálculo de coordenadas 3D, métricas de visão, alertas, sugestão da melhor poltrona, ocupação determinística e total do pedido.

3. **App Router, fontes e componentes React**
   - [src/app/layout.tsx](../../src/app/layout.tsx): configuração de idioma `pt-BR`, metadata, viewport e fontes via `next/font/google` (`Bebas Neue` e `Inter`).
   - [src/app/globals.css](../../src/app/globals.css): estilos migrados do `style.css` com suporte a tema claro/escuro e layout responsivo.
   - [src/app/page.tsx](../../src/app/page.tsx) e componentes em `src/components/`:
     - [CineVideoApp.tsx](../../src/components/CineVideoApp.tsx)
     - [SessionStep.tsx](../../src/components/SessionStep.tsx)
     - [SeatStep.tsx](../../src/components/SeatStep.tsx)
     - [CinemaScene3D.tsx](../../src/components/CinemaScene3D.tsx) (motor Three.js via pacote `three` com limpeza de ciclo de vida e `ResizeObserver`)
     - [CheckoutSteps.tsx](../../src/components/CheckoutSteps.tsx)

## Validação
- `npm run typecheck` (`tsc --noEmit`) executado sem erros.
- `npm run build` (`next build`) executado com sucesso para produção.
