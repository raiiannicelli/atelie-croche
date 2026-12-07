# 📝 BACKLOG SPRINT 2 — USER STORIES (INVEST)
*Elaborado por: Rosita (Product Owner & BDD Specialist)*  
*Versão: 2.0.0*

---

## US-S2-01: Sessão Administrativa Criptográfica (HMAC-SHA256)
> **Como** administradora do ateliê,  
> **Quero** que minha sessão `/admin` seja assinada com HMAC-SHA256 e sem segredos/senhas padrão no código,  
> **Para que** terceiros não consigam forjar cookies de administrador.

## US-S2-02: Proteção de Todas as Server Actions Administrativas
> **Como** proprietária da loja,  
> **Quero** que todas as ações de criação, edição, exclusão e configuração exijam sessão autenticada no servidor,  
> **Para que** ninguém altere produtos, categorias, WhatsApp ou chave PIX sem estar logado.

## US-S2-03: Validação Estrita de Contratos Zod & Atomicidade no Banco
> **Como** sistema,  
> **Quero** validar `StoreSettingsSchema`, UUIDs de `id` e limites de categoria antes de persistir no Prisma, além de usar `$transaction` na atualização de galeria,  
> **Para que** dados inválidos ou falhas parciais nunca corrompam o catálogo.

## US-S2-04: Feedback Fidedigno de Erro na UI do Cockpit Admin
> **Como** artesã usando o painel `/admin` e `/admin/configuracoes`,  
> **Quero** ver mensagens de erro claras caso o salvamento ou exclusão falhe no servidor,  
> **Para que** eu não acredite que uma alteração foi salva quando na verdade falhou.

## US-S2-05: Higiene Operacional (Secrets, ESLint, `/api/health`)
> **Como** time de engenharia/DevOps,  
> **Quero** que `.env.example` contenha apenas placeholders, `npm run lint` rode em CI sem prompts e `/api/health` reporte HTTP `503` quando o banco falhar,  
> **Para que** o deploy e o monitoramento sejam confiáveis e seguros.

## US-S2-06: Cobertura de Testes Automatizados (>= 85%)
> **Como** Quality Guardian (`@judith`),  
> **Quero** uma suíte Vitest cobrindo auth, validações Zod, WhatsApp e rejeição `401` em Server Actions anônimas,  
> **Para que** regressões de segurança e contrato sejam bloqueadas antes do merge.

