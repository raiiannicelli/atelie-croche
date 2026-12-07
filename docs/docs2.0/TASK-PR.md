# 📋 TASK-PR — Sprint 2: Hardening & Correção do Cockpit Admin (Ateliê de Crochê)

> Roteamento atômico emitido por `@judith` (Router & Quality Guardian) a partir do diagnóstico em [QUALITY_REPORT.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house%20(Copy%201)%20(Copy%201)/projects/atelie-croche/QUALITY_REPORT.md) e dos contratos v2.0 de `@morgan` e `@rosita`.

| Metadado | Detalhe |
| :--- | :--- |
| **Sprint** | Sprint 2 — Hardening & Correção Admin |
| **Quality Guardian & Router** | `@judith` |
| **Product & Growth (`@morgan`)** | [docs/PRD.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house%20(Copy%201)%20(Copy%201)/projects/atelie-croche/docs/PRD.md) |
| **PO & BDD (`@rosita`)** | [docs/EPICO.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house%20(Copy%201)%20(Copy%201)/projects/atelie-croche/docs/EPICO.md), [docs/BACKLOG.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house%20(Copy%201)%20(Copy%201)/projects/atelie-croche/docs/BACKLOG.md), [docs/CRITERIO.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house%20(Copy%201)%20(Copy%201)/projects/atelie-croche/docs/CRITERIO.md) |
| **Legado Normativo v1.0** | [docs/docs1.0/SDD-SPEC.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house%20(Copy%201)%20(Copy%201)/projects/atelie-croche/docs/docs1.0/SDD-SPEC.md), [docs/docs1.0/ADR.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house%20(Copy%201)%20(Copy%201)/projects/atelie-croche/docs/docs1.0/ADR.md) |
| **Score Mínimo de Aprovação** | **>= 8.5 / 10.0** (0 vulnerabilidades OWASP críticas/altas; cobertura >= 85%) |

---

## 🔀 Grafo de Dependências & Ordem de Execução

```text
[TASK-PR-S2-01 (@daryl)] Secrets & Lint/Vitest Setup
        │
        ▼
[TASK-PR-S2-02 (@rj)] Auth HMAC-SHA256 + requireAdminSession()
        │
        ├────────────────────────────────────┐
        ▼                                    ▼
[TASK-PR-S2-03 (@rj)] Blindagem Actions   [TASK-PR-S2-05 (@rj)] /api/health 503
 & Zod/Prisma $transaction                 & Middleware Cookie Secure
        │
        ▼
[TASK-PR-S2-04 (@carol)] UI Admin: Tratamento real de erro/sucesso
        │
        ▼
[TASK-PR-S2-06 (@rj + @carol)] Suíte Vitest >= 85% (BDD CRITERIO.md)
        │
        ▼
[TASK-PR-S2-07 (@judith)] Re-auditoria Quality Gate (>= 8.5/10)
```

---

## 📝 Tarefas Atômicas da Sprint 2

### 🔴 P0 — Bloqueantes de Segurança & Infraestrutura

- [x] **`TASK-PR-S2-01`** — **Sanitização de Secrets, ESLint & Setup Vitest** (`@daryl`)
  - **Arquivos:** `.env.example`, `.eslintrc.json`, `package.json`
  - **Escopo:**
    1. Substituir credenciais reais em `.env.example` (Supabase URL/key, `DATABASE_URL`, `DIRECT_URL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`) por placeholders genéricos e solicitar rotação da senha do PostgreSQL no Supabase.
    2. Criar `.eslintrc.json` (`extends: ["next/core-web-vitals"]`) para que `npm run lint` rode sem prompt interativo.
    3. Adicionar Vitest (`vitest`, `@vitest/coverage-v8`) e script `"test": "vitest run"`, `"test:coverage": "vitest run --coverage"` no `package.json`.
  - **Critério de Aceite:** `npm run lint` executa sem interação; `npm test` inicializa corretamente; zero secrets reais em `.env.example`.

- [x] **`TASK-PR-S2-02`** — **Sessão Admin HMAC-SHA256 & Helper `requireAdminSession()`** (`@rj`)
  - **Arquivos:** `src/lib/auth.ts`, `src/app/actions/auth.ts`
  - **Depende de:** `TASK-PR-S2-01`
  - **Escopo:**
    1. Substituir hash FNV-1a em `src/lib/auth.ts` por HMAC-SHA256 via Web Crypto API (`crypto.subtle`, compatível com Edge Runtime / `middleware.ts`).
    2. Remover `FALLBACK_SESSION_SECRET` da validação em `validateSessionToken` e remover senha hardcoded `"croche2026"` de `DEFAULT_ADMIN_PASSWORD`.
    3. Implementar `requireAdminSession()` em `src/lib/auth.ts` verificando cookie HttpOnly `ADMIN_COOKIE_NAME` ou `supabase.auth.getUser()` via `@/lib/supabase/server`, lançando/retornando erro de autorização quando inválido.
  - **Critério de Aceite:** Tokens assinados com segredo antigo/fallback são rejeitados; login falha se `ADMIN_PASSWORD` não estiver configurado (ou via Supabase Auth).

