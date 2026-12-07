# 🏛 ARCHITECTURAL DECISION RECORDS (ADR)
**Ateliê de Crochê: Arquitetura Técnica, Decisões de Stack & Segurança**  
*Elaborado por: Rick (Tech Lead & Chief Architect)*  
*Stack Base: `.agents/stack/web/node.yaml`* | *Versão: 1.0.0*

---

## Sumário das Decisões Sequenciais

| ADR | Título | Status | Impacto Principal |
| :--- | :--- | :--- | :--- |
| **ADR-001** | Seleção da Stack & Arquitetura Headless (Next.js + Zustand + Supabase) | Aprovado | Catálogo público sem login (SSR/ISR) e Sacola rápida mantida no cliente. |
| **ADR-002** | Modelagem de Dados Relacional snake_case & Prisma ORM | Aprovado | Estrutura otimizada para crochê (Pronta Entrega vs Sob Encomenda, cores). |
| **ADR-003** | Arquitetura do Cockpit Admin: Supabase Auth + Storage (Vs. WordPress) | Aprovado | Gestão de produtos sem PHP, sem plugins e com upload direto do celular. |
| **ADR-004** | Mitigação OWASP Top 10 & Protocolo Sanitizado de Payload WhatsApp | Aprovado | Blindagem de RLS no PostgreSQL, validação estrita com Zod e encoding seguro. |

---

### ADR-001: Seleção da Stack & Arquitetura Headless

#### Status
Aprovado

#### Contexto
O cliente necessita de uma vitrine de e-commerce para artesanato em crochê onde os compradores navegam sem login, adicionam itens à sacola e fecham o pedido no WhatsApp. A solução precisa ser ultrarrápida no celular (onde a maioria dos acessos ocorre a partir do Instagram).

#### Decisão
1. **Framework:** Next.js 14+ (App Router) com TypeScript.
2. **Gerenciamento de Estado da Sacola:** **Zustand** com persistência em `localStorage` (`cart-storage`).
   - *Por que não sessão no banco ou cookies pesados?* A cliente não está logada; armazenar a sacola no navegador garante latência zero ao adicionar/remover produtos, sem requisições desnecessárias ao servidor.
3. **Vitrine Pública:** Renderizada com React Server Components (RSC) e revalidação sob demanda (ISR - Incremental Static Regeneration).
4. **Camada de Estilo:** Tailwind CSS + Shadcn UI (componentes acessíveis, responsivos e fáceis de manter).

#### Consequências
- Tempo de carregamento da vitrine < 600ms (LCP).
- Zero custo de banco de dados para consultas repetidas de navegação.

---

### ADR-002: Modelagem de Dados Relacional snake_case & Prisma ORM

#### Status
Aprovado

#### Contexto
A Software House exige banco relacional PostgreSQL com convenção estrita de nomenclatura `snake_case` para tabelas e colunas, além de tipagem ponta a ponta com Zod + Prisma.

#### Decisão
Adotar o Prisma ORM mapeando as tabelas com `@map` para garantir fidelidade ao PostgreSQL snake_case:
- `stores`: Configuração do ateliê (nome, slug, whatsapp_number, pix_key, message_template).
- `categories`: Categorias do crochê (nome, slug, display_order, active).
- `products`: Peças de crochê (store_id, category_id, title, slug, description, price, promotional_price, is_made_to_order, production_days, in_stock, active).
- `product_images`: URLs de imagens no Supabase Storage com ordem de exibição.
- `orders`: Registro histórico dos cliques de finalização para WhatsApp (order_code, customer_name, total_amount, items_payload, status).

#### Consequências
- Integridade referencial garantida pelo PostgreSQL.
- Tipos TypeScript gerados automaticamente pelo Prisma Client para consumo no backend e frontend.

---

### ADR-003: Arquitetura do Cockpit Admin (Vs. WordPress)

#### Status
Aprovado

#### Contexto
O usuário solicitou: *"criar a área de administrador que irá poder atualizar produtos, características e etc sem dificuldade e complexidade de código, como um WordPress"*.

#### Decisão
Rejeitamos categoricamente o WordPress/WooCommerce monolítico (PHP, banco `wp_posts` desnormalizado, plugins vulneráveis e painel confuso) e implementamos um **Cockpit Administrativo Dedicado em Next.js (App Router) integrado ao Supabase Auth & Storage**:
1. **Autenticação:** Supabase Auth via cookie HttpOnly seguro. Apenas a artesã tem login.
2. **Upload de Imagens:** Upload direto via Supabase Storage API para o bucket `product-images`. As imagens são convertidas para WebP no cliente antes do upload para economizar banda e acelerar o catálogo.
3. **Campos Flexíveis:** Variações de cores e tamanhos tratadas como arrays de strings simples (`available_colors: string[]`), eliminando o inferno de matrizes de atributos do WooCommerce que confundem lojistas iniciantes.

#### Consequências
- A artesã opera o painel pelo navegador do celular com fluidez de app nativo.
- Zero manutenção de servidor: sem atualizações de segurança de plugins PHP.

---

### ADR-004: Mitigação OWASP Top 10 & Protocolo Sanitizado de Payload WhatsApp

#### Status
Aprovado

#### Decisão
1. **Broken Access Control (A01:2021):** 
   - Row Level Security (RLS) ativado em 100% das tabelas do Supabase.
   - Políticas públicas permitem apenas `SELECT` em produtos e categorias onde `active = true` e `in_stock = true`.
   - Modificações (`INSERT`, `UPDATE`, `DELETE`) só são autorizadas se `auth.uid() = store.owner_id`.
2. **Injection (A03:2021):** 
   - Todas as queries de banco são tratadas com parametrização rígida via Prisma ORM.
   - Schemas Zod validam estritamente todos os inputs no frontend e no backend.
3. **Payload WhatsApp Anti-Quebra:**
   - A geração da URL do WhatsApp ocorre através de função utilitária dedicada (`encodeURIComponent`), garantindo que quebras de linha (`\n`), emojis e caracteres especiais não corrompam o link em dispositivos iOS ou Android.
