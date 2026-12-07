# 📈 ESTRATÉGIA DE GROWTH & ANALYTICS — ATELIÊ DE CROCHÊ
*Elaborado por: Morgan (Growth Strategist & Product Manager)*  
*Status: Aprovado para Implementação* | *Versão: 1.0.0*

---

## 1. Estratégia de Produto DHM (Gibson Biddle)
*Conforme framework do PM3 (Delight, Hard-to-copy, Margin)*

### 1.1 Delight (O que encanta a cliente)
1. **Zero Espera e Zero Login:** O site abre em menos de 800ms no 4G/5G, sem modais de "Cadastre-se para comprar", sem banner invasivo.
2. **Visual Acolhedor & Tátil:** Fotos com zoom suave mostrando os pontos do crochê, texturas e cores reais em iluminação natural.
3. **Transparência Imediata de Prazos:** Badge claro verde (*"Pronta Entrega - Envio em 24h"*) ou amarelo (*"Feito sob Encomenda - 7 dias úteis de produção"*), evitando frustração.
4. **Sacola Flutuante com 1-Clique WhatsApp:** Resumo limpo, cálculo automático e mensagem montada com carinho e emojis adequados.

### 1.2 Hard-to-Copy (O que torna a solução difícil de copiar)
1. **Engenharia de Payload Conversacional do WhatsApp:** O link gerado para o WhatsApp não é apenas um texto solto; ele carrega o ID único do pedido, as variações de cor/tamanho de forma legível e tags UTM para a artesã saber de onde o cliente veio (ex: se veio do Story da bolsa ou do Post do feed).
2. **Arquitetura Leve e Escalável (Next.js + Zustand + Supabase):** Concorrentes que usam plugins pesados de WordPress sofrem com lentidão e erros em dias de lançamento de coleção. A nossa vitrine suporta picos de tráfego do Instagram sem cair.
3. **Simplicidade Radical no Backoffice:** Enquanto outros sistemas exigem cadastrar "SKU, peso cúbico, alíquota de ICMS", o nosso admin pede apenas: Foto, Nome, Preço, Categoria e Tipo de Entrega.

### 1.3 Margin (Como o produto maximiza rentabilidade)
1. **Zero Taxa por Transação:** Como a transação final ocorre via WhatsApp/PIX direto da artesã, ela não perde 4% a 8% para gateways de pagamento ou plataformas de marketplace (Elo7, Mercado Livre, Shopee).
2. **Infraestrutura com Custo Próximo a Zero:** Hospedagem no plano free da Vercel + Supabase (PostgreSQL gratuito até 500MB e 50k usuários mensais).

---

## 2. North Star Metric & Árvore de Métricas
*Conforme framework North Star Metric do PM3*

```
┌────────────────────────────────────────────────────────────────────────┐
│                          NORTH STAR METRIC                             │
│       Pedidos de Crochê Encaminhados ao WhatsApp (Semanais)            │
│         (Weekly Dispatched WhatsApp Orders with Cart Items)            │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         │                         │                         │
         ▼                         ▼                         ▼
┌──────────────────┐      ┌──────────────────┐      ┌──────────────────┐
│ INPUT 1: TRAÇÃO  │      │ INPUT 2: VITRINE │      │ INPUT 3: EFICÁCIA│
│ Sessões no       │      │ Taxa de Adição à │      │ Conversão Sacola │
│ Catálogo via     │      │ Sacola (% com    │      │ ➔ Clique no      │
│ Link da Bio/Post │      │ >= 1 item)       │      │ WhatsApp (>= 35%)│
└──────────────────┘      └──────────────────┘      └──────────────────┘
```

### Vision Statement da North Star
> *"Transformar cada post e visualização de peça no Instagram em um pedido pronto e qualificado na palma da mão da artesã no WhatsApp."*

---

## 3. Funil de Conversão & Instrumentação de Eventos (Analytics)

Para permitir tráfego pago (Meta Ads para Instagram) e mensuração precisa sem ferir a privacidade da cliente:

| Etapa | Nome do Evento | Gatilho | Parâmetros Enviados |
| :--- | :--- | :--- | :--- |
| **Descoberta** | `page_view` | Abertura do catálogo | `page_path`, `source` (ex: instagram, bio, direct) |
| **Exploração** | `view_item` | Clique para abrir os detalhes da peça de crochê | `item_id`, `item_name`, `category`, `price`, `delivery_type` |
| **Seleção** | `add_to_cart` | Seleção de cor/tamanho e clique em "Adicionar" | `item_id`, `variant_color`, `variant_size`, `price`, `quantity` |
| **Abertura da Sacola** | `view_cart` | Abertura da gaveta da sacola | `cart_total_value`, `cart_items_count` |
| **CONVERSÃO CORE** | `whatsapp_checkout_click` | Clique em "Finalizar Pedido no WhatsApp" | `order_id`, `total_amount`, `items_summary`, `customer_name_filled` |

### Rastreamento Meta Pixel & Google Analytics 4 (GA4)
No arquivo `src/lib/analytics.ts`, o disparo do evento `whatsapp_checkout_click` envia simultaneamente:
- **Meta Pixel:** `fbq('track', 'Contact', { content_name: 'WhatsApp Order', value: total, currency: 'BRL' })` e opcionalmente `fbq('track', 'Purchase', ...)` para campanhas de conversão.
- **GA4:** `gtag('event', 'generate_lead', { value: total, currency: 'BRL', items: cartItems })`.

---

## 4. Táticas de Tração & Alavancas de Growth

1. **Lançamento de Coleções ("Drops de Crochê"):**
   - A artesã programa no Instagram a data do Drop (ex: *"Sexta-feira às 19h: Drop de 10 Bolsas Náuticas Exclusivas"*).
   - O catálogo possui a tag de status "Em Breve" ou "Disponível".
   - Gera senso de urgência e esgotamento rápido.
2. **QR Code Elegante em Cartões de Agradecimento e Embalagens:**
   - Toda encomenda enviada contém uma tag em papel kraft com QR Code direcionando para a vitrine digital para recompras ou indicações de amigas.
3. **Botão de Compartilhamento Direto da Peça:**
   - Em cada produto, há o botão *"Enviar para uma amiga no WhatsApp"*, com link direto da peça (`/produto/bolsa-mandala-terracota`).
