# ✅ CRITERIO.md — CONTRATOS BDD / GHERKIN (SPRINT 2)
*Elaborado por: Rosita (Product Owner & BDD Specialist)*  
*Consumido por: `@rj`, `@carol`, `@daryl` e `@judith` (Quality Gate)*

---

## Cenários de Aceitação Binários

```gherkin
Funcionalidade: Autenticação e Integridade de Sessão Admin (US-S2-01)
  Cenário: Rejeitar token forjado ou assinado com segredo antigo/fallback
    Dado que ADMIN_SESSION_SECRET está configurado no servidor
    Quando uma requisição enviar cookie "atelie_croche_admin_token" assinado com "atelie_croche_sec_salt_2026_98z1"
    Então validateSessionToken deve retornar false
    E o acesso ao /admin deve ser redirecionado para /admin/login.

  Cenário: Login rejeita senha padrão hardcoded
    Dado que ADMIN_PASSWORD não foi configurado ou difere da tentativa
    Quando um usuário tentar login com "croche2026"
    Então loginAdminAction deve retornar success=false após delay anti-força bruta.
```

```gherkin
Funcionalidade: Autorização em Server Actions de Mutação (US-S2-02)
  Cenário Outline: Bloquear chamada anônima em Server Actions administrativas
    Dado que o chamador NÃO possui cookie de sessão admin válido nem sessão Supabase
    Quando invocar diretamente "<action>"
    Então a action deve retornar erro de autorização ("Não autorizado")
    E nenhuma alteração deve ser persistida no banco de dados.

    Exemplos:
      | action                    |
      | createProductAction       |
      | updateProductAction       |
      | deleteProductAction       |
      | toggleProductStockAction  |
      | updateStoreSettingsAction |
      | createCategoryAction      |
      | deleteCategoryAction      |
```

```gherkin
Funcionalidade: Validação Zod & Atomicidade (US-S2-03)
  Cenário: Rejeitar WhatsApp inválido em updateStoreSettingsAction
    Dado que a artesã está autenticada como admin
    Quando enviar whatsappNumber="11999" (menos de 10 dígitos) para updateStoreSettingsAction
    Então StoreSettingsSchema deve rejeitar o payload
    E retornar success=false com mensagem de erro de validação.

  Cenário: Rejeitar ID não-UUID em ações por ID
    Dado que a artesã está autenticada como admin
    Quando chamar deleteProductAction("id-invalido") ou deleteCategoryAction("id-invalido")
    Então a action deve retornar success=false sem consultar o Prisma.
```

```gherkin
Funcionalidade: Feedback Fidedigno na UI Admin (US-S2-04)
  Cenário: Falha ao salvar configurações não exibe "Salvo"
    Dado que a artesã está em /admin/configuracoes
    Quando updateStoreSettingsAction retornar { success: false, error: "Erro de validação" }
    Então a UI NÃO deve exibir o estado "Salvo"
    E deve exibir alerta visual com a mensagem de erro retornada.

  Cenário: Falha ao excluir peça no Dashboard reverte lista
    Dado que a artesã está em /admin e confirma exclusão de uma peça
    Quando deleteProductAction retornar { success: false, error: "..." }
    Então a peça deve permanecer/ser restaurada na lista
    E um alerta de erro deve ser exibido no banner.
```

```gherkin
Funcionalidade: Higiene DevOps & Health Check (US-S2-05)
  Cenário: Health check reporta indisponibilidade do banco
    Dado que DATABASE_URL está configurado mas o PostgreSQL está inacessível
    Quando GET /api/health for chamado
    Então o status HTTP deve ser 503
    E o JSON deve conter status="degraded" e database="error".
```

