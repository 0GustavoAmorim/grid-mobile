---
name: grid-hud-design
description: Diretrizes visuais, tokens de cor, tipografia e regras de HUD minimalista estilo street racing (Need for Speed / Forza) para o app mobile do projeto Grid. Usar sempre ao criar ou editar telas, componentes de mapa, botões e overlays.
---

# Grid Mobile — HUD & UI Design System

## 1. Filosofia Visual (Clean Street Racing)
- **O mapa é o protagonista:** Em telas de navegação/disputa, no máximo 20–25% da tela pode conter elementos de UI. Sem barras de navegação pesadas ou cards gigantes cobrindo a pista.
- **Anti-genérico:** Evitar visual padrão de Material Design/iOS (sem cards brancos, sem bordas arredondadas exageradas `rounded-3xl`, sem sombras difusas coloridas em tudo).
- **Estética:** Superfícies escuras translúcidas (glassmorphism leve com `rgba(10, 12, 16, 0.78)`), bordas finas nítidas (`1px`), cantos levemente chanfrados ou retos (`borderRadius: 6` a `10`) e apenas **1 cor de destaque principal por contexto**.

## 2. Paleta de Cores (Tokens)
- **Fundo Base (App / Menus):** `#090B10` (preto azulado/asfalto)
- **Superfície / Cards / HUD:** `rgba(15, 19, 28, 0.82)` com borda `1px solid rgba(255, 255, 255, 0.12)`
- **Texto Primário:** `#F8FAFC`
- **Texto Secundário / Rótulos:** `#94A3B8` (sempre em caixa alta com tracking aberto `letterSpacing: 1.2`)
- **Accent Primário (Ação / Rota Ativa / Free Roam):** `#00F0FF` (Ciano Neon tático)
- **Accent de Disputa (Time Trial / Recorde / Cronômetro):** `#FF2A5F` (Vermelho/Magenta de corrida)
- **Accent de Alerta (Radar / Atenção):** `#FACC15` (Amarelo sinalização) ou `#EF4444` (quando acima do limite)
- **Posto Policial:** `#3B82F6` (Azul policial)

## 3. Tipografia
- **Números em movimento (Velocímetro, Cronômetro, Distância):** SEMPRE usar fonte monoespaçada ou `fontVariant: ['tabular-nums']` para que os números não fiquem "pulando" lateralmente a cada frame.
- **Títulos e Botões de Ação:** Peso `800` ou `900`, `textTransform: 'uppercase'`, estilo condensado/esportivo (ex.: `Chakra Petch`, `Rajdhani` ou `Space Grotesk` via `@expo-google-fonts`).
- **Labels pequenos:** `10px`–`11px`, peso `700`, `uppercase`, `letterSpacing: 1.5`.

## 4. Regras de Não-Poluição da Tela
- **Progressive Disclosure:** No modo Free Roam, mostrar apenas velocímetro compacto, mini-barra superior discreta (se houver alerta) e botão de menu. Detalhes de uma rota só aparecem em um bottom sheet compacto quando o usuário toca nela ou entra no raio de largada.
- **Modo Disputa (Foco Total):** Esconder ícones secundários e botões de menu; manter apenas o **cronômetro no topo**, a **barra de progresso/distância restante**, o **velocímetro no canto inferior** e o **botão de abortar/sair discreto**.
- **Animações:** Usar `react-native-reanimated` (60fps na UI thread) para transições sutis de HUD (fade/slide rápido de `180ms–250ms`), sem animações lentas ou exageradas.
