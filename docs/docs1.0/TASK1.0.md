# 📋 TASK 1.0 — Roteamento Atômico de Tarefas & Quality Gates (Ateliê de Crochê)

| Metadado | Detalhe |
|:---|:---|
| **Produto** | Ateliê de Crochê — Catálogo Conversacional WhatsApp-First & Cockpit Admin |
| **Quality Guardian & Router** | `@judith` |
| **Tech Lead & Chief Architect** | `@rick` |
| **Product & Growth Lead** | `@morgan` |
| **Product Owner & BDD** | `@rosita` |
| **Versão** | 1.0.0 |
| **Status** | **Roteamento Concluído — Pronto para Execução Paralela da Squad** |
| **Score Mínimo para Aprovação (PRs)** | **>= 8.5 / 10.0** (Tolerância zero a desvios de design system, quebra de RLS ou falha nos testes) |
| **Insumos Normativos** | [docs/PITCH.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/PITCH.md), [docs/GROWTH.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/GROWTH.md), [docs/PRD.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/PRD.md), [docs/EPICO.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/EPICO.md), [docs/BACKLOG.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/BACKLOG.md), [docs/ADR.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/ADR.md), [docs/SDD-SPEC.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/SDD-SPEC.md), [docs/design.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/design.md) |

---

## 🚦 Matriz de Governança das 6 Dimensões de Qualidade (Quality Gates)

Cada Pull Request submetido por `@frontend` (Carol), `@backend` (RJ) ou `@devops` (Daryl) será auditado por mim (`@judith`) nas seguintes dimensões ponderadas:

| Dimensão | Peso | Critério de Aceite Inegociável |
|:---|:---:|:---|
| **1. Aderência ao SDD-SPEC & PITCH** | **25%** | Conformidade de 100% com os schemas Prisma (`snake_case`), contratos Zod, tipagem estrita TypeScript e tese do [docs/PITCH.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/PITCH.md). Proibido inventar campos fora da especificação. |
| **2. Clean Architecture & Qualidade de Código** | **20%** | Separação estrita de responsabilidades: Server Components para vitrine pública, Zustand isolado para o carrinho do cliente, Server Actions/Rotas autenticadas para o admin. Zero código duplicado ou dependências não sanitizadas. |
| **3. Segurança OWASP Top 10 & Supabase RLS** | **15%** | Row Level Security (RLS) mandatório em 100% das tabelas. Leitura anônima restrita a `active = true`. Escrita restrita a `auth.uid() = store.owner_id`. Zero chaves sensíveis no client-side (`SUPABASE_SERVICE_ROLE_KEY` estritamente no server). |
| **4. Cobertura de Testes (≥ 95%)** | **15%** | Suíte de testes unitários e de integração com Vitest cobrindo: cálculo da sacola, formatação da URL do WhatsApp com `encodeURIComponent`, validações Zod e regras de RLS do PostgreSQL. |
| **5. Design System Grunge Rock dos Anos 90** | **15%** | **Conformidade 100% estrita com [docs/design.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/design.md):** Cores Faded Black (`#2E2E2E`), Off-White (`#E9E1D4`), Dirty Yellow (`#B5A642`), Muted Red (`#8C2727`), Olive Drab (`#6B8E23`), Burnt Orange (`#A84700`). Tipografia `Courier New`. Grid assimétrico (sem colunas iguais). Zero emojis na UI (usar ícones Lucide). Efeitos xerox/zine e bordas de fita/papel rasgado. |
| **6. Performance & Core Web Vitals** | **10%** | Lighthouse ≥ 95 em Performance e Acessibilidade. LCP < 0.8s em conexões 4G mobile. Imagens otimizadas em WebP via `next/image` ou Supabase Storage. Layout sem `h-screen` (usar `min-h-[100dvh]`). |

---

