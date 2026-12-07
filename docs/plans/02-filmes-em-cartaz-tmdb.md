# Plano 02 — Filmes em Cartaz Reais via TMDB

## Objetivo
Substituir ou enriquecer a lista estática `FILMS` em [script.js](../../script.js) consumindo filmes atualmente em cartaz no Brasil através da API do **TMDB (The Movie Database)**.

## Fonte de dados (TMDB)
- **Endpoint principal:** `GET https://api.themoviedb.org/3/movie/now_playing?language=pt-BR&region=BR&page=1`
- **Endpoint complementar (opcional para duração e gêneros completos):** `GET https://api.themoviedb.org/3/movie/{movie_id}?language=pt-BR`
- **Imagens:** `https://image.tmdb.org/t/p/w500/{poster_path}` e `https://image.tmdb.org/t/p/w780/{backdrop_path}`

## Mudanças técnicas planejadas

### 1. Carregamento de filmes e fallback ([script.js](../../script.js))
- Criar função assíncrona `loadFilms()` executada na inicialização da aplicação:
  - Buscar filmes em cartaz no Brasil via TMDB (usando token/chave configurada ou informada pelo ambiente).
  - Mapear os itens retornados para o formato consumido pela UI (`t`: título, `g`: gênero + duração, `poster`/`backdrop`, `overview`, `voteAverage`).
  - Exibir estado de carregamento na seção `#s0` enquanto a requisição estiver em andamento.
  - Em caso de erro de rede, limite ou ausência de credencial TMDB, aplicar fallback automático para a lista local `FILMS` sem quebrar o fluxo.

### 2. Cards de filmes e tela 3D ([script.js](../../script.js) e [style.css](../../style.css))
- Exibir o pôster/backdrop nos cards `.film` (mantendo gradiente de contraste para legibilidade do título).
- Atualizar `drawScreen()` na cena Three.js para tentar carregar o `backdrop` do filme selecionado na textura da tela do cinema (`CanvasTexture`), com fallback para o texto/gradiente atual caso haja bloqueio de CORS na imagem ou falha de carregamento.

## Pontos de atenção
- Em aplicação puramente client-side (HTML + CSS + JS estático), qualquer chave/token de API presente no navegador fica visível no código-fonte.
- Para uso público/produção com segurança da chave, recomenda-se evoluir para o **Plano 03** (proxy/backend).

## Critérios de aceitação
- Filmes reais em cartaz no Brasil carregados dinamicamente na tela inicial.
- Fallback local funcionando caso a API do TMDB não responda ou esteja sem chave.
- Tela da sala 3D exibindo o filme selecionado sem erros no console.
