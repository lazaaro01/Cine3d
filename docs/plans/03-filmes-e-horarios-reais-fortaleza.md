# Plano 03 — Puxar Filmes em Cartaz e Horários Reais de Fortaleza

## Objetivo
Buscar automaticamente os filmes que estão realmente em cartaz nos **8 shoppings de Fortaleza** cadastrados no sistema (e suas respectivas sessões/horários), para que você veja a programação atual antes de abrir a sala em 3D.

## Fontes de dados
1. **Programação dos cinemas de Fortaleza (Route Handler `/api/programacao`):**
   - Consultar e normalizar no servidor do Next.js a programação pública dos shoppings cadastrados (`UCI Kinoplex Iguatemi Bosque`, `UCI Shopping Parangaba`, `Cinépolis RioMar Fortaleza`, `Cinépolis RioMar Kennedy`, `Cinépolis Jóquei Fortaleza`, `Centerplex Via Sul Shopping`, `Centerplex Grand Shopping Messejana` e `Cinemas Benfica`).
   - Aplicar cache em memória/revalidação no servidor (ex.: 30 a 60 minutos) para evitar requisições repetidas e manter o carregamento rápido.
   - Ter fallback automático (dados locais) caso algum site externo esteja fora do ar ou bloqueie a leitura temporariamente.
2. **Metadados e imagens via TMDB (opcional, com `TMDB_TOKEN` em `.env.local`):**
   - Buscar pôster/backdrop em `pt-BR` para exibir a capa nos cards de filmes e projetar a imagem do filme na tela da sala 3D ([CinemaScene3D.tsx](../../src/components/CinemaScene3D.tsx)).

## Mudanças técnicas planejadas

### 1. API no Next.js (`src/app/api/programacao/route.ts`)
- Retornar lista unificada de filmes em cartaz em Fortaleza, vinculando cada filme aos shoppings onde ele está passando, dias, horários, sala e idioma (`DUB` / `LEG`).
- Informar no retorno quais shoppings estão atualizados ao vivo e quais caíram em fallback (caso aconteça).

### 2. Seleção inteligente na etapa `Sessão` ([SessionStep.tsx](../../src/components/SessionStep.tsx))
- Ao clicar em um filme em cartaz, mostrar **apenas os shoppings de Fortaleza onde aquele filme tem sessão** (ou permitir filtrar primeiro por shopping e depois ver os filmes dele).
- Exibir os horários reais encontrados com sala e idioma (ex.: `19:30 · Sala 4 · LEG`), além de estado de carregamento e botão manual de "Atualizar programação".

### 3. Tela 3D com imagem do filme ([CinemaScene3D.tsx](../../src/components/CinemaScene3D.tsx))
- Projetar o pôster/backdrop do filme na tela do cinema em 3D quando disponível, mantendo o fallback gráfico atual com título e gênero.

## Critérios de aceitação
- Filmes exibidos refletem a programação real em cartaz nos cinemas cadastrados de Fortaleza.
- Ao escolher um filme, aparecem os shoppings e horários correspondentes.
- Caso uma fonte externa falhe, o sistema continua funcionando sem quebrar a visualização 3D.
