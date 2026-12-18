---
name: grid-mobile-padroes
description: Padrões obrigatórios do projeto GRID Mobile (React Native + TypeScript + Expo): idioma PT-BR sem acentos em identificadores, arquitetura modular por domínio, segurança com expo-secure-store, GitFlow com release e contratos da grid-api.
---

# GRID Mobile — Padrões Obrigatórios do Projeto

## 1. Idioma e Nomenclatura
- **100% PT-BR sem acentos/ç em identificadores:** componentes, telas, hooks, serviços, tipos, variáveis, funções e pastas (ex.: `ModuloGaragem`, `useSessaoPiloto`, `servicoRotas.ts`, `TelaDetalhesRota.tsx`, `src/modulos/corrida/`).
- **Acentuação normal** em textos de UI (labels, mensagens, placeholders, títulos exibidos ao usuário) e comentários de código.

## 2. Arquitetura Limpa e Modular
- **Separação por domínio/módulo:** organizar o código em `src/modulos/` (`auth`, `rotas`, `corrida`, `garagem`) e recursos compartilhados em `src/compartilhado/` (`tema`, `http`, `componentes`, `navegacao`, `tipos`).
- **1 tipo ou componente público por arquivo:** cada arquivo exporta no máximo 1 componente React ou 1 tipo/interface pública principal (tipos auxiliares internos privados são permitidos).
- **Segurança e Configuração:**
  - Zero credenciais ou segredos versionados.
  - `.env` sempre listado no `.gitignore`; manter `.env.example` versionado com `EXPO_PUBLIC_API_URL`.
  - Tokens JWT (`tokenAcesso` e `refreshToken`) salvos **exclusivamente** em `expo-secure-store` (nunca em `AsyncStorage`).

## 3. GitFlow Obrigatório (`0GustavoAmorim/grid-mobile`)
- **Branches:** `main` (protegida) ← `release/YYYYMMDD.N` (validação obrigatória antes da `main`, **nunca** `develop → main` direto) ← `develop` ← `feat/*` / `fix/*` / `chore/*`.
- **Commits:** pequenos, coesos e no padrão Conventional Commits em PT-BR (ex.: `chore(setup): configura projeto expo com typescript e tokens hud`).
- **PRs:** abertos via `gh` CLI (autenticado). **Nunca** fazer merge na `main` automaticamente.
- **Revisão obrigatória:** toda entrega (produção + testes) deve ser revisada pelo `reviewer` antes de qualquer `git push` ou PR.

## 4. Contratos Reais da `grid-api` (.NET 10)
- **Saúde:** `GET /health` • `GET /api/v1/saude` • `GET /openapi/v1.json`
- **Auth JWT (`HS256`, `FallbackPolicy` default-deny):**
  - `POST /api/v1/auth/cadastrar` (`email`, `senha` ≥ 8 chars com maiúscula/minúscula/número/símbolo, `apelido`, `nomeCompleto?`, `regiao?`, `aceitouTermoSeguranca: true`, `versaoTermoSeguranca: "1.0"`) → `tokenAcesso`, `refreshToken`, `piloto`
  - `POST /api/v1/auth/login` (`email`, `senha`) → lockout 15 min após 5 falhas (`AUTH.CONTA_BLOQUEADA`), rate limit 10/min (`429`)
  - `POST /api/v1/auth/renovar` (`refreshToken`) → rotação + detecção de reuso
  - `POST /api/v1/auth/sair` (`refreshToken`, Bearer)
  - `GET /api/v1/pilotos/eu` (Bearer) • `POST /api/v1/pilotos/eu/termo-seguranca` (Bearer)
- **Rotas (públicas, paginadas):**
  - `GET /api/v1/rotas?pagina=1&tamanhoPagina=20`
  - `GET /api/v1/rotas/{id}` (`pontoLargada`, `pontoChegada`, `trajeto` `[longitude, latitude]`, `raioLargadaMetros`, `raioChegadaMetros`)
- **Tentativas & Anti-Trapaça (Bearer):**
  - `POST /api/v1/rotas/{rotaId}/tentativas` (`carroId?`, `pontos[]`) → `201 Created` (`Verificada | Rejeitada`, `motivoRejeicao?`, `tempoTotal`, `velocidadeMediaKmh`, `velocidadeMaximaKmh`, `zeroACemSegundos`, `classeCarro`)
  - `GET /api/v1/tentativas/{id}`
- **Ranking & Líder (públicos):**
  - `GET /api/v1/rotas/{rotaId}/ranking?pagina=1&tamanhoPagina=20&classe=B`
  - `GET /api/v1/rotas/{rotaId}/lider?classe=B`
- **Garagem (Bearer, exceto simulação):**
  - `POST /api/v1/garagem/simular-classe` (público)
  - `GET / POST /api/v1/garagem` • `GET / PUT / DELETE /api/v1/garagem/{id}` • `PATCH /api/v1/garagem/{id}/principal`
- **Erros:** RFC 7807 `ProblemDetails` com campo `codigoErro` (`401`, `404`, `422`, `429`).
