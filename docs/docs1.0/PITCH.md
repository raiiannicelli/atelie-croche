# 🧶 PITCH DE PRODUTO — ATELIÊ DE CROCHÊ
**Catálogo Digital Conversacional & Checkout WhatsApp-First (Zero Fricção)**  
*Elaborado por: Morgan (Product Manager, Requirements Analyst & Growth Strategist)*  
*Revisado por: Rick (Tech Lead & Chief Architect)*  
*Status: Aprovado para Desenvolvimento* | *Versão: 1.0.0*

---

## 1. Visão Executiva & Tese de Negócio

### 1.1 O Desafio no Varejo de Crochê & Artesanato
O mercado de crochê moderno (bolsas em fio náutico, sousplat de mesa posta, amigurumis e moda praia) movimenta milhões no Brasil, impulsionado pelo apelo visual no Instagram e TikTok. No entanto, a jornada de venda é extremamente ineficiente:

- **O Caos do "Direct/WhatsApp sem Contexto":** A artesã posta a foto no Instagram e recebe 30 mensagens idênticas: *"Qual o preço?"*, *"Tem na cor mostarda?"*, *"Qual o prazo de entrega?"*. Ela passa metade do seu dia digitando respostas repetidas em vez de produzir peças.
- **A Fricção do E-commerce Tradicional:** Lojas virtuais convencionais (Shopify, Nuvemshop, WooCommerce) forçam o cliente a:
  1. Criar conta com senha e confirmar e-mail.
  2. Preencher formulários cadastrais longos.
  3. Calcular frete genérico que muitas vezes não reflete o frete real ou a entrega local combinada.
  *Resultado:* Taxa de abandono de carrinho superior a **80%** em compras por impulso via celular.
- **A Bipolaridade do Estoque de Crochê:** O crochê não é um produto industrializado. Ele possui duas modalidades vitais:
  1. **Pronta Entrega:** Peça já tecida e disponível para envio imediato.
  2. **Sob Encomenda:** Feito sob medida, onde o cliente escolhe cor/medidas e existe um prazo de confecção (ex: 5 a 10 dias úteis). Os e-commerces tradicionais não tratam essa distinção de forma clara e acolhedora.

### 1.2 A Solução: Ateliê de Crochê Digital (Zero Fricção)
Uma **Vitrine Digital Ultrarrápida e Mobile-First**, sem login para o cliente, focada em encanto visual e simplicidade cirúrgica:

1. **Para o Cliente (100% Sem Login):** O cliente clica no link da bio do Instagram, vê as fotos em alta resolução das peças, sabe de imediato se é pronta entrega ou encomenda, seleciona cor/tamanho, adiciona à sacola flutuante e clica em **"Finalizar no WhatsApp"**.
2. **Para a Artesã (WhatsApp Estruturado):** O WhatsApp dela recebe a mensagem perfeita: lista de peças, cores, quantidades, valor total somado e o nome do cliente. Basta ela responder: *"Oi Mariana! Peça confirmada, o frete fica R$ 15 e minha chave PIX é esta..."*.
3. **Para a Administração (Como um WordPress, mas limpo e sem código):** Um painel onde a artesã entra pelo celular, clica em "+ Novo Produto", sobe a foto da câmera, digita o nome, preço e dias de produção, e clica em Salvar. Pronto! Sem plugins quebrados, sem PHP, sem lentidão.

---

## 2. Perfil de Cliente Ideal (ICP) & Personas

### 2.1 Persona Compradora (Cliente Final)
- **Perfil:** Mulheres de 22 a 55 anos, consumidoras ativas de decoração, moda consciente, presentes afetivos e maternidade (enxoval/amigurumis).
- **Comportamento:** Acessam 95%+ das vezes via smartphone a partir do Instagram Stories ou links enviados por amigas.
- **Dores:** Preguiça de criar conta em sites desconhecidos; medo de comprar artesanato e vir na cor errada; pressa para saber se chega a tempo para presentear.
- **Expectativa:** Ver fotos nítidas da trama do crochê, entender as medidas e falar diretamente com a artesã pelo WhatsApp para tirar dúvidas de cor e frete.

### 2.2 Persona Lojista / Administradora (A Artesã)
- **Perfil:** Empreendedora criativa solo ou com 1 ajudante. Não tem conhecimento técnico de programação nem tempo para cursos de gestão de e-commerce.
- **Dispositivo Principal:** Smartphone (cadastra produtos enquanto espera peças secarem ou no intervalo do ateliê).
- **Necessidade Crítica:** Não quer lidar com hospedagem, erros 500, plugins do WordPress ou painéis cheios de jargões técnicos.

---

## 3. Proposta Única de Valor (UVP)

> *"A beleza do seu crochê em um catálogo online instantâneo: seu cliente escolhe as peças e manda o pedido pronto no seu WhatsApp — sem cadastro, sem senhas e sem complicação."*

---

## 4. As Categorias Canônicas de Produtos de Crochê

O sistema nasce estruturado para os 5 pilares do nicho artesanal:

| Categoria | Exemplo de Produtos | Atributos/Variantes Típicas | Modalidade Predominante |
| :--- | :--- | :--- | :--- |
| **Bolsas & Acessórios** | Bolsa Clutch Náutica, Tote Bag, Baguete | Cor do fio (Cru, Terracota, Preto), Tipo de alça (Corrente, Couro, Crochê) | Pronta Entrega & Encomenda |
| **Mesa Posta & Cozinha** | Sousplat Clássico, Porta-copos, Cesta de Pão | Kit com 4, 6 ou 8 peças, Cores de fio 100% algodão | Sob Encomenda (Prazo: 5-7 dias) |
| **Amigurumis & Maternidade** | Ursinho Soninho, Naninhas, Chocalhos | Nome personalizado para bordar, Cores pastéis | Sob Encomenda (Prazo: 10-15 dias) |
| **Moda & Praia** | Biquínis, Croppeds, Saídas de Praia | Tamanho (P, M, G), Forro (Com forro / Sem forro) | Sob Encomenda |
| **Casa & Decoração** | Cestos Organizadores, Mantas, Almofadas | Tamanho (P, M, G em cm), Fio de Malha ou Algodão | Pronta Entrega & Encomenda |

---

## 5. Core Value Loop do Produto

```
[Artesã posta fotos da peça finalizada no Instagram]
                       ↓
[Seguidor clica no link da Bio e abre o Catálogo Instantâneo (Next.js)]
                       ↓
[Cliente navega sem login, seleciona cor/tamanho e adiciona à Sacola (Zustand)]
                       ↓
[Clique em "Enviar Pedido no WhatsApp" com payload formatado e somado]
                       ↓
[Artesã recebe o pedido no WhatsApp (+55 43 98405-3641), confirma frete e passa chave PIX]
                       ↓
[Venda Concluída em 3 minutos + Produto arquivado ou mantido na vitrine]
```

---

## 6. Configurações de Contato & Chamada para Ação (WhatsApp)

- **Número Oficial de Atendimento/Vendas:** `+55 43 98405-3641` (ou `(43) 98405-3641`)
- **Link Direto (wa.me):** [https://wa.me/5543984053641](https://wa.me/5543984053641)
- **Ação Principal (CTA):** Botão "Finalizar no WhatsApp" / "Tirar Dúvidas no WhatsApp" direcionando diretamente para este contato com os dados da sacola e mensagem inicial contextualizada.
