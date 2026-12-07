# 📖 RUNBOOK OPERACIONAL — ATELIÊ DE CROCHÊ (v2.0)

*Elaborado por: Daryl (DevOps, CI/CD & SRE)*  
*Alinhamento:* [docs/docs2.0/TASK-PR.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house%20(Copy%201)%20(Copy%201)/projects/atelie-croche/docs/docs2.0/TASK-PR.md) | [QUALITY_REPORT.md](file:///home/rai-moratto/Documents/projetos/software-house/software-house%20(Copy%201)%20(Copy%201)/projects/atelie-croche/QUALITY_REPORT.md)  
*Versão: 2.0.0* | *Status: Aprovado para Execução & Produção*

---

## 1. Pré-requisitos

- **Node.js:** `20.x` (LTS) ou superior
- **npm:** `10.x` ou superior
- **Banco de Dados (Opcional em dev):** PostgreSQL / Supabase (sem `DATABASE_URL`, a aplicação opera automaticamente em **Modo Mock** com catálogo inicial em memória)
- **Docker & Docker Compose (Opcional):** Para execução conteinerizada

---

## 2. Configuração de Variáveis de Ambiente

Copie o template sanitizado para `.env` na raiz de `projects/atelie-croche/`:

```bash
cp .env.example .env
```

### Variáveis Obrigatórias & Opcionais

| Variável | Obrigatória em Prod | Descrição |
| :--- | :---: | :--- |
| `DATABASE_URL` | Sim | URL transacional PostgreSQL (PgBouncer porta `6543` no Supabase). Em dev, deixe vazio ou placeholder para usar Modo Mock. |
| `DIRECT_URL` | Sim (Migrations) | URL direta PostgreSQL (porta `5432`) para `prisma migrate` / `prisma db push`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Opcional | URL do projeto Supabase (Auth + Storage de fotos). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Opcional | Chave anônima pública do Supabase. |
| `ADMIN_EMAIL` | Sim (se sem Supabase Auth) | E-mail de login do Cockpit `/admin`. |
| `ADMIN_PASSWORD` | Sim (se sem Supabase Auth) | Senha forte do Cockpit `/admin` (**não existe mais senha padrão hardcoded**). |
| `ADMIN_SESSION_SECRET` | **Sim (mín. 16 chars)** | Segredo HMAC-SHA256 para assinar o cookie `atelie_croche_admin_token`. Em produção, a ausência gera erro fail-closed. |
| `ADMIN_SECRET_KEY` | Opcional | Se definido, oculta `/admin` exigindo `?key=<ADMIN_SECRET_KEY>` no primeiro acesso. |

> **Geração segura de segredo (`ADMIN_SESSION_SECRET`):**
> ```bash
> openssl rand -base64 32
> ```

---

## 3. Como Rodar Localmente (Desenvolvimento)

Entre no diretório do projeto:

```bash
cd projects/atelie-croche
```

### 3.1 Instalar dependências e gerar Prisma Client

```bash
npm ci
npx prisma@5.22.0 generate
```

### 3.2 (Opcional) Sincronizar banco PostgreSQL/Supabase

Se estiver usando banco real (`DATABASE_URL` e `DIRECT_URL` configurados no `.env`):

```bash
npx prisma@5.22.0 migrate deploy
# ou, em ambiente de desenvolvimento limpo:
npx prisma@5.22.0 db push
```

> **Nota de versão:** O projeto utiliza Prisma `5.22.0` (`package.json`). Caso sua máquina tenha Prisma `7.x` global, use `npx prisma@5.22.0` ou `./node_modules/.bin/prisma` para evitar o erro `P1012` (`url` / `directUrl` no `schema.prisma`).

> Na primeira carga da vitrine (`getProductsAction`), caso o banco esteja vazio, o sistema cria automaticamente a loja padrão, categorias e peças iniciais.

### 3.3 Iniciar servidor de desenvolvimento

```bash
npm run dev
```

- **Vitrine Pública:** `http://localhost:3000`
- **Cockpit Admin:** `http://localhost:3000/admin` (ou `http://localhost:3000/admin/login?key=<ADMIN_SECRET_KEY>` se o gatekeeper estiver ativo)
- **Healthcheck:** `http://localhost:3000/api/health`

---

## 4. Como Rodar em Produção (Node ou Docker)

### 4.1 Build & Start direto com Node

```bash
npm run build
npm start
```

### 4.2 Container Docker (Multi-stage non-root)

O [Dockerfile](file:///home/rai-moratto/Documents/projetos/software-house/software-house%20(Copy%201)%20(Copy%201)/projects/atelie-croche/Dockerfile) executa build multi-stage com usuário `nextjs` (non-root) e healthcheck nativo na porta `3000`:

```bash
docker compose up --build -d
```

> **Importante:** Certifique-se de passar `ADMIN_SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` e `DIRECT_URL` no ambiente do container em produção.

---

## 5. Verificações de Qualidade (CI / Quality Gate)

Antes de qualquer commit ou deploy, execute a bateria completa:

```bash
# 1. Verificação estrita de tipos TypeScript
npx tsc --noEmit

# 2. ESLint (Next.js Core Web Vitals)
npm run lint

# 3. Suíte de testes unitários e de segurança (Vitest)
npm test

# 4. Cobertura de testes (meta >= 85%)
npm run test:coverage

# 5. Build de produção (inclui prisma generate + next build)
npm run build
```

---

## 6. Observabilidade & Healthcheck

- **Endpoint:** `GET /api/health` (`Cache-Control: no-store, max-age=0`)
- **HTTP `200` (`status: "healthy"`):** Aplicação saudável (`database: "connected"` ou `"mock-mode (local-ready)"`).
- **HTTP `503` (`status: "degraded"`):** Falha de conexão com o PostgreSQL (`database: "error"`). Orquestradores devem marcar a instância como unhealthy após 3 falhas consecutivas.

---

## 7. Troubleshooting & Rollback de Emergência

| Sintoma | Causa Provável | Resolução |
| :--- | :--- | :--- |
| Erro `ADMIN_SESSION_SECRET deve estar configurado...` em produção | Variável ausente ou menor que 16 caracteres | Definir `ADMIN_SESSION_SECRET` (>= 32 chars) e reiniciar o servidor. |
| Login em `/admin/login` sempre retorna `Credenciais inválidas` | `ADMIN_EMAIL` / `ADMIN_PASSWORD` ausentes no `.env` e Supabase Auth não configurado | Configurar `ADMIN_EMAIL` e `ADMIN_PASSWORD` no `.env` ou autenticar usuário no Supabase Auth. |
| `GET /api/health` retorna HTTP `503` | `DATABASE_URL` inacessível ou credencial expirada | Verificar conectividade com Supabase PgBouncer (porta `6543`) e rotacionar senha se necessário. |
| Rollback rápido de deploy | Regressão após merge na `main` | Executar `git revert HEAD -m 1 && git push origin main`; para rollback de schema, restaurar snapshot Point-in-Time no Supabase. |

