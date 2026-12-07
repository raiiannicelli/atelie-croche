# 📦 ÉPICOS DO PROJETO — ATELIÊ DE CROCHÊ
*Elaborado por: Rosita (Product Owner & BDD Specialist)*  
*Alinhamento: Morgan (PRD) & Rick (Tech Lead)*  
*Versão: 1.0.0*

---

## Sumário dos Épicos de Desenvolvimento

```text
┌────────────────────────────────────────────────────────────────────────┐
│                   MAPA DE ÉPICOS: ATELIÊ DE CROCHÊ                     │
├────────────────────────────────┬───────────────────────────────────────┤
│ ÉPICO 1: VITRINE PÚBLICA       │ Navegação, catálogo visual, filtros   │
│          & PÁGINA DO PRODUTO   │ por categoria e detalhes da peça.     │
├────────────────────────────────┼───────────────────────────────────────┤
│ ÉPICO 2: SACOLA & CHECKOUT     │ Gerenciamento de itens locais Zustand │
│          CONVERSACIONAL WHATSAPP│ e geração do link e mensagem para zap│
├────────────────────────────────┼───────────────────────────────────────┤
│ ÉPICO 3: COCKPIT ADMIN LOJISTA │ Autenticação Supabase, CRUD simples   │
│          ("ZERO CODE")         │ de produtos, upload de fotos e estoque│
├────────────────────────────────┼───────────────────────────────────────┤
│ ÉPICO 4: CONFIGURAÇÕES & DADOS │ Número de WhatsApp, chave PIX,        │
│          DO ATELIÊ             │ dados cadastrais e logs de conversão. │
└────────────────────────────────┴───────────────────────────────────────┘
```

---

### ÉPICO 1: Vitrine Pública & Visualização de Peças
- **Objetivo:** Oferecer uma vitrine ultrarrápida (Next.js Server Components), mobile-first, com carregamento instantâneo de fotos das peças de crochê, sem exigir login ou download de aplicativo.
- **Entregáveis:**
  1. Header acolhedor com logo do Ateliê, busca e botão flutuante da Sacola.
  2. Filtro visual por categorias (Bolsas, Mesa Posta, Amigurumis, Vestuário, Decoração).
  3. Card de Produto com imagem otimizada (`next/image`), título, preço, badge de disponibilidade (*Pronta Entrega* ou *Sob Encomenda*).
  4. Modal/Página de Detalhes da Peça com galeria de fotos, seleção de cores em chips e botão *"Adicionar à Sacola"*.

---

### ÉPICO 2: Sacola Local (Zustand) & Checkout WhatsApp-First
- **Objetivo:** Permitir que o cliente selecione múltiplos itens, altere quantidades e gere o pedido formatado com 1 clique para o WhatsApp da artesã sem qualquer fricção de cadastro.
- **Entregáveis:**
  1. Drawer/Gaveta lateral de Sacola com estado mantido em `localStorage` via Zustand.
  2. Ajuste de quantidade (+ / -) e remoção de itens com recálculo automático de subtotal.
  3. Campos rápidos e opcionais no rodapé da sacola: *"Seu Nome"* e *"Observações / Cor desejada"*.
  4. Botão de ação primária com ícone do WhatsApp que gera a URL codificada e limpa: `https://wa.me/55...`.
  5. Disparo de eventos analíticos (`add_to_cart`, `whatsapp_checkout_click`).

---

### ÉPICO 3: Cockpit Administrativo do Lojista ("Zero Code")
- **Objetivo:** Fornecer à artesã uma área de gestão de produtos simples como um aplicativo, muito mais rápida e sem o peso de código do WordPress.
- **Entregáveis:**
  1. Tela de login limpa `/admin` protegida por Supabase Auth.
  2. Tabela/Cards de Produtos com foto miniatura, preço, estoque e switch ativar/desativar.
  3. Formulário de Novo/Editar Produto:
     - Título, Categoria e Preço.
     - Toggle: *Pronta Entrega* vs *Sob Encomenda (com seletor de dias de produção)*.
     - Upload direto de fotos (com crop/compressão automática e envio ao Supabase Storage).
     - Campo de Cores/Variações (adicionar palavras-chave separadas por vírgula).
     - Botão Salvar com feedback visual instantâneo.
  4. Ações rápidas: Duplicar produto e Deletar produto.

---

### ÉPICO 4: Configurações do Ateliê & Métricas Básicas
- **Objetivo:** Centralizar os dados operacionais da artesã para que ela não dependa de desenvolvedor para mudar o telefone ou chave PIX.
- **Entregáveis:**
  1. Tela `/admin/configuracoes`: Campo para editar o número de WhatsApp com validação de DDD brasileiro, nome do ateliê, chave PIX e texto de saudação.
  2. Tela `/admin/pedidos`: Lista dos últimos pedidos clicados para o WhatsApp para controle visual da artesã.
