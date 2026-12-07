# Plano 02 — Simplificar Fluxo para Sessão e Sala 3D

## Objetivo
Remover as etapas de compra simulada (**Ingressos**, **Bomboniere**, **Pagamento** e **Resumo**) e deixar o sistema focado exclusivamente no uso pessoal: escolher a sessão (**Filme + Shopping de Fortaleza + Dia + Horário**) e visualizar a **poltrona em 3D**.

## Mudanças técnicas planejadas

### 1. Reduzir fluxo para 2 etapas ([CineVideoApp.tsx](../../src/components/CineVideoApp.tsx), [catalog.ts](../../src/data/catalog.ts), [cinema.ts](../../src/types/cinema.ts))
- Manter apenas 2 etapas em `STEPS`:
  1. `Sessão`
  2. `Sala 3D` (ou `Poltronas`)
- Remover a barra inferior de preço/total (`R$ 0,00`, `Pagar`, `Novo pedido`), mantendo apenas um botão claro para ir à sala 3D / voltar para trocar a sessão.
- Remover [CheckoutSteps.tsx](../../src/components/CheckoutSteps.tsx) e limpar dados/tipos não utilizados (`FOOD`, `PRICE`, `TicketType`, `PaymentMethod`, `calculateOrderTotal`, `food`, `type`, `pay`, `code`).

### 2. Contexto da sessão na tela 3D ([SeatStep.tsx](../../src/components/SeatStep.tsx))
- Exibir no topo da tela da sala 3D um resumo simples da sessão selecionada: **Filme**, **Shopping (Fortaleza)**, **Dia** e **Horário**, com botão direto de **"Trocar sessão"**.
- Ajustar o texto explicativo para o objetivo real (comparar poltronas e ângulo de visão antes de comprar o ingresso no site do cinema).

## Critérios de aceitação
- Fluxo direto e limpo em apenas 2 telas: `Sessão` -> `Poltronas / Visão 3D`.
- Sem telas ou referências de Bomboniere, Ingressos (Inteira/Meia), Pagamento ou Resumo de compra.
- `npm run typecheck` e `npm run build` passando sem erros.
