import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const {
  mockRequireAdminSession,
  mockVerifyEnvAdminCredentials,
  mockSetAdminSessionCookie,
  mockClearAdminSessionCookie,
  mockRevalidatePath,
  mockRedirect,
  mockPrisma,
  mockSupabaseAuth,
} = vi.hoisted(() => {
  const mockPrismaObj = {
    store: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    category: {
      count: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    product: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    productImage: {
      deleteMany: vi.fn(),
      createMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      create: vi.fn(),
    },
    $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) => cb(mockPrismaObj)),
  };

  return {
    mockRequireAdminSession: vi.fn(),
    mockVerifyEnvAdminCredentials: vi.fn(),
    mockSetAdminSessionCookie: vi.fn(),
    mockClearAdminSessionCookie: vi.fn(),
    mockRevalidatePath: vi.fn(),
    mockRedirect: vi.fn((url: string) => {
      throw new Error(`NEXT_REDIRECT:${url}`);
    }),
    mockPrisma: mockPrismaObj,
    mockSupabaseAuth: {
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
    },
  };
});

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: mockSupabaseAuth,
  }),
}));

vi.mock("@/lib/auth", () => ({
  requireAdminSession: mockRequireAdminSession,
  verifyEnvAdminCredentials: mockVerifyEnvAdminCredentials,
  setAdminSessionCookie: mockSetAdminSessionCookie,
  clearAdminSessionCookie: mockClearAdminSessionCookie,
}));

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

vi.mock("next/navigation", () => ({
  redirect: mockRedirect,
}));

import {
  createProductAction,
  updateProductAction,
  deleteProductAction,
  toggleProductStockAction,
  getProductsAction,
  getProductByIdAction,
} from "../products";
import {
  updateStoreSettingsAction,
  createCategoryAction,
  deleteCategoryAction,
  getStoreSettingsAction,
  getCategoriesAction,
} from "../store";
import { loginAdminAction, logoutAdminAction } from "../auth";

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";
const VALID_PRODUCT_PAYLOAD = {
  title: "Bolsa Clutch Mandala",
  categoryId: VALID_UUID,
  price: 189,
  promotionalPrice: null,
  description: "Bolsa tecida à mão com fio náutico premium.",
  isMadeToOrder: false,
  productionDays: 5,
  availableColors: "Terracota, Cru",
  availableSizes: "M",
  imageUrl: "https://example.com/bolsa.webp",
  inStock: true,
  featured: false,
};

