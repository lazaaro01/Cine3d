# Fase 01 — Seleção de Shopping em Fortaleza

- **Data de execução:** 2026-12-07
- **Plano executado:** [01-selecao-shopping-fortaleza.md](../plans/01-selecao-shopping-fortaleza.md)
- **Status:** Concluído

## O que foi implementado

1. **Lista de shoppings/cinemas de Fortaleza em [script.js](../../script.js)**
   - Adicionada a constante `CINEMAS` com 8 unidades reais de Fortaleza (sem incluir o Cinema do Dragão):
     - UCI Kinoplex Iguatemi Bosque (Edson Queiroz)
     - UCI Shopping Parangaba (Parangaba)
     - Cinépolis RioMar Fortaleza (Papicu)
     - Cinépolis RioMar Kennedy (Presidente Kennedy)
     - Cinépolis Jóquei Fortaleza (North Shopping Jóquei)
     - Centerplex Via Sul Shopping (Sapiranga / Messejana)
     - Centerplex Grand Shopping Messejana (Messejana)
     - Cinemas Benfica (Shopping Benfica)
2. **Fluxo da etapa `Sessão` e estado global `S` em [script.js](../../script.js)**
   - Adicionado `cinema: null` e inicialização de `film: null` no estado `S` (e no reset de "Novo pedido").
   - Ao escolher um filme em `r0()`, a seção **Shopping em Fortaleza** (junto com `Dia` e `Horário`) passa a ser exibida para seleção.
   - `upd()` passou a exigir `S.film != null && S.cinema != null && S.time != null` para liberar o avanço para `Poltronas`.
   - `calcOcc()` passou a incluir `S.cinema` na semente determinística de ocupação das poltronas.
   - Na etapa `Resumo` (`S.step === 5` em `dyn()`), o comprovante simulado exibe o shopping e bairro escolhidos.
3. **Estilos em [style.css](../../style.css)**
   - Adicionadas as classes `.sec-title`, `.session-hint` e `.cinema-chip` (com subtítulo do bairro adaptado para estados padrão e selecionado).

## Validação
- Checagem de sintaxe executada com `node --check script.js` (código de saída `0`).
