# Plano 03 — Backend/Proxy e Programação Real de Horários

## Objetivo
Evoluir o sistema para uma arquitetura com servidor intermediário capaz de proteger credenciais de API e preparar a integração de horários reais por cinema em Fortaleza.

## Motivação
1. **Segurança de credenciais:** evitar expor o *Bearer Token* ou *API Key* do TMDB no front-end (`script.js`).
2. **Programação real de sessões:** plataformas brasileiras como o Ingresso.com não disponibilizam API pública aberta para listar horários de salas sem parceria comercial. Um backend próprio permite agregar, normalizar e cachear a programação pública das redes de Fortaleza.

## Arquitetura proposta

### 1. Proxy seguro para o TMDB
- Criar endpoint intermediário (ex.: Node.js/Express, Serverless Function ou Cloudflare Worker):
  - `GET /api/movies/now-playing` -> consulta o TMDB no servidor com a chave em variável de ambiente (`TMDB_TOKEN`) e aplica cache em memória/HTTP.
- Atualizar o front-end ([script.js](../../script.js)) para consumir `/api/movies/now-playing` em vez de chamar o TMDB diretamente com chave no navegador.

### 2. Programação por shopping e sala (Fortaleza)
- Definir estrutura de resposta unificada por shopping:
  - Shopping / rede (`UCI`, `Cinépolis`, `Centerplex`, `Cinemas Benfica`)
  - Filme em cartaz
  - Data e horários disponíveis
  - Tipo de sala (Padrão, 3D, XPlus, Macro XE, VIP) e dimensões da sala para refletir no layout 2D/3D (`ROWS`, `COLS` e posição da tela).
- Manter o mapa de assentos e a compra como simulação interativa para a pré-visualização 3D.

## Critérios de aceitação
- Nenhuma chave ou token sensível exposto no código client-side.
- Endpoints documentados e consumidos pelo front-end com tratamento de erro e fallback.
- Salas configuráveis por tipo de cinema em Fortaleza refletindo na visualização 3D.