## 🗺️ Mapa de Execução Paralela da Squad

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ SPRINT 1: SETUP GRUNGE 90s, DATABASE RLS & VITRINE PÚBLICA                  │
├──────────────────────────┬──────────────────────────────────────────────────┤
│ FRONTEND (@carol)        │ BACKEND & DATABASE (@rj / @rick)                 │
├──────────────────────────┼──────────────────────────────────────────────────┤
│ - [x] TASK-PR-001        │ - [ ] TASK-PR-004                                │
│   Tokens Grunge 90s,     │   Migrações PostgreSQL Supabase, Políticas RLS,  │
│   Tailwind & Base CSS    │   Schema Prisma snake_case e Seed de Peças       │
│ - [x] TASK-PR-002        │                                                  │
│   Vitrine Pública Zine   │                                                  │
│   com Grid Assimétrico   │                                                  │
└──────────────────────────┴──────────────────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ SPRINT 2: ESTADO DA SACOLA (ZUSTAND), CHECKOUT WHATSAPP & TELEMETRIA        │
├──────────────────────────┬──────────────────────────────────────────────────┤
│ FRONTEND / MOTOR SACOLA  │ TELEMETRIA & SEGURANÇA (@devops / @morgan)       │
├──────────────────────────┼──────────────────────────────────────────────────┤
│ - [x] TASK-PR-003        │ - [ ] TASK-PR-007                                │
│   Sacola Local Zustand,  │   Headers de Segurança CSP, Sanitização Anti-XSS,│
│   Drawer Anti-Design e   │   Eventos GA4 e Meta Pixel no Disparo WhatsApp   │
│   Formatador WhatsApp    │                                                  │
└──────────────────────────┴──────────────────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ SPRINT 3: COCKPIT ADMINISTRATIVO DO LOJISTA (/admin) & TESTES (≥ 95%)        │
├──────────────────────────┬──────────────────────────────────────────────────┤
│ FRONTEND ADMIN (@carol)  │ ENGENHARIA DE TESTES & SUPABASE AUTH (@rj)       │
├──────────────────────────┼──────────────────────────────────────────────────┤
│ - [x] TASK-PR-005        │ - [ ] TASK-PR-006                                │
│   Painel Admin Mobile:   │   Suíte de Testes de Conformidade (Vitest)       │
│   CRUD Peças, Upload     │   para Cálculos, Zod, RLS e Formatação Zap       │
│   Fotos e Configurações  │                                                  │
└──────────────────────────┴──────────────────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ SPRINT 4: QUALITY GATE AUDIT & HOMOLOGAÇÃO FINAL                            │
├─────────────────────────────────────────────────────────────────────────────┤
│ QA AUDITORIA FINAL (@judith)                                                │
├─────────────────────────────────────────────────────────────────────────────┤
│ - [ ] TASK-PR-008                                                           │
│   Auditoria das 6 Dimensões de Qualidade, Validação Cruzada contra design.md│
│   e Emissão de QUALITY_REPORT.md com Score >= 8.5 / 10.0                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📝 Detalhamento das Tarefas Atômicas (TASK-PR)

### `TASK-PR-001`: Setup de Tokens de Design System Grunge 90s & Base CSS
- **Responsável:** `@frontend` (Carol)
- **Insumos:** [docs/design.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/design.md)
- **Artefatos:** `src/styles/tokens.css`, `src/styles/globals.css`, `tailwind.config.ts`
- **Critérios de Aceite Inegociáveis:**
  - [ ] Variáveis CSS declaradas com fidelidade estrita ao `design.md`:
    - `--color-primary: #2E2E2E` (Faded Black)
    - `--color-secondary: #B5A642` (Dirty Yellow)
    - `--color-tertiary: #8C2727` (Muted Red)
    - `--color-neutral: #E9E1D4` (Off-White)
    - `--color-surface: #6B8E23` (Olive Drab)
    - `--color-accent: #3B5998` (Denim Blue)
    - `--color-warm: #A84700` (Burnt Orange)
    - `--color-concrete: #7A7A7A` (Concrete Grey)
  - [ ] Tipografia configurada exclusivamente com `Courier New` para Hero, Headings, Body, Labels e Monospace.
  - [ ] Classes utilitárias criadas para efeitos de estética Grunge: textura xerox, borda serrilhada/papel rasgado (`torn-paper`), efeito fita adesiva (`duct-tape`) e ruído sutil de fundo.
  - [ ] Proibição absoluta de preto puro (`#000000`).

