# 📖 RUNBOOK OPERACIONAL & DEPLOY — ATELIÊ DE CROCHÊ
*Elaborado por: Daryl (DevOps, CI/CD & SRE) & Rick (Tech Lead)*  
*Status: Aprovado para Produção* | *Versão: 1.0.0*

---

## 1. Visão Geral da Infraestrutura
O catálogo do Ateliê de Crochê é executado sobre arquitetura serverless/conteinerizada com Next.js 14+ (App Router) conectada ao banco de dados relacional **PostgreSQL Supabase com Row Level Security (RLS)**.

---

## 2. Checklist de Variáveis de Ambiente (`.env.production`)

| Variável | Descrição | Exemplo |
| :--- | :--- | :--- |
| `DATABASE_URL` | String de conexão transacional com PgBouncer (Porta 6543) | `postgresql://postgres.[ref]:[pass]@aws-0-sa-east-1.pooler.supabase.com:6543/postgres` |
| `DIRECT_URL` | Conexão direta para migrations Prisma (Porta 5432) | `postgresql://postgres.[ref]:[pass]@aws-0-sa-east-1.pooler.supabase.com:5432/postgres` |
| `NEXT_PUBLIC_SUPABASE_URL` | Endpoint da API do projeto Supabase | `https://[project-ref].supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública anônima para leitura da vitrine | `eyJhbGciOiJIUzI1NiIsIn...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave privada mestre (Apenas em tempo de CI/CD / Seed) | `eyJhbGciOiJIUzI1NiIsIn...` |

---

## 3. Procedimento de Migrations do Banco (Supabase)

Para aplicar as migrações no PostgreSQL e atualizar o client Prisma:

```bash
# 1. Aplicar migrações estruturais
npx prisma migrate deploy

# 2. Gerar cliente tipado
npx prisma generate

# 3. (Opcional) Popular dados canônicos iniciais de crochê
npx prisma db seed
```

---

## 4. Observabilidade & Healthcheck

- **Endpoint de Saúde:** `GET /api/health`
- **Payload retornado:**
  ```json
  {
    "status": "healthy",
    "service": "atelie-croche-catalog",
    "version": "1.0.0",
    "timestamp": "2026-11-08T21:55:00.000Z",
    "latencyMs": 14,
    "database": "connected",
    "uptimeSeconds": 3600
  }
  ```
- **Alerta Crítico:** Se `status != "healthy"` ou `database == "error"` por 3 checks consecutivos (90 segundos), reiniciar o container da aplicação e verificar status do Supabase.

---

## 5. Procedimento de Rollback de Emergência

Caso ocorra falha no deploy em produção:
1. Reverter o commit na branch `main`: `git revert HEAD -m 1 && git push origin main`.
2. O pipeline de CI/CD executará o build estático e o re-deploy automático em < 3 minutos.
3. Se a falha for de migração de banco, restaurar o snapshot do Supabase via Dashboard point-in-time recovery.
