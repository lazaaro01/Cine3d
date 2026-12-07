# Plano 05 — Ajustes Práticos da Sala 3D para Uso Pessoal

## Objetivo
Deixar o simulador 3D mais fiel e útil no dia a dia quando você estiver comparando poltronas enquanto olha o mapa real no site do cinema.

## Melhorias planejadas

### 1. Modo de marcar poltronas ocupadas manualmente ([SeatStep.tsx](../../src/components/SeatStep.tsx))
- Em vez de depender só da ocupação aleatória (`calculateOccupancy`), adicionar um botão simples no mapa 2D para alternar entre:
  - **Modo escolher poltrona** (testar a visão 3D daquele lugar);
  - **Modo marcar ocupadas** (clicar nos assentos que você está vendo ocupados no site do cinema — principalmente na fileira à frente — para testar na hora se alguém vai atrapalhar sua visão na tela 3D);
  - Botão rápido **"Limpar sala"** para testar a sala vazia.

### 2. Presets de tamanho de sala por formato ([seats.ts](../../src/lib/seats.ts) e [CinemaScene3D.tsx](../../src/components/CinemaScene3D.tsx))
- Permitir escolher rapidamente o perfil da sala (ex.: **Sala Média 8×12**, **Sala Grande / Macro XE / XPlus 12×16**, **Sala Pequena / VIP 6×10**) para aproximar melhor as distâncias e ângulos do cinema real em Fortaleza.

### 3. Conforto de câmera 3D ([CinemaScene3D.tsx](../../src/components/CinemaScene3D.tsx))
- Botão rápido **"Centralizar na tela"** para resetar `yaw` e `pit` na visão `Do assento`.
- Transição suave ao trocar de poltrona para facilitar comparar duas cadeiras vizinhas rapidamente.

## Critérios de aceitação
- Possível limpar a sala ou marcar manualmente assentos ocupados à frente e ver imediatamente os bonecos e alertas atualizarem no 3D.
- Troca de tamanho de sala atualiza o mapa 2D e a cena 3D sem erros.
