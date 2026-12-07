# 🛡️ SDD-SPEC — SPEC-DRIVEN DEVELOPMENT SPECIFICATION
**Ateliê de Crochê: Contratos Técnicos, Schemas Prisma, Zod & Zustand**  
*Elaborado por: Rick (Tech Lead & Chief Architect)*  
*Versão: 1.0.0*

---

## 1. Schema do Banco de Dados (Prisma + PostgreSQL Supabase)

O schema a seguir implementa a nomenclatura relacional `snake_case` com suporte nativo a Supabase RLS:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model Store {
  id               String       @id @default(uuid()) @db.Uuid
  ownerId          String       @unique @map("owner_id") @db.Uuid
  name             String       @db.VarChar(120)
  slug             String       @unique @db.VarChar(80)
  whatsappNumber   String       @map("whatsapp_number") @db.VarChar(20)
  pixKey           String?      @map("pix_key") @db.VarChar(100)
  greetingMessage  String?      @default("Olá, Ateliê! Gostaria de fazer o seguinte pedido:") @map("greeting_message") @db.Text
  bannerUrl        String?      @map("banner_url") @db.Text
  avatarUrl        String?      @map("avatar_url") @db.Text
  active           Boolean      @default(true)
  createdAt        DateTime     @default(now()) @map("created_at")
  updatedAt        DateTime     @updatedAt @map("updated_at")

  categories       Category[]
  products         Product[]
  orders           Order[]

  @@map("stores")
}

model Category {
  id           String     @id @default(uuid()) @db.Uuid
  storeId      String     @map("store_id") @db.Uuid
  name         String     @db.VarChar(80)
  slug         String     @db.VarChar(80)
  displayOrder Int        @default(0) @map("display_order")
  active       Boolean    @default(true)
  createdAt    DateTime   @default(now()) @map("created_at")

  store        Store      @relation(fields: [storeId], references: [id], onDelete: Cascade)
  products     Product[]

  @@unique([storeId, slug])
  @@map("categories")
}

model Product {
  id               String         @id @default(uuid()) @db.Uuid
  storeId          String         @map("store_id") @db.Uuid
  categoryId       String?        @map("category_id") @db.Uuid
  title            String         @db.VarChar(150)
  slug             String         @db.VarChar(160)
  description      String?        @db.Text
  price            Decimal        @db.Decimal(10, 2)
  promotionalPrice Decimal?       @map("promotional_price") @db.Decimal(10, 2)
  isMadeToOrder    Boolean        @default(false) @map("is_made_to_order")
  productionDays   Int?           @default(5) @map("production_days")
  availableColors  String[]       @default([]) @map("available_colors")
  availableSizes   String[]       @default([]) @map("available_sizes")
  inStock          Boolean        @default(true) @map("in_stock")
  featured         Boolean        @default(false)
  active           Boolean        @default(true)
  createdAt        DateTime       @default(now()) @map("created_at")
  updatedAt        DateTime       @updatedAt @map("updated_at")

  store            Store          @relation(fields: [storeId], references: [id], onDelete: Cascade)
  category         Category?      @relation(fields: [categoryId], references: [id], onDelete: SetNull)
  images           ProductImage[]

  @@unique([storeId, slug])
  @@index([storeId, active, inStock])
  @@map("products")
}

model ProductImage {
  id           String   @id @default(uuid()) @db.Uuid
  productId    String   @map("product_id") @db.Uuid
  imageUrl     String   @map("image_url") @db.Text
  displayOrder Int      @default(0) @map("display_order")
  isCover      Boolean  @default(false) @map("is_cover")
  createdAt    DateTime @default(now()) @map("created_at")

  product      Product  @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([productId, displayOrder])
  @@map("product_images")
}

model Order {
  id            String   @id @default(uuid()) @db.Uuid
  storeId       String   @map("store_id") @db.Uuid
  orderCode     String   @unique @map("order_code") @db.VarChar(20)
  customerName  String?  @map("customer_name") @db.VarChar(100)
  customerNote  String?  @map("customer_note") @db.Text
  totalAmount   Decimal  @map("total_amount") @db.Decimal(10, 2)
  itemsPayload  Json     @map("items_payload")
  status        String   @default("dispatched_to_whatsapp") @db.VarChar(30)
  createdAt     DateTime @default(now()) @map("created_at")

  store         Store    @relation(fields: [storeId], references: [id], onDelete: Cascade)

  @@index([storeId, createdAt])
  @@map("orders")
}
```

---

## 2. Contratos de Validação com Zod

```typescript
// src/lib/validations/product.ts
import { z } from "zod";

export const ProductUpsertSchema = z.object({
  title: z.string().min(3, "O nome da peça deve ter pelo menos 3 caracteres").max(120),
  categoryId: z.string().uuid("Categoria inválida").optional().nullable(),
  price: z.coerce.number().positive("O preço deve ser maior que zero"),
  promotionalPrice: z.coerce.number().positive("Preço promocional inválido").optional().nullable(),
  isMadeToOrder: z.boolean().default(false),
  productionDays: z.coerce.number().int().min(1, "Mínimo 1 dia").max(90).optional().nullable(),
  availableColors: z.array(z.string()).default([]),
  availableSizes: z.array(z.string()).default([]),
  description: z.string().max(1000).optional().nullable(),
  inStock: z.boolean().default(true),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  images: z.array(z.string().url()).min(1, "Envie pelo menos 1 foto da peça de crochê")
});

