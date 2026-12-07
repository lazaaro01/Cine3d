# Plano 04 — Migração de Stack para Next.js (App Router) + TypeScript

## Objetivo
Migrar a aplicação estática (`index.html`, `style.css`, `script.js`) para **Next.js (App Router) + TypeScript + Three.js** via npm, sem banco de dados nesta etapa, mantendo 100% do fluxo e da visualização 3D existentes e preparando a base para rotas de API (`/api/...`) dos planos futuros.

## Mudanças técnicas planejadas
- Inicializar `package.json`, `tsconfig.json`, `next.config.ts` e `.gitignore`.
- Instalar `next`, `react`, `react-dom`, `three` e tipagens TypeScript.
- Estruturar `src/`:
  - `src/types/cinema.ts`: tipagens de filmes, shoppings, assentos, métricas e estado da aplicação.
  - `src/data/catalog.ts`: catálogo de filmes, shoppings de Fortaleza, horários, bomboniere e preços.
  - `src/lib/seats.ts`: funções puras de cálculo de posição 3D, métricas, ocupação determinística, recomendação e total.
  - `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`: layout raiz com `next/font/google` (`Bebas Neue` e `Inter`) e estilos migrados.
  - `src/components/`: `CineVideoApp`, `SessionStep`, `SeatStep`, `CinemaScene3D` e `CheckoutSteps`.
- Remover os arquivos estáticos legados da raiz após validação com `tsc --noEmit` e `next build`.