---

### `TASK-PR-002`: Vitrine Pública Zine-Style com Grid Assimétrico
- **Responsável:** `@frontend` (Carol)
- **Insumos:** [docs/PITCH.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/PITCH.md), [docs/design.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/design.md), [docs/SDD-SPEC.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/SDD-SPEC.md)
- **Artefatos:** `src/app/(store)/page.tsx`, `src/components/store/ProductCard.tsx`, `src/components/store/CategoryFilter.tsx`, `src/components/store/Header.tsx`
- **Critérios de Aceite Inegociáveis:**
  - [ ] Grid assimétrico com cards de dimensões variadas (proibido grid uniforme de 3 colunas idênticas).
  - [ ] Renderização via React Server Components (RSC) com dados pré-carregados do Supabase/Prisma.
  - [ ] Cada card exibe: imagem de capa tratada com filtro grunge sutil, título em `Courier New 700`, badge em Dirty Yellow (`#B5A642`) para *Sob Encomenda* ou Olive Drab (`#6B8E23`) para *Pronta Entrega*, e preço em Off-White sobre Faded Black.
  - [ ] **Zero emojis na UI:** Utilizar estritamente ícones da biblioteca Lucide/Heroicons.
  - [ ] Layout mobile-first com colapso fluído abaixo de 768px, sem overflow horizontal e usando `min-h-[100dvh]`.

---

### `TASK-PR-003`: Sacola Local Zustand & Formatador de Mensagem WhatsApp
- **Responsável:** `@frontend` (Carol) & `@rick`
- **Insumos:** [docs/BACKLOG.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/BACKLOG.md), [docs/SDD-SPEC.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/SDD-SPEC.md)
- **Artefatos:** `src/lib/store/useCartStore.ts`, `src/components/store/CartDrawer.tsx`, `src/lib/whatsapp.ts`
- **Critérios de Aceite Inegociáveis:**
  - [ ] `useCartStore` com Zustand persistido em `localStorage` sob a chave `croche-cart-storage`.
  - [ ] Operações de adição, remoção, incremento e decremento de quantidade sem delay e sem recarregar página.
  - [ ] Drawer da sacola estilizado com visual de Zine/Pôster dos anos 90, fundo Off-White (`#E9E1D4`) e tipografia `Courier New`.
  - [ ] Função `buildWhatsAppOrderUrl`:
    - Sanitização do número com DDD brasileiro (`55...`).
    - Geração de código de pedido único curto (`#PED-XXXX`).
    - Montagem de payload detalhando item, cor, tamanho, modalidade de entrega, subtotal e total geral.
    - Encoding seguro via `encodeURIComponent` contra quebra de caracteres especiais.

---

### `TASK-PR-004`: Supabase RLS, Migrations PostgreSQL & Schema Prisma
- **Responsável:** `@backend` (RJ) & `@rick`
- **Insumos:** [docs/ADR.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/ADR.md), [docs/SDD-SPEC.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/SDD-SPEC.md)
- **Artefatos:** `prisma/schema.prisma`, `backend/supabase/migrations/20261108_init.sql`, `prisma/seed.ts`
- **Critérios de Aceite Inegociáveis:**
  - [ ] 100% de tabelas e colunas com nomenclatura `snake_case` mapeadas no Prisma com `@map` e `@@map`.
  - [ ] Tabelas criadas: `stores`, `categories`, `products`, `product_images`, `orders`.
  - [ ] Row Level Security (RLS) habilitado em todas as tabelas:
    - Políticas públicas de `SELECT` limitadas a registros com `active = true`.
    - Políticas de mutação (`INSERT`, `UPDATE`, `DELETE`) bloqueadas a menos que `auth.uid() = store.owner_id`.
  - [ ] Script de seed populando o catálogo com 5 peças canônicas de crochê (Bolsa Náutica, Sousplat, Amigurumi, Cropped, Cesto de Malha).

