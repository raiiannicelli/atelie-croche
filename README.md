# 🧶 Ateliê de Crochê — Catálogo Conversacional WhatsApp-First

Vitrine e-commerce ultrarrápida e sem fricção para ateliês de crochê e artesanato manual, desenvolvida sobre a stack oficial da Software House.

## 🚀 Filosofia de Produto
- **Zero Login para o Cliente:** A cliente navega pelo celular, escolhe cores e tamanhos, adiciona à sacola flutuante e despacha o pedido formatado com 1 clique direto para o WhatsApp do ateliê.
- **Zero Código para a Artesã:** Cockpit administrativo intuitivo (mobile-first), permitindo cadastrar produtos, subir fotos da câmera e definir se é *Pronta Entrega* ou *Sob Encomenda* sem a complexidade técnica do WordPress.
- **Modelo de Venda Direta:** E-commerce tradicional de produtos físicos, sem assinaturas, com fechamento humanizado via PIX/WhatsApp.

---

## 🛠️ Stack Tecnológica (`.agents/stack/web/node.yaml`)
- **Linguagem:** TypeScript
- **Frontend:** React 18+ / Next.js 14+ (App Router, Tailwind CSS, Shadcn UI)
- **Estado da Sacola:** Zustand (`persist` em `localStorage`)
- **Backend / ORM:** Node.js (Server Actions) + Prisma ORM + Zod
- **Banco de Dados:** PostgreSQL via Supabase com Row Level Security (RLS)
- **Armazenamento de Fotos:** Supabase Storage (Bucket `product-images`)

---

## 📚 Documentação Técnica & de Negócio
- [PITCH Executivo](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/PITCH.md)
- [Estratégia de Growth & Analytics](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/GROWTH.md)
- [PRD - Requisitos de Produto](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/PRD.md)
- [Épicos de Desenvolvimento](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/EPICO.md)
- [Backlog & Critérios BDD](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/BACKLOG.md)
- [ADR - Decisões de Arquitetura](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/ADR.md)
- [SDD-SPEC - Schemas Prisma & Zod](file:///home/rai-moratto/Documents/projetos/software-house/software-house/projects/atelie-croche/docs/SDD-SPEC.md)