describe("Server Actions — Segurança, Validação Zod & Fluxos", () => {
  const originalDbUrl = process.env.DATABASE_URL;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.DATABASE_URL = "postgresql://postgres:secret@db.supabase.co:5432/postgres";
  });

  afterEach(() => {
    process.env.DATABASE_URL = originalDbUrl;
  });

  it("bloqueia todas as 7 actions de mutação quando chamador não está autorizado", async () => {
    mockRequireAdminSession.mockResolvedValue({
      authorized: false,
      error: "Não autorizado",
    });

    expect(await createProductAction(VALID_PRODUCT_PAYLOAD)).toEqual({
      success: false,
      error: "Não autorizado",
    });
    expect(await updateProductAction(VALID_UUID, VALID_PRODUCT_PAYLOAD)).toEqual({
      success: false,
      error: "Não autorizado",
    });
    expect(await deleteProductAction(VALID_UUID)).toEqual({
      success: false,
      error: "Não autorizado",
    });
    expect(await toggleProductStockAction(VALID_UUID, true)).toEqual({
      success: false,
      error: "Não autorizado",
    });
    expect(
      await updateStoreSettingsAction({ name: "Ateliê", whatsappNumber: "11987654321" })
    ).toEqual({
      success: false,
      error: "Não autorizado",
    });
    expect(await createCategoryAction("Bolsas")).toEqual({
      success: false,
      error: "Não autorizado",
    });
    expect(await deleteCategoryAction(VALID_UUID)).toEqual({
      success: false,
      error: "Não autorizado",
    });

    expect(mockPrisma.product.create).not.toHaveBeenCalled();
    expect(mockPrisma.store.update).not.toHaveBeenCalled();
  });

  it("rejeita IDs inválidos (não-UUID) sem consultar Prisma", async () => {
    mockRequireAdminSession.mockResolvedValue({ authorized: true });

    expect(await deleteProductAction("id-invalido")).toEqual({
      success: false,
      error: "ID de produto inválido.",
    });
    expect(await toggleProductStockAction("id-invalido", true)).toEqual({
      success: false,
      error: "ID de produto inválido.",
    });
    expect(await updateProductAction("id-invalido", VALID_PRODUCT_PAYLOAD)).toEqual({
      success: false,
      error: "ID de produto inválido.",
    });
    expect(await deleteCategoryAction("id-invalido")).toEqual({
      success: false,
      error: "ID de categoria inválido.",
    });
    expect(await getProductByIdAction("id-invalido")).toBeNull();
    expect(mockPrisma.product.update).not.toHaveBeenCalled();
  });

  it("updateStoreSettingsAction rejeita WhatsApp inválido via StoreSettingsSchema", async () => {
    mockRequireAdminSession.mockResolvedValue({ authorized: true });

    const res = await updateStoreSettingsAction({
      name: "Ateliê Fio & Trama",
      whatsappNumber: "11999",
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain("WhatsApp");
    expect(mockPrisma.store.update).not.toHaveBeenCalled();
  });

  it("updateStoreSettingsAction atualiza loja autenticada com payload válido", async () => {
    mockRequireAdminSession.mockResolvedValue({ authorized: true });
    mockPrisma.store.findFirst.mockResolvedValueOnce({
      id: VALID_UUID,
      name: "Antigo",
      whatsappNumber: "11999999999",
      pixKey: null,
      greetingMessage: null,
      instagramHandle: null,
    });

    const res = await updateStoreSettingsAction({
      name: "Ateliê Fio & Trama",
      whatsappNumber: "11987654321",
      pixKey: "pix@atelie.com.br",
    });

    expect(res).toEqual({ success: true });
    expect(mockPrisma.store.update).toHaveBeenCalledTimes(1);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/admin/configuracoes");
  });

  it("updateProductAction usa $transaction ao atualizar produto e galeria", async () => {
    mockRequireAdminSession.mockResolvedValue({ authorized: true });
    mockPrisma.store.findFirst.mockResolvedValueOnce({ id: VALID_UUID });
    mockPrisma.category.count.mockResolvedValueOnce(1);
    mockPrisma.category.findUnique.mockResolvedValueOnce({ id: VALID_UUID });
    mockPrisma.product.update.mockResolvedValueOnce({ id: VALID_UUID });

    const res = await updateProductAction(VALID_UUID, {
      ...VALID_PRODUCT_PAYLOAD,
      gallery: [{ imageUrl: "https://example.com/1.webp", colorName: "Cru", isCover: true }],
    });

    expect(res.success).toBe(true);
    expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
    expect(mockPrisma.productImage.deleteMany).toHaveBeenCalledWith({
      where: { productId: VALID_UUID },
    });
    expect(mockPrisma.productImage.createMany).toHaveBeenCalledTimes(1);
  });

  it("createCategoryAction cria categoria nova e deleteCategoryAction desativa", async () => {
    mockRequireAdminSession.mockResolvedValue({ authorized: true });
    mockPrisma.store.findFirst.mockResolvedValueOnce({ id: VALID_UUID });
    mockPrisma.category.findFirst.mockResolvedValueOnce(null);
    mockPrisma.category.count.mockResolvedValueOnce(2);
    mockPrisma.category.create.mockResolvedValueOnce({
      id: VALID_UUID,
      name: "Tapetes",
      slug: "tapetes",
    });

    const created = await createCategoryAction("Tapetes");
    expect(created.success).toBe(true);

    const deleted = await deleteCategoryAction(VALID_UUID);
    expect(deleted).toEqual({ success: true });
    expect(mockPrisma.category.update).toHaveBeenCalledWith({
      where: { id: VALID_UUID },
      data: { active: false },
    });
  });

  it("getProductsAction, getStoreSettingsAction e getCategoriesAction retornam fallback em mock-mode", async () => {
    process.env.DATABASE_URL = "";
    const products = await getProductsAction();
    const settings = await getStoreSettingsAction();
    const categories = await getCategoriesAction();

    expect(products.length).toBeGreaterThan(0);
    expect(settings.name).toBeTruthy();
    expect(categories.length).toBeGreaterThan(0);
  });

  it("loginAdminAction e logoutAdminAction validam credenciais e gerenciam sessão", async () => {
    const emptyForm = new FormData();
    expect(await loginAdminAction(null, emptyForm)).toEqual({
      success: false,
      error: "Informe seu e-mail e senha.",
    });

    const validForm = new FormData();
    validForm.set("email", "artesa@atelie.com.br");
    validForm.set("password", "secret");
    mockVerifyEnvAdminCredentials.mockReturnValueOnce(true);

    expect(await loginAdminAction(null, validForm)).toEqual({ success: true });
    expect(mockSetAdminSessionCookie).toHaveBeenCalledWith("artesa@atelie.com.br");

    await expect(logoutAdminAction()).rejects.toThrow("NEXT_REDIRECT:/admin/login");
    expect(mockClearAdminSessionCookie).toHaveBeenCalled();
  });

  it("loginAdminAction retorna erro para credenciais inválidas", async () => {
    const badForm = new FormData();
    badForm.set("email", "errado@atelie.com.br");
    badForm.set("password", "errada");
    mockVerifyEnvAdminCredentials.mockReturnValueOnce(false);

    const res = await loginAdminAction(null, badForm);
    expect(res.success).toBe(false);
    expect(res.error).toContain("Credenciais inválidas");
  });

  it("createProductAction e toggleProductStockAction persistem no Prisma quando autenticados", async () => {
    mockRequireAdminSession.mockResolvedValue({ authorized: true });
    mockPrisma.store.findFirst.mockResolvedValue({ id: VALID_UUID });
    mockPrisma.category.count.mockResolvedValue(1);
    mockPrisma.category.findUnique.mockResolvedValue({ id: VALID_UUID });
    mockPrisma.product.create.mockResolvedValue({ id: VALID_UUID, title: "Bolsa Clutch Mandala" });
    mockPrisma.product.update.mockResolvedValue({ id: VALID_UUID, inStock: false });

    const created = await createProductAction(VALID_PRODUCT_PAYLOAD);
    expect(created.success).toBe(true);
    expect(mockPrisma.product.create).toHaveBeenCalledTimes(1);

    const toggled = await toggleProductStockAction(VALID_UUID, true);
    expect(toggled).toEqual({ success: true, inStock: false });

    const deleted = await deleteProductAction(VALID_UUID);
    expect(deleted).toEqual({ success: true, id: VALID_UUID });
  });

  it("getProductsAction e getProductByIdAction consultam Prisma e mapeiam relações", async () => {
    const now = new Date();
    mockPrisma.store.findFirst.mockResolvedValue({ id: VALID_UUID });
    mockPrisma.category.count.mockResolvedValue(1);
    mockPrisma.product.findMany.mockResolvedValueOnce([
      {
        id: VALID_UUID,
        title: "Bolsa",
        slug: "bolsa",
        categoryId: VALID_UUID,
        category: { name: "Bolsas" },
        price: 150,
        promotionalPrice: null,
        description: "Desc",
        isMadeToOrder: false,
        productionDays: 5,
        availableColors: ["Cru"],
        availableSizes: [],
        inStock: true,
        featured: false,
        active: true,
        images: [{ id: "img-1", imageUrl: "https://example.com/1.webp", colorName: "Cru", isCover: true }],
        createdAt: now,
      },
    ]);

    const list = await getProductsAction();
    expect(list).toHaveLength(1);
    expect(list[0].categoryName).toBe("Bolsas");

    mockPrisma.product.findUnique.mockResolvedValueOnce({
      id: VALID_UUID,
      title: "Bolsa",
      slug: "bolsa",
      categoryId: VALID_UUID,
      category: { name: "Bolsas" },
      price: 150,
      promotionalPrice: 120,
      description: null,
      isMadeToOrder: true,
      productionDays: 7,
      availableColors: [],
      availableSizes: [],
      inStock: true,
      featured: true,
      active: true,
      images: [],
      createdAt: now,
    });

    const one = await getProductByIdAction(VALID_UUID);
    expect(one?.promotionalPrice).toBe(120);
  });

  it("getStoreSettingsAction, getCategoriesAction e createCategoryAction (reativação/duplicata) com Prisma", async () => {
    mockRequireAdminSession.mockResolvedValue({ authorized: true });
    mockPrisma.store.findFirst.mockResolvedValue({
      id: VALID_UUID,
      name: "Ateliê Real",
      whatsappNumber: "11987654321",
      pixKey: "pix@real.com",
      greetingMessage: "Oi!",
      instagramHandle: "@real",
    });

    const settings = await getStoreSettingsAction();
    expect(settings.name).toBe("Ateliê Real");

    mockPrisma.category.findMany.mockResolvedValueOnce([
      { id: VALID_UUID, name: "Bolsas", slug: "bolsas", displayOrder: 0, active: true, _count: { products: 3 } },
    ]);
    const cats = await getCategoriesAction();
    expect((cats[0] as { productsCount?: number }).productsCount).toBe(3);

    // Reativação de categoria inativa
    mockPrisma.category.findFirst.mockResolvedValueOnce({ id: VALID_UUID, active: false });
    mockPrisma.category.update.mockResolvedValueOnce({ id: VALID_UUID, active: true, name: "Tapetes" });
    const reactivated = await createCategoryAction("Tapetes");
    expect(reactivated.success).toBe(true);

    // Duplicata ativa
    mockPrisma.category.findFirst.mockResolvedValueOnce({ id: VALID_UUID, active: true });
    const dup = await createCategoryAction("Tapetes");
    expect(dup.success).toBe(false);

    // Nome inválido
    const invalidCat = await createCategoryAction("A");
    expect(invalidCat.success).toBe(false);
  });

  it("ensureStoreAndCategories cria loja e categorias padrão e auto-semeia catálogo vazio", async () => {
    mockPrisma.store.findFirst.mockResolvedValueOnce(null);
    mockPrisma.store.create.mockResolvedValueOnce({ id: VALID_UUID });
    mockPrisma.category.count.mockResolvedValueOnce(0);
    mockPrisma.category.create.mockResolvedValue({ id: VALID_UUID });
    mockPrisma.product.findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);
    mockPrisma.category.findMany.mockResolvedValueOnce([
      { id: VALID_UUID, slug: "bolsas" },
    ]);
    mockPrisma.product.create.mockResolvedValue({ id: VALID_UUID });

    const seeded = await getProductsAction();
    expect(seeded).toEqual([]);
    expect(mockPrisma.store.create).toHaveBeenCalledTimes(1);
    expect(mockPrisma.product.create).toHaveBeenCalled();
  });

  it("updateProductAction atualiza cover única quando gallery está ausente", async () => {
    mockRequireAdminSession.mockResolvedValue({ authorized: true });
    mockPrisma.store.findFirst.mockResolvedValueOnce({ id: VALID_UUID });
    mockPrisma.category.count.mockResolvedValueOnce(1);
    mockPrisma.category.findUnique.mockResolvedValueOnce(null);
    mockPrisma.category.findFirst.mockResolvedValueOnce({ id: VALID_UUID });
    mockPrisma.product.update.mockResolvedValueOnce({ id: VALID_UUID });
    mockPrisma.productImage.findFirst.mockResolvedValueOnce({ id: "img-cover" });
    mockPrisma.productImage.update.mockResolvedValueOnce({ id: "img-cover" });

    const res = await updateProductAction(VALID_UUID, VALID_PRODUCT_PAYLOAD);
    expect(res.success).toBe(true);
    expect(mockPrisma.productImage.update).toHaveBeenCalledTimes(1);
  });

  it("actions de mutação autenticadas funcionam em modo mock sem DATABASE_URL", async () => {
    process.env.DATABASE_URL = "";
    mockRequireAdminSession.mockResolvedValue({ authorized: true });

    expect((await createProductAction(VALID_PRODUCT_PAYLOAD)).success).toBe(true);
    expect((await updateProductAction("prod-1", VALID_PRODUCT_PAYLOAD)).success).toBe(true);
    expect((await deleteProductAction("prod-1")).success).toBe(true);
    expect((await toggleProductStockAction("prod-1", true)).success).toBe(true);
    expect(
      (await updateStoreSettingsAction({ name: "Ateliê", whatsappNumber: "11987654321" })).success
    ).toBe(true);
    expect((await createCategoryAction("Decoração")).success).toBe(true);
    expect((await deleteCategoryAction("cat-2")).success).toBe(true);
    expect(await getProductByIdAction("prod-1")).not.toBeNull();
  });

  it("trata erros inesperados do Prisma retornando success=false", async () => {
    mockRequireAdminSession.mockResolvedValue({ authorized: true });
    mockPrisma.product.update.mockRejectedValueOnce(new Error("DB down"));

    const del = await deleteProductAction(VALID_UUID);
    expect(del.success).toBe(false);

    mockPrisma.product.update.mockRejectedValueOnce(new Error("DB down"));
    const toggle = await toggleProductStockAction(VALID_UUID, true);
    expect(toggle.success).toBe(false);

    mockPrisma.category.update.mockRejectedValueOnce(new Error("DB down"));
    const delCat = await deleteCategoryAction(VALID_UUID);
    expect(delCat.success).toBe(false);
  });

  it("loginAdminAction e logoutAdminAction autenticam e encerram sessão via Supabase", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://demo.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    mockVerifyEnvAdminCredentials.mockReturnValueOnce(false);
    mockSupabaseAuth.signInWithPassword.mockResolvedValueOnce({
      data: { user: { id: "u1", email: "artesa@supabase.co" } },
      error: null,
    });

    const form = new FormData();
    form.set("email", "artesa@supabase.co");
    form.set("password", "senha-supabase");
    expect(await loginAdminAction(null, form)).toEqual({ success: true });
    expect(mockSetAdminSessionCookie).toHaveBeenCalledWith("artesa@supabase.co");

    mockSupabaseAuth.signOut.mockResolvedValueOnce({});
    await expect(logoutAdminAction()).rejects.toThrow("NEXT_REDIRECT:/admin/login");
    expect(mockSupabaseAuth.signOut).toHaveBeenCalled();
  });

  it("getProductsAction, getProductByIdAction, getStoreSettingsAction e getCategoriesAction fazem fallback em erro de DB", async () => {
    mockPrisma.store.findFirst.mockRejectedValue(new Error("DB offline"));
    mockPrisma.product.findUnique.mockRejectedValueOnce(new Error("DB offline"));

    expect((await getProductsAction()).length).toBeGreaterThan(0);
    expect(await getProductByIdAction(VALID_UUID)).toBeNull();
    expect((await getStoreSettingsAction()).name).toBeTruthy();
    expect(await getCategoriesAction()).toEqual([]);
  });

  it("updateStoreSettingsAction, createCategoryAction e createProductAction tratam erros de banco", async () => {
    mockRequireAdminSession.mockResolvedValue({ authorized: true });
    mockPrisma.store.findFirst.mockRejectedValueOnce(new Error("DB error"));
    expect(
      (await updateStoreSettingsAction({ name: "Ateliê", whatsappNumber: "11987654321" })).success
    ).toBe(false);

    mockPrisma.store.findFirst.mockResolvedValueOnce(null);
    expect((await createCategoryAction("Tapetes")).success).toBe(false);

    mockPrisma.store.findFirst.mockRejectedValueOnce(new Error("DB error"));
    expect((await createProductAction(VALID_PRODUCT_PAYLOAD)).success).toBe(false);

    mockPrisma.store.findFirst.mockRejectedValueOnce(new Error("DB error"));
    expect((await updateProductAction(VALID_UUID, VALID_PRODUCT_PAYLOAD)).success).toBe(false);
  });
});