export type ProductUpsertInput = z.infer<typeof ProductUpsertSchema>;

// src/lib/validations/store.ts
export const StoreSettingsSchema = z.object({
  name: z.string().min(3).max(80),
  whatsappNumber: z.string().regex(/^\d{10,11}$/, "Informe o WhatsApp com DDD (apenas números, 10 ou 11 dígitos)"),
  pixKey: z.string().max(100).optional().nullable(),
  greetingMessage: z.string().max(300).optional().nullable()
});

export type StoreSettingsInput = z.infer<typeof StoreSettingsSchema>;
```

---

## 3. Estado da Sacola com Zustand (`useCartStore`)

```typescript
// src/lib/store/useCartStore.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string; // unique item key: `${productId}-${selectedColor}-${selectedSize}`
  productId: string;
  title: string;
  price: number;
  imageUrl: string;
  selectedColor?: string;
  selectedSize?: string;
  isMadeToOrder: boolean;
  productionDays?: number;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: Omit<CartItem, "quantity" | "id">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  getTotalItems: () => number;
  getTotalAmount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: (newItem) => {
        const itemKey = `${newItem.productId}-${newItem.selectedColor || "padrao"}-${newItem.selectedSize || "unico"}`;
        const existing = get().items.find((i) => i.id === itemKey);

        if (existing) {
          set({
            items: get().items.map((i) =>
              i.id === itemKey ? { ...i, quantity: i.quantity + 1 } : i
            ),
            isOpen: true
          });
        } else {
          set({
            items: [...get().items, { ...newItem, id: itemKey, quantity: 1 }],
            isOpen: true
          });
        }
      },
      removeItem: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      updateQuantity: (id, delta) => {
        set({
          items: get().items
            .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
            .filter((i) => i.quantity > 0)
        });
      },
      clearCart: () => set({ items: [] }),
      toggleCart: () => set({ isOpen: !get().isOpen }),
      getTotalItems: () => get().items.reduce((acc, i) => acc + i.quantity, 0),
      getTotalAmount: () => get().items.reduce((acc, i) => acc + i.price * i.quantity, 0)
    }),
    {
      name: "croche-cart-storage"
    }
  )
);
```

---

## 4. Formatador da Mensagem do WhatsApp

```typescript
// src/lib/whatsapp.ts
import { CartItem } from "./store/useCartStore";

interface BuildWhatsAppUrlParams {
  phone: string; // Ex: "11987654321"
  orderCode: string; // Ex: "#PED-4821"
  items: CartItem[];
  total: number;
  customerName?: string;
  customerNote?: string;
}

export function buildWhatsAppOrderUrl({
  phone,
  orderCode,
  items,
  total,
  customerName,
  customerNote
}: BuildWhatsAppUrlParams): string {
  const cleanPhone = phone.replace(/\D/g, "");
  const formattedPhone = cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`;

  let message = `Olá, Ateliê! Gostaria de fazer a seguinte encomenda:\n\n`;
  message += `🧶 *Pedido ${orderCode}*\n`;

  items.forEach((item) => {
    const variantInfo = [];
    if (item.selectedColor) variantInfo.push(`Cor: ${item.selectedColor}`);
    if (item.selectedSize) variantInfo.push(`Tam: ${item.selectedSize}`);
    const variantStr = variantInfo.length ? ` (${variantInfo.join(" | ")})` : "";
    const deliveryTag = item.isMadeToOrder ? ` [Sob Encomenda - ${item.productionDays || 5}d]` : ` [Pronta Entrega]`;

    const subtotal = (item.price * item.quantity).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });

    message += `• ${item.quantity}x ${item.title}${variantStr} - ${subtotal}${deliveryTag}\n`;
  });

  const formattedTotal = total.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

  message += `\n💰 *Total: ${formattedTotal}*`;

  if (customerName && customerName.trim()) {
    message += `\n👤 *Cliente:* ${customerName.trim()}`;
  }

  if (customerNote && customerNote.trim()) {
    message += `\n💬 *Observação:* ${customerNote.trim()}`;
  }

  message += `\n\nPoderia me confirmar a disponibilidade e o valor do frete?`;

  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
}
```

---

## 5. Políticas de Segurança Supabase (Row Level Security SQL)

```sql
-- Habilitar RLS em todas as tabelas
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- 1. Leitura Pública (Vitrine sem login)
CREATE POLICY "Public Read Categories" ON categories
  FOR SELECT USING (active = true);

CREATE POLICY "Public Read Products" ON products
  FOR SELECT USING (active = true);

CREATE POLICY "Public Read Product Images" ON product_images
  FOR SELECT USING (true);

CREATE POLICY "Public Read Store Info" ON stores
  FOR SELECT USING (active = true);

-- 2. Escrita Restrita ao Lojista Autenticado
CREATE POLICY "Owner Manage Products" ON products
  FOR ALL TO authenticated
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()))
  WITH CHECK (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Owner Manage Categories" ON categories
  FOR ALL TO authenticated
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()))
  WITH CHECK (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Owner Manage Store Settings" ON stores
  FOR UPDATE TO authenticated
  USING (owner_id = auth.uid());

-- 3. Pedidos: Insert público (anônimo ao finalizar zap) e Leitura apenas do Lojista
CREATE POLICY "Public Can Create Orders" ON orders
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Owner Can View Orders" ON orders
  FOR SELECT TO authenticated
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));
```
