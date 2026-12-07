import { describe, it, expect, afterEach } from "vitest";
import {
  StoreSettingsSchema,
  CategoryCreateSchema,
  UuidSchema,
} from "../validations/store";
import { ProductFormSchema } from "../validations/product";
import { slugify, formatCurrency, isDatabaseConfigured, cn } from "../utils";

describe("Validações Zod & Utilitários", () => {
  const originalDbUrl = process.env.DATABASE_URL;

  afterEach(() => {
    process.env.DATABASE_URL = originalDbUrl;
  });

  it("StoreSettingsSchema valida telefone DDD (10 ou 11 dígitos) e limites", () => {
    const valid = StoreSettingsSchema.safeParse({
      name: "Ateliê Fio & Trama",
      whatsappNumber: "11987654321",
      pixKey: "pix@atelie.com.br",
      greetingMessage: "Olá!",
      instagramHandle: "@atelie",
    });
    expect(valid.success).toBe(true);

    const invalidPhone = StoreSettingsSchema.safeParse({
      name: "Ateliê Fio & Trama",
      whatsappNumber: "11999",
    });
    expect(invalidPhone.success).toBe(false);

    const invalidName = StoreSettingsSchema.safeParse({
      name: "AB",
      whatsappNumber: "11987654321",
    });
    expect(invalidName.success).toBe(false);
  });

  it("CategoryCreateSchema exige entre 2 e 80 caracteres", () => {
    expect(CategoryCreateSchema.safeParse({ name: "Mesa Posta" }).success).toBe(true);
    expect(CategoryCreateSchema.safeParse({ name: "A" }).success).toBe(false);
    expect(CategoryCreateSchema.safeParse({ name: "x".repeat(81) }).success).toBe(false);
  });

  it("UuidSchema valida UUIDs v4 corretamente", () => {
    expect(UuidSchema.safeParse("550e8400-e29b-41d4-a716-446655440000").success).toBe(true);
    expect(UuidSchema.safeParse("id-invalido").success).toBe(false);
  });

  it("ProductFormSchema valida produto completo e rejeita preço <= 0", () => {
    const valid = ProductFormSchema.safeParse({
      title: "Bolsa Clutch Náutica",
      categoryId: "550e8400-e29b-41d4-a716-446655440000",
      price: 189.9,
      description: "Peça artesanal feita em fio náutico resistente.",
      isMadeToOrder: true,
      productionDays: 7,
      availableColors: "Terracota, Cru",
      imageUrl: "https://example.com/foto.webp",
    });
    expect(valid.success).toBe(true);

    const badPrice = ProductFormSchema.safeParse({
      title: "Bolsa Clutch Náutica",
      categoryId: "550e8400-e29b-41d4-a716-446655440000",
      price: 0,
      description: "Peça artesanal feita em fio náutico resistente.",
      availableColors: "Terracota",
      imageUrl: "https://example.com/foto.webp",
    });
    expect(badPrice.success).toBe(false);
  });

  it("slugify normaliza acentos e espaços", () => {
    expect(slugify("Bolsas & Acessórios de Verão!")).toBe("bolsas-acessorios-de-verao");
  });

  it("formatCurrency e cn funcionam corretamente", () => {
    expect(formatCurrency(189)).toContain("189,00");
    expect(cn("p-2", false && "hidden", "text-sm")).toBe("p-2 text-sm");
  });

  it("isDatabaseConfigured detecta placeholders vs URL real", () => {
    process.env.DATABASE_URL = "";
    expect(isDatabaseConfigured()).toBe(false);

    process.env.DATABASE_URL = "postgresql://postgres:your-db-password@host/postgres";
    expect(isDatabaseConfigured()).toBe(false);

    process.env.DATABASE_URL = "postgresql://postgres:realpass@db.supabase.co:5432/postgres";
    expect(isDatabaseConfigured()).toBe(true);
  });
});
