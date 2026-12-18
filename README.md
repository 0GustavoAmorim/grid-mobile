# GRID Mobile

Aplicativo mobile da plataforma brasileira competitiva de corridas automotivas cronometradas e matchmaking geoespacial **GRID**, construído em **React Native + TypeScript + Expo**.

## Pré-requisitos
- Node.js 22+
- `grid-api` (.NET 10) em execução ou acessível via `EXPO_PUBLIC_API_URL`

## Configuração de Ambiente
Copie `.env.example` para `.env` e ajuste `EXPO_PUBLIC_API_URL` para o endereço da sua `grid-api`.

## Fluxo de Branches (GitFlow)
- `main` (protegida) ← `release/YYYYMMDD.N` ← `develop` ← `feat/*` / `fix/*` / `chore/*`
