# 📦 ÉPICOS — SPRINT 2: HARDENING & CORREÇÃO ADMIN
*Elaborado por: Rosita (Product Owner & BDD Specialist)*  
*Alinhamento: Morgan (PRD v2.0) & Judith (QUALITY_REPORT.md)*  
*Versão: 2.0.0*

---

## Mapa de Épicos da Sprint 2

| Épico | Foco | Responsável Principal | Critério de Saída |
| :--- | :--- | :--- | :--- |
| **ÉPICO-S2-01** | Autenticação & Criptografia de Sessão Admin | `@rj` | HMAC-SHA256 Edge-safe, zero fallback secret, zero senha hardcoded. |
| **ÉPICO-S2-02** | Blindagem de Server Actions, Zod & Middleware | `@rj` | 100% das mutações exigem `requireAdminSession()` e validação Zod estrita. |
| **ÉPICO-S2-03** | Confiabilidade da UI Admin & Tratamento de Erros | `@carol` | Nenhuma ação admin exibe sucesso falso; erros reais exibem alerta e revertem estado. |
| **ÉPICO-S2-04** | DevOps, Sanitização de Secrets, Lint & Health Check | `@daryl` & `@rj` | `.env.example` limpo, ESLint sem prompt, `/api/health` retorna `503` em erro de DB. |
| **ÉPICO-S2-05** | Suíte de Testes Automatizados (>= 85%) & Quality Gate | `@rj`, `@carol`, `@judith` | Vitest >= 85% de cobertura e `QUALITY_REPORT.md` aprovado (>= 8.5/10). |

