# 📝 BACKLOG & USER STORIES (INVEST + BDD)
**Ateliê de Crochê: Histórias de Usuário & Contratos de Aceitação**  
*Elaborado por: Rosita (Product Owner)*  
*Status: Pronto para Desenvolvimento* | *Versão: 1.0.0*

---

## Story US-01: Visualização do Catálogo de Peças de Crochê
> **Como** cliente navegando pelo smartphone a partir do Instagram,  
> **Quero** visualizar as fotos das peças de crochê com seus preços e prazos de produção de forma rápida,  
> **Para que** eu possa escolher o que gosto sem precisar criar conta ou fazer login.

**Check INVEST:** I ✓ · N ✓ · V ✓ · E ✓ · S ✓ · T ✓

```gherkin
Funcionalidade: Vitrine Pública e Navegação de Peças
  Como cliente sem cadastro
  Quero explorar o catálogo de crochê
  Para escolher peças e tirar dúvidas

  Cenário: Acesso ao catálogo com filtro por categoria
    Dado que a cliente acessou a página inicial da vitrine
    Quando clicar no botão da categoria "Mesa Posta"
    Então a lista de produtos deve ser filtrada exibindo apenas peças dessa categoria
    E cada card de produto deve exibir imagem de capa, título, preço em reais e badge de disponibilidade.

  Cenário: Visualização de peça sob encomenda
    Dado que a cliente visualiza o produto "Sousplat Rendado"
    Quando o produto possuir "is_made_to_order = true" com "production_days = 7"
    Então deve ser exibida a tag amarela "Sob Encomenda: 7 dias de confecção"
    E a cliente deve ter clareza de que a peça será confeccionada após o pedido.
```

---

## Story US-02: Seleção de Peças e Gestão da Sacola Local
> **Como** cliente interessada em comprar produtos de crochê,  
> **Quero** adicionar diferentes peças na minha sacola escolhendo a cor desejada,  
> **Para que** eu veja o valor total acumulado antes de chamar a artesã no WhatsApp.

**Check INVEST:** I ✓ · N ✓ · V ✓ · E ✓ · S ✓ · T ✓

```gherkin
Funcionalidade: Sacola de Compras sem Login (Zustand)
  Como cliente
  Quero gerenciar meus itens selecionados
  Para consolidar minha encomenda

  Cenário: Adicionar produto com cor específica à sacola
    Dado que a cliente está na página da "Bolsa Clutch Náutica"
    Quando selecionar a cor "Terracota"
    E clicar em "Adicionar à Sacola"
    Então o contador da sacola flutuante deve atualizar de "0" para "1"
    E a gaveta da sacola deve abrir mostrando a foto, nome, cor "Terracota" e preço de R$ 189,00.

  Cenário: Alterar quantidade dentro da sacola
    Dado que a cliente possui 1 item de "Sousplat Clássico" (R$ 35,00) na sacola
    Quando clicar no botão "+" de quantidade para 4 unidades
    Então a quantidade deve ser atualizada para "4"
    E o subtotal daquele item deve calcular automaticamente "R$ 140,00"
    E o valor total da sacola deve refletir R$ 140,00.
```

---

## Story US-03: Finalização do Pedido e Envio para o WhatsApp
> **Como** cliente pronta para encomendar,  
> **Quero** clicar em "Finalizar Pedido no WhatsApp" e ser direcionada para o chat do ateliê com a mensagem preenchida,  
> **Para que** a artesã saiba exatamente o que encomendei sem eu ter que digitar tudo à mão.

**Check INVEST:** I ✓ · N ✓ · V ✓ · E ✓ · S ✓ · T ✓

```gherkin
Funcionalidade: Envio de Pedido Estruturado ao WhatsApp
  Como cliente com itens na sacola
  Quero enviar o pedido em 1 clique
  Para combinar frete e pagamento diretamente com a artesã

  Cenário: Finalização de pedido com múltiplos itens
    Dado que a cliente possui na sacola:
      | Produto              | Variação        | Quantidade | Preço Unit |
      | Bolsa Clutch Náutica | Cor: Terracota  | 1          | R$ 189,00  |
      | Porta-copos Folha    | Cor: Verde Musgo| 2          | R$ 15,00   |
    E preencheu o campo de nome com "Beatriz Lins"
    Quando clicar no botão verde "Finalizar Pedido no WhatsApp"
    Então o sistema deve registrar o pedido no banco de dados com ID curto "#PED-3012"
    E disparar o evento analítico "whatsapp_checkout_click"
    E abrir o aplicativo do WhatsApp com a mensagem formatada:
      """
      Olá, Ateliê! Gostaria de fazer a seguinte encomenda:

      🧶 *Pedido #PED-3012*
      • 1x Bolsa Clutch Náutica (Cor: Terracota) - R$ 189,00
      • 2x Porta-copos Folha (Cor: Verde Musgo) - R$ 30,00

      💰 *Total: R$ 219,00*
      👤 *Cliente:* Beatriz Lins

      Poderia me confirmar a disponibilidade e o valor do frete?
      """
```

---

## Story US-04: Cadastro Rápido de Peças pelo Celular no Cockpit Admin
> **Como** artesã e dona do ateliê,  
> **Quero** cadastrar um produto novo em menos de 1 minuto tirando foto do meu celular,  
> **Para que** ele apareça imediatamente na vitrine sem eu precisar entender de programação ou WordPress.

**Check INVEST:** I ✓ · N ✓ · V ✓ · E ✓ · S ✓ · T ✓

```gherkin
Funcionalidade: Cadastro Simples de Produto pelo Administrador
  Como artesã autenticada
  Quero publicar uma peça com facilidade
  Para alimentar minha vitrine sem complicação técnica

  Cenário: Cadastro bem-sucedido de peça com fotos
    Dado que a artesã está autenticada no painel "/admin"
    Quando clicar em "+ Novo Produto"
    E preencher "Título" com "Bolsa Baguete Fio Náutico"
    E selecionar "Categoria" como "Bolsas & Acessórios"
    E preencher "Preço" com "160.00"
    E marcar a opção "Pronta Entrega"
    E fazer upload de uma foto da peça
    E preencher as cores disponíveis "Preto, Cru, Caramelo"
    E clicar em "Publicar Produto"
    Então a imagem deve ser comprimida e salva no Supabase Storage
    E o produto deve ser gravado no PostgreSQL via Prisma
    E a artesã deve ver o aviso de sucesso "Peça publicada com sucesso!"
    E a peça deve estar visível na vitrine pública imediatamente.
```

---

## Story US-05: Configuração do WhatsApp e Chave PIX da Loja
> **Como** artesã,  
> **Quero** poder atualizar meu número de WhatsApp e chave PIX quando desejar,  
> **Para que** todos os novos pedidos sejam enviados para o meu número correto sem precisar de suporte técnico.

**Check INVEST:** I ✓ · N ✓ · V ✓ · E ✓ · S ✓ · T ✓

```gherkin
Funcionalidade: Gestão das Configurações do Ateliê
  Como artesã
  Quero editar meus dados de contato
  Para manter meus canais de atendimento em dia

  Cenário: Alteração do número de WhatsApp
    Dado que a artesã acessou "/admin/configuracoes"
    Quando alterar o campo "Número do WhatsApp" para "11987654321"
    E clicar em "Salvar Configurações"
    Então o número deve ser validado pelo schema Zod garantindo DDD + 9 dígitos
    E os novos cliques em "Pedir no WhatsApp" da vitrine pública devem direcionar para "5511987654321".
```
