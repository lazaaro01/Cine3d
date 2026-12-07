# Planos de Implementação — CINE VIDEO

Esta pasta (`docs/plans/`) centraliza todos os planos de implementação e evolução do sistema **CINE VIDEO**.

## Planos cadastrados

| Ordem | Arquivo | Objetivo | Status |
|---|---|---|---|
| 01 | [01-selecao-shopping-fortaleza.md](./01-selecao-shopping-fortaleza.md) | Permitir escolher o shopping de Fortaleza após escolher o filme (sem incluir o Cinema do Dragão) | Concluído ([Fase 01](../phases/2026-12-07-fase-01-selecao-shopping-fortaleza.md)) |
| 02 | [02-filmes-em-cartaz-tmdb.md](./02-filmes-em-cartaz-tmdb.md) | Puxar filmes reais em cartaz no Brasil via API do TMDB (via Route Handler no Next.js) | Planejado |
| 03 | [03-arquitetura-backend-e-horarios.md](./03-arquitetura-backend-e-horarios.md) | Proxy/backend para proteger chaves de API e integrar programação real | Planejado |
| 04 | [04-migracao-nextjs-typescript.md](./04-migracao-nextjs-typescript.md) | Migrar o protótipo estático para Next.js (App Router) + TypeScript + Three.js | Concluído ([Fase 02](../phases/2026-12-07-fase-02-migracao-nextjs-typescript.md)) |

## Convenção de execução (`docs/phases/`)

- Os planos aqui são executados somente sob solicitação.
- **Após a primeira execução de um plano**, será criada a pasta `docs/phases/`.
- Cada etapa/período concluído ganhará um arquivo próprio dentro de `docs/phases/` contendo a **data da execução** (ex.: `2026-12-07-fase-01-selecao-shopping-fortaleza.md`) e o resumo do que foi implementado e validado.
