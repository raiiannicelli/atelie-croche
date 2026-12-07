# 📋 PRD — DOCUMENTO DE REQUISITOS DE PRODUTO
**Ateliê de Crochê: Vitrine Digital & Cockpit Administrativo Simplificado**  
*Elaborado por: Morgan (Product Manager)*  
*Status: Aprovado* | *Versão: 1.0.0*

---

## 1. Visão Geral do Produto
O **ZapCrochê (Ateliê de Crochê)** é uma vitrine e-commerce de canal direto desenhada especificamente para artesãs e pequenos ateliês de crochê manual. 
Elimina 100% da barreira de login para compradores e transforma o carrinho de compras em uma mensagem formatada e estruturada enviada para o WhatsApp oficial do ateliê. 
Para a administradora, oferece um cockpit de gestão de produtos, imagens e categorias sem complexidade de código, com facilidade superior ao WordPress.

---

## 2. Jornadas Principais de Usuário

### 2.1 Jornada do Cliente (Compradora) — 3 Passos (Zero Fricção)
1. **Passo 1 (Descoberta):** Acessa a vitrine diretamente pelo link da bio (`ateliecroche.com.br` ou subdomínio). Visualiza as peças em cards visuais com fotos de alta qualidade, preço, categoria e badge ("Pronta Entrega" ou "Sob Encomenda - X dias").
2. **Passo 2 (Seleção):** Clica na peça, visualiza fotos adicionais em carrossel, escolhe a cor desejada (ex: Terracota, Cru, Mostarda) e clica em **"Adicionar à Sacola"**.
3. **Passo 3 (Despacho WhatsApp):** Abre a sacola flutuante, confere os itens, informa opcionalmente seu nome e uma observação, e clica no botão principal **"Finalizar Pedido no WhatsApp"**. O WhatsApp abre imediatamente com o texto pré-escrito contendo todo o resumo.

### 2.2 Jornada da Administradora (Artesã) — Gestão sem Dificuldade
1. **Autenticação Direta:** Acessa `/admin` e entra com e-mail e senha cadastrados no Supabase Auth.
2. **Dashboard Visual:** Vê a lista de produtos com foto miniatura, nome, preço e um botão switch fácil para ativar/desativar o produto ou marcar como esgotado.
3. **Cadastro em 45 segundos:** Clica em "+ Novo Produto".
   - Título (ex: Sousplat Rendado Algodão)
   - Categoria (Mesa Posta)
   - Preço (R$ 35,00)
   - Modalidade: [x] Sob Encomenda (Prazo: 5 dias)
   - Fotos: Clica e sobe do celular (armazena no Supabase Storage).
   - Cores disponíveis (chips rápidos).
   - Clica em "Publicar".
4. **Configurações Gerais:** Atualiza com facilidade o número de WhatsApp que recebe os pedidos, nome da loja e chave PIX de recebimento.

---

## 3. Matriz MoSCoW de Requisitos

### Must Have (Obrigatório para o MVP)
- [x] **Catálogo Público Responsivo:** Visualização em grid mobile-first com filtros por categoria e busca por nome.
- [x] **Identificação de Modalidade:** Badge visual obrigatório em cada produto: *Pronta Entrega* vs *Sob Encomenda (X dias)*.
- [x] **Sacola sem Login (Zustand):** Adicionar/remover peças, alterar quantidade e selecionar variante de cor/tamanho sem autenticação.
- [x] **Gerador de Mensagem WhatsApp:** Formatação de texto rica com emojis, quebra de linha limpa, subtotal calculado e encode para URL do WhatsApp.
- [x] **Cockpit Admin Lojista:** CRUD de produtos, upload de fotos no Supabase Storage e gerenciamento de status ativo/inativo.
- [x] **Configuração do WhatsApp do Ateliê:** Definição do número de telefone de destino com DDD.

### Should Have (Importante para a 2ª iteração)
- [ ] **Múltiplas Fotos por Produto:** Carrossel de até 4 imagens por peça.
- [ ] **Histórico de Pedidos Despachados:** Registro no banco dos cliques de pedido para a artesã ver métricas de vendas mensais.
- [ ] **Badge de 'Mais Vendido' / 'Destaque':** Destaque de 3 peças na página inicial.

### Could Have (Desejável no Futuro)
- [ ] **Cálculo de Frete Simulado via API Melhor Envio / Correios**.
- [ ] **Integração com Link de Pagamento PIX Copia-e-Cola automático**.

### Won't Have (Fora de Escopo - Explicitamente Proibido)
- [ ] ❌ Login, cadastro ou senha para clientes compradores.
- [ ] ❌ Assinaturas recorrentes ou planos mensais para o cliente final.
- [ ] ❌ Gateways de pagamento intermediários com taxas retidas (Mercado Pago, Stripe, Pagar.me) no checkout.
- [ ] ❌ Painel inchado estilo WordPress com dezenas de menus inúteis.
