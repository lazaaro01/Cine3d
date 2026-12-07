# Plano 01 — Seleção de Shopping de Fortaleza

## Objetivo
Permitir que, na etapa inicial (`Sessão`), ao selecionar o filme, o usuário escolha em qual shopping/cinema de Fortaleza deseja assistir, mantendo o restante do fluxo (poltronas 2D/3D, ingressos, bomboniere, pagamento simulado e resumo) simples e funcional.

## Escopo definido
- **Incluir:** escolha do shopping de Fortaleza após a seleção do filme.
- **Não incluir:** Cinema do Dragão / Dragão do Mar (explicitamente fora do escopo desta etapa).
- **Manter simulado por enquanto:** lista local `FILMS`, horários `TIMES`, dias `DAYS` e ocupação gerada por `calcOcc()`.

## Unidades / Shoppings previstos (Fortaleza)
1. **UCI Kinoplex Iguatemi Bosque** — Edson Queiroz
2. **UCI Shopping Parangaba** — Parangaba
3. **Cinépolis RioMar Fortaleza** — Papicu
4. **Cinépolis RioMar Kennedy** — Presidente Kennedy
5. **Cinépolis Jóquei Fortaleza** — North Shopping Jóquei
6. **Centerplex Via Sul Shopping** — Sapiranga / Messejana
7. **Centerplex Grand Shopping Messejana** — Messejana
8. **Cinemas Benfica** — Shopping Benfica

## Mudanças técnicas planejadas

### 1. Dados e Estado ([script.js](../../script.js))
- Criar constante `CINEMAS` (ou `MALLS`) com `id`, nome do shopping/cinema e bairro.
- Adicionar `cinema: null` ao estado global `S` (e resetar no botão "Novo pedido").
- Atualizar `calcOcc()` para também considerar `S.cinema` na semente determinística de ocupação, garantindo mapas distintos por shopping.

### 2. Interface da etapa `Sessão` ([script.js](../../script.js) e [style.css](../../style.css))
- Em `r0()`:
  - Manter a seleção de filmes (`FILMS`).
  - Quando um filme estiver selecionado (ou logo abaixo da seção de filmes), exibir a seção **"Shopping / Cinema (Fortaleza)"** com chips ou cards clicáveis das unidades.
  - Exibir `Dia` e `Horário` em seguida (mantendo o comportamento de limpar `S.sel` e `S.act` ao trocar filme, shopping, dia ou horário).
- Em `upd()`:
  - Exigir `S.cinema != null` e `S.time != null` para habilitar o botão `#bn` ("Escolher poltronas") e o acesso à etapa 1 (`Poltronas`) na barra `<nav>`.

### 3. Resumo e contexto ([script.js](../../script.js))
- Na etapa `Resumo` (`S.step === 5` em `dyn()`), exibir o nome do shopping escolhido junto à data, horário e sala.

## Critérios de aceitação
- Usuário seleciona o filme e escolhe um dos shoppings de Fortaleza (sem o Cinema do Dragão).
- Não é possível avançar para escolha de poltronas sem ter filme, shopping e horário selecionados.
- O mapa de poltronas, cálculo 3D e resumo final funcionam normalmente com o shopping selecionado exibido no comprovante simulado.
- Validação sintática com `node --check script.js` e verificação visual do fluxo completo.