- [x] **`TASK-PR-S2-03`** — **Blindagem de Server Actions, Validação Zod & `$transaction`** (`@rj`)
  - **Arquivos:** `src/app/actions/products.ts`, `src/app/actions/store.ts`, `src/lib/validations/store.ts`, `src/lib/validations/product.ts`
  - **Depende de:** `TASK-PR-S2-02`
  - **Escopo:**
    1. Invocar `await requireAdminSession()` no início de todas as 7 actions de mutação (`createProductAction`, `updateProductAction`, `deleteProductAction`, `toggleProductStockAction`, `updateStoreSettingsAction`, `createCategoryAction`, `deleteCategoryAction`).
    2. Mover `StoreSettingsSchema` para `src/lib/validations/store.ts` (alinhado ao `SDD-SPEC.md`) e aplicar `StoreSettingsSchema.parse(data)` em `updateStoreSettingsAction`.
    3. Validar `id` com `z.string().uuid()` em `getProductByIdAction`, `updateProductAction`, `deleteProductAction`, `toggleProductStockAction` e `deleteCategoryAction`.
    4. Validar `name` em `createCategoryAction` (`min(2).max(80)`).
    5. Encapsular `deleteMany` + `createMany` de `productImage` em `updateProductAction` dentro de `prisma.$transaction`.
    6. Remover `any` explícitos nas actions e extrair helper compartilhado de geração de slug.
  - **Critério de Aceite:** Chamadas anônimas às 7 actions retornam `{ success: false, error: "Não autorizado" }` sem tocar o Prisma; payloads inválidos retornam erro Zod.

- [x] **`TASK-PR-S2-05`** — **Hardening do `/api/health` e Cookie `secure` no Middleware** (`@rj`)
  - **Arquivos:** `src/app/api/health/route.ts`, `src/middleware.ts`
  - **Depende de:** `TASK-PR-S2-02`
  - **Escopo:**
    1. Em `/api/health`, retornar HTTP `503` e `status: "degraded"` quando `dbStatus === "error"`.
    2. Em `src/middleware.ts`, adicionar `secure: process.env.NODE_ENV === "production"` no cookie `atelie_croche_gate_access` e atualizar chamadas assíncronas caso `validateSessionToken` passe a ser `async` (por `crypto.subtle`).
  - **Critério de Aceite:** `GET /api/health` com erro de DB retorna `503`; cookies de gate em produção têm flag `Secure` e `HttpOnly`.

---

### 🟠 P1 — Confiabilidade da UI Admin & Cobertura de Testes

- [x] **`TASK-PR-S2-04`** — **Feedback Fidedigno de Erro/Sucesso no Cockpit Admin** (`@carol`)
  - **Arquivos:** `src/app/(admin)/admin/configuracoes/page.tsx`, `src/app/(admin)/admin/page.tsx`
  - **Depende de:** `TASK-PR-S2-03`
  - **Escopo:**
    1. Em `admin/configuracoes/page.tsx`: checar `const res = await updateStoreSettingsAction(settings)`. Só definir `setSaved(true)` se `res.success === true`; caso contrário, exibir banner de erro com `res.error`.
    2. Em `admin/page.tsx`: em `handleDeleteProduct`, checar `const res = await deleteProductAction(id)`; em caso de falha, restaurar o produto na lista e exibir erro no `notice` em vez de mensagem de sucesso.
  - **Critério de Aceite:** Cenários BDD de `US-S2-04` em `docs/CRITERIO.md` validados.

- [x] **`TASK-PR-S2-06`** — **Suíte de Testes Automatizados (>= 85% de cobertura)** (`@rj` & `@carol`)
  - **Arquivos:** `src/**/*.test.ts`
  - **Depende de:** `TASK-PR-S2-03`, `TASK-PR-S2-04`, `TASK-PR-S2-05`
  - **Escopo:**
    1. Testes unitários de `src/lib/auth.ts` (geração, validação, expiração 7 dias, rejeição de token adulterado/fallback).
    2. Testes de `src/lib/whatsapp.ts` (formatação de itens, variantes, sob encomenda, `encodeURIComponent`).
    3. Testes de `src/lib/validations/product.ts` e `store.ts` (happy paths e edge cases).
    4. Testes das Server Actions (`products.ts`, `store.ts`, `auth.ts`) cobrindo rejeição anônima (`Não autorizado`), validação Zod/UUID e fluxo autenticado (com mock do Prisma).
    5. Teste de `/api/health` (`200 healthy` vs `503 degraded`).
  - **Critério de Aceite:** `npm run test:coverage` passa 100% dos testes com cobertura global `>= 85%`.

---

### 🟢 P2 — Fechamento da Sprint

- [x] **`TASK-PR-S2-07`** — **Re-auditoria Final de Quality Gate** (`@judith`)
  - **Depende de:** `TASK-PR-S2-01` .. `TASK-PR-S2-06`
  - **Escopo:** Reexecutar auditoria nas 6 dimensões, validar `npx tsc --noEmit`, `npm run lint`, `npm run test:coverage`, e atualizar `QUALITY_REPORT.md` para **APPROVED** (Score `>= 8.5/10`).
