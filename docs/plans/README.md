# Planos de Implementação — CINE VIDEO (Uso Pessoal)

Esta pasta (`docs/plans/`) reúne apenas os planos necessários para o uso pessoal do **CINE VIDEO**: consultar filmes em cartaz nos cinemas de Fortaleza e visualizar a sessão e a poltrona em 3D (sem fluxo de venda, bomboniere ou pagamento).

## Planos cadastrados

| Ordem | Arquivo | Objetivo | Status |
|---|---|---|---|
| 01 | [01-selecao-shopping-fortaleza.md](./01-selecao-shopping-fortaleza.md) | Permitir escolher o shopping de Fortaleza após escolher o filme (sem incluir o Cinema do Dragão) | Concluído ([Fase 01](../phases/2026-12-07-fase-01-selecao-shopping-fortaleza.md)) |
| 04 | [04-migracao-nextjs-typescript.md](./04-migracao-nextjs-typescript.md) | Migrar o protótipo estático para Next.js (App Router) + TypeScript + Three.js | Concluído ([Fase 02](../phases/2026-12-07-fase-02-migracao-nextjs-typescript.md)) |
| 02 | [02-simplificar-fluxo-para-sessao-e-3d.md](./02-simplificar-fluxo-para-sessao-e-3d.md) | Remover Ingressos, Bomboniere, Pagamento e Resumo, mantendo só Sessão e Sala 3D | Concluído ([Fase 03](../phases/2026-12-07-fase-03-simplificar-fluxo-sessao-e-3d.md)) |
| 03 | [03-filmes-e-horarios-reais-fortaleza.md](./03-filmes-e-horarios-reais-fortaleza.md) | Puxar filmes em cartaz e horários reais dos cinemas de Fortaleza (+ pôster na tela 3D) | Planejado |
| 05 | [05-ajustes-sala-3d-uso-pessoal.md](./05-ajustes-sala-3d-uso-pessoal.md) | Marcar assentos ocupados manualmente, presets de tamanho de sala e centralizar câmera | Planejado |

## Convenção de execução (`docs/phases/`)

- Os planos aqui são executados somente sob solicitação.
- Cada etapa concluída ganha um arquivo próprio dentro de `docs/phases/` com a **data da execução** e o resumo do que foi feito e validado.
