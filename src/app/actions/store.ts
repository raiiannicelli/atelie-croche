"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/auth";
import { isDatabaseConfigured, slugify } from "@/lib/utils";
import {
  CategoryCreateSchema,
  StoreSettingsSchema,
  UuidSchema,
} from "@/lib/validations/store";
import { StoreSettings } from "@/types";
import { INITIAL_STORE_SETTINGS } from "@/data/mock-products";

export async function getStoreSettingsAction(): Promise<StoreSettings> {
  try {
    if (!isDatabaseConfigured()) {
      return INITIAL_STORE_SETTINGS;
    }

    const { prisma } = await import("@/lib/prisma");
    const store = await prisma.store.findFirst({ where: { active: true } });

    if (!store) {
      return INITIAL_STORE_SETTINGS;
    }

    return {
      name: store.name,
      whatsappNumber: store.whatsappNumber,
      pixKey: store.pixKey || "",
      greetingMessage: store.greetingMessage || "",
      instagramHandle: store.instagramHandle || "@ateliefioetrama",
    };
  } catch (error) {
    console.error("[getStoreSettingsAction] Error:", error);
    return INITIAL_STORE_SETTINGS;
  }
}

export async function updateStoreSettingsAction(data: Partial<StoreSettings>) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return { success: false, error: session.error };
  }

  const parsed = StoreSettingsSchema.safeParse(data);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || "Dados de configuração inválidos.";
    return { success: false, error: firstError };
  }

  try {
    if (!isDatabaseConfigured()) {
      return { success: true };
    }

    const { prisma } = await import("@/lib/prisma");
    const store = await prisma.store.findFirst({ where: { active: true } });

    if (store) {
      await prisma.store.update({
        where: { id: store.id },
        data: {
          name: parsed.data.name,
          whatsappNumber: parsed.data.whatsappNumber,
          pixKey: parsed.data.pixKey ?? store.pixKey,
          greetingMessage: parsed.data.greetingMessage ?? store.greetingMessage,
          instagramHandle: parsed.data.instagramHandle ?? store.instagramHandle,
        },
      });
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/configuracoes");

    return { success: true };
  } catch (error) {
    console.error("[updateStoreSettingsAction] Error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao atualizar configurações",
    };
  }
}

export async function getCategoriesAction() {
  try {
    if (!isDatabaseConfigured()) {
      const { INITIAL_CATEGORIES } = await import("@/data/mock-products");
      return INITIAL_CATEGORIES;
    }

    const { prisma } = await import("@/lib/prisma");
    const store = await prisma.store.findFirst({ where: { active: true } });

    if (!store) return [];

    const categories = await prisma.category.findMany({
      where: { storeId: store.id, active: true },
      orderBy: { displayOrder: "asc" },
      include: {
        _count: {
          select: { products: { where: { active: true } } },
        },
      },
    });

    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      displayOrder: c.displayOrder,
      active: c.active,
      productsCount: c._count?.products || 0,
    }));
  } catch (error) {
    console.error("[getCategoriesAction] Error:", error);
    return [];
  }
}

export async function createCategoryAction(name: string) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return { success: false, error: session.error };
  }

  const parsed = CategoryCreateSchema.safeParse({ name });
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || "Nome da categoria inválido.";
    return { success: false, error: firstError };
  }

  try {
    const trimmed = parsed.data.name;
    const slug = slugify(trimmed);

    if (!isDatabaseConfigured()) {
      return { success: true, category: { id: `cat-${Date.now()}`, name: trimmed, slug } };
    }

    const { prisma } = await import("@/lib/prisma");
    const store = await prisma.store.findFirst({ where: { active: true } });

    if (!store) {
      return { success: false, error: "Loja não encontrada." };
    }

    const existing = await prisma.category.findFirst({
      where: { storeId: store.id, slug },
    });

    if (existing) {
      if (!existing.active) {
        const reactivated = await prisma.category.update({
          where: { id: existing.id },
          data: { active: true, name: trimmed },
        });
        revalidatePath("/");
        revalidatePath("/admin");
        revalidatePath("/admin/configuracoes");
        return { success: true, category: reactivated };
      }
      return { success: false, error: "Uma categoria com este nome já existe." };
    }

    const count = await prisma.category.count({ where: { storeId: store.id } });

    const newCategory = await prisma.category.create({
      data: {
        storeId: store.id,
        name: trimmed,
        slug,
        displayOrder: count,
        active: true,
      },
    });

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/configuracoes");

    return { success: true, category: newCategory };
  } catch (error) {
    console.error("[createCategoryAction] Error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao criar categoria.",
    };
  }
}

export async function deleteCategoryAction(id: string) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return { success: false, error: session.error };
  }

  try {
    if (!isDatabaseConfigured()) {
      return { success: true };
    }

    const parsedId = UuidSchema.safeParse(id);
    if (!parsedId.success) {
      return { success: false, error: "ID de categoria inválido." };
    }

    const { prisma } = await import("@/lib/prisma");

    await prisma.category.update({
      where: { id: parsedId.data },
      data: { active: false },
    });

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/configuracoes");

    return { success: true };
  } catch (error) {
    console.error("[deleteCategoryAction] Error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao remover categoria.",
    };
  }
}