---

### `TASK-PR-005`: Cockpit Admin (/admin): Gestão de Peças & Upload de Fotos
- **Responsável:** `@frontend` (Carol) & `@backend` (RJ)
- **Insumos:** [docs/PRD.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/PRD.md), [docs/BACKLOG.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/BACKLOG.md), [docs/design.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/design.md)
- **Artefatos:** `src/app/(admin)/admin/login/page.tsx`, `src/app/(admin)/admin/produtos/page.tsx`, `src/app/(admin)/admin/produtos/novo/page.tsx`, `src/components/admin/ProductForm.tsx`
- **Critérios de Aceite Inegociáveis:**
  - [ ] Autenticação direta e protegida via Supabase Auth (Middleware do Next.js bloqueando rotas `/admin/*` não autenticadas).
  - [ ] Formulário simplificado de cadastro: Título, Preço, Categoria, Toggle *Pronta Entrega* vs *Sob Encomenda (dias)*, chips de cores e upload de fotos.
  - [ ] Upload direto para o bucket `product-images` do Supabase Storage com geração de URLs públicas.
  - [ ] Interface mobile-first fluida, com botões amplos, visual Grunge limpo e sem a sobrecarga de menus do WordPress.
  - [ ] Validação estrita via `ProductUpsertSchema` (Zod) antes de persistir no banco.

---

### `TASK-PR-006`: Suíte de Testes Unitários e Contratos BDD (≥ 95%)
- **Responsável:** `@judith` & `@backend` (RJ)
- **Insumos:** [docs/BACKLOG.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/BACKLOG.md), [docs/SDD-SPEC.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/SDD-SPEC.md)
- **Artefatos:** `tests/cart.test.ts`, `tests/whatsapp.test.ts`, `tests/validations.test.ts`, `tests/rls-policies.test.ts`
- **Critérios de Aceite Inegociáveis:**
  - [ ] Cobertura de testes unitários ≥ 95% atestada pelo Vitest.
  - [ ] Testes cobrindo: adição cumulativa de itens com cores diferentes, recálculo de subtotal, validações Zod rejeitando preços negativos ou strings vazias, e formatação do link do WhatsApp com quebras de linha corretas.
  - [ ] Testes de segurança simulando tentativa de mutação anônima no banco (deve retornar erro de violação de RLS).

---

### `TASK-PR-007`: Telemetria, Eventos de Conversão & Segurança HTTP
- **Responsável:** `@devops` (Daryl) & `@morgan`
- **Insumos:** [docs/GROWTH.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/GROWTH.md)
- **Artefatos:** `src/lib/analytics.ts`, `next.config.mjs` (Headers CSP)
- **Critérios de Aceite Inegociáveis:**
  - [ ] Disparo dos eventos `view_item`, `add_to_cart` e `whatsapp_checkout_click` integrados ao GA4 e Meta Pixel sem enviar dados sensíveis (Zero PII).
  - [ ] Configuração de Headers HTTP de segurança: Content-Security-Policy (CSP), X-Frame-Options (DENY) e X-Content-Type-Options (nosniff).
  - [ ] Otimização de imagens configurada no `next.config.mjs` com suporte a domínios do Supabase Storage.

---

### `TASK-PR-008`: Auditoria Final de Quality Gate & Homologação
- **Responsável:** `@judith`
- **Artefatos:** `QUALITY_REPORT.md`
- **Critérios de Aceite Inegociáveis:**
  - [ ] Auditoria binária das 6 dimensões de qualidade.
  - [ ] Validação cruzada estrita contra o [docs/design.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/design.md): ausência de emojis na UI, tipografia 100% `Courier New`, paleta de cores correta e grid assimétrico.
  - [ ] Emissão do relatório final com Score obrigatório ≥ 8.5 / 10.0 para autorização de deploy.
