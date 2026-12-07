"use server";

import { revalidatePath } from "next/cache";
import { type Prisma, type PrismaClient } from "@prisma/client";
import { requireAdminSession } from "@/lib/auth";
import { isDatabaseConfigured, slugify } from "@/lib/utils";
import { ProductFormSchema, ProductFormValues } from "@/lib/validations/product";
import { UuidSchema } from "@/lib/validations/store";
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from "@/data/mock-products";
import { Product } from "@/types";

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: {
    category: true;
    images: true;
  };
}>;

async function ensureStoreAndCategories(prisma: PrismaClient) {
  let store = await prisma.store.findFirst({ where: { active: true } });

  if (!store) {
    store = await prisma.store.create({
      data: {
        ownerId: "00000000-0000-0000-0000-000000000001",
        name: "Ateliê de Crochê",
        slug: "atelie-croche",
        whatsappNumber: "5511999999999",
        pixKey: "contato@ateliecroche.com.br",
        greetingMessage: "Olá, Ateliê! Gostaria de encomendar as seguintes peças:",
        active: true,
      },
    });
  }

  const catCount = await prisma.category.count({ where: { storeId: store.id } });
  if (catCount === 0) {
    const validCats = INITIAL_CATEGORIES.filter((c) => c.slug !== "todas");
    for (let i = 0; i < validCats.length; i++) {
      const c = validCats[i];
      await prisma.category.create({
        data: {
          storeId: store.id,
          name: c.name,
          slug: c.slug,
          displayOrder: i,
          active: true,
        },
      });
    }
  }

  return store;
}

export async function getProductsAction(): Promise<Product[]> {
  try {
    if (!isDatabaseConfigured()) {
      return INITIAL_PRODUCTS;
    }

    const { prisma } = await import("@/lib/prisma");
    const store = await ensureStoreAndCategories(prisma);

    const dbProducts = await prisma.product.findMany({
      where: { storeId: store.id, active: true },
      include: {
        category: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!dbProducts || dbProducts.length === 0) {
      const categories = await prisma.category.findMany({ where: { storeId: store.id } });
      const catMap = new Map<string, string>(categories.map((c) => [c.slug, c.id]));

      for (const p of INITIAL_PRODUCTS) {
        const catId = catMap.get(p.categoryId) || (categories[0] ? categories[0].id : null);
        await prisma.product.create({
          data: {
            storeId: store.id,
            categoryId: catId,
            title: p.title,
            slug: p.slug,
            description: p.description,
            price: p.price,
            promotionalPrice: p.promotionalPrice || null,
            isMadeToOrder: p.isMadeToOrder,
            productionDays: p.productionDays || 5,
            availableColors: p.availableColors || [],
            inStock: p.inStock,
            featured: p.featured || false,
            images: {
              create: p.images.map((url, idx) => ({
                imageUrl: url,
                displayOrder: idx,
                isCover: idx === 0,
              })),
            },
          },
        });
      }

      const seeded = await prisma.product.findMany({
        where: { storeId: store.id, active: true },
        include: {
          category: true,
          images: { orderBy: { displayOrder: "asc" } },
        },
        orderBy: { createdAt: "desc" },
      });

      return seeded.map(mapDbProductToClient);
    }

    return dbProducts.map(mapDbProductToClient);
  } catch (error) {
    console.error("[getProductsAction] Fallback to canonical catalog:", error);
    return INITIAL_PRODUCTS;
  }
}

export async function getProductByIdAction(id: string): Promise<Product | null> {
  try {
    if (!isDatabaseConfigured()) {
      const found = INITIAL_PRODUCTS.find((p) => p.id === id);
      return found || null;
    }

    const parsedId = UuidSchema.safeParse(id);
    if (!parsedId.success) {
      return null;
    }

    const { prisma } = await import("@/lib/prisma");
    const p = await prisma.product.findUnique({
      where: { id: parsedId.data },
      include: {
        category: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
    });

    if (!p) return null;
    return mapDbProductToClient(p);
  } catch (error) {
    console.error("[getProductByIdAction] Error:", error);
    return INITIAL_PRODUCTS.find((p) => p.id === id) || null;
  }
}

export async function createProductAction(data: ProductFormValues) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return { success: false, error: session.error };
  }

  try {
    const validated = ProductFormSchema.parse(data);

    if (!isDatabaseConfigured()) {
      return { success: true, mode: "mock", data: validated };
    }

    const { prisma } = await import("@/lib/prisma");
    const store = await ensureStoreAndCategories(prisma);

    let targetCategoryId: string | null = validated.categoryId;
    const catExists = await prisma.category.findUnique({ where: { id: validated.categoryId } });
    if (!catExists) {
      const fallbackCat = await prisma.category.findFirst({ where: { storeId: store.id } });
      targetCategoryId = fallbackCat ? fallbackCat.id : null;
    }

    const slug = `${slugify(validated.title)}-${Date.now().toString().slice(-4)}`;

    const colorsArray = validated.availableColors
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    const imageCreates =
      validated.gallery && validated.gallery.length > 0
        ? validated.gallery.map((g, idx) => ({
            imageUrl: g.imageUrl,
            colorName: g.colorName ? g.colorName.trim() : null,
            displayOrder: idx,
            isCover: idx === 0 || g.isCover || false,
          }))
        : [
            {
              imageUrl: validated.imageUrl,
              colorName: colorsArray[0] || null,
              displayOrder: 0,
              isCover: true,
            },
          ];

    const created = await prisma.product.create({
      data: {
        storeId: store.id,
        categoryId: targetCategoryId,
        title: validated.title,
        slug,
        description: validated.description,
        price: validated.price,
        promotionalPrice: validated.promotionalPrice || null,
        isMadeToOrder: validated.isMadeToOrder,
        productionDays: validated.productionDays,
        availableColors: colorsArray,
        inStock: validated.inStock,
        featured: validated.featured,
        images: {
          create: imageCreates,
        },
      },
    });

    revalidatePath("/");
    revalidatePath("/admin");

    return { success: true, product: created };
  } catch (error) {
    console.error("[createProductAction] Error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao cadastrar peça.",
    };
  }
}

export async function updateProductAction(id: string, data: ProductFormValues) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return { success: false, error: session.error };
  }

  try {
    const validated = ProductFormSchema.parse(data);

    if (!isDatabaseConfigured()) {
      return { success: true, mode: "mock", data: validated };
    }

    const parsedId = UuidSchema.safeParse(id);
    if (!parsedId.success) {
      return { success: false, error: "ID de produto inválido." };
    }

    const { prisma } = await import("@/lib/prisma");
    const store = await ensureStoreAndCategories(prisma);

    const colorsArray = validated.availableColors
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    let targetCategoryId: string | null = validated.categoryId;
    const catExists = await prisma.category.findUnique({ where: { id: validated.categoryId } });
    if (!catExists) {
      const fallbackCat = await prisma.category.findFirst({ where: { storeId: store.id } });
      targetCategoryId = fallbackCat ? fallbackCat.id : null;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const product = await tx.product.update({
        where: { id: parsedId.data },
        data: {
          title: validated.title,
          categoryId: targetCategoryId,
          description: validated.description,
          price: validated.price,
          promotionalPrice: validated.promotionalPrice || null,
          isMadeToOrder: validated.isMadeToOrder,
          productionDays: validated.productionDays,
          availableColors: colorsArray,
          inStock: validated.inStock,
          featured: validated.featured,
        },
      });

      if (validated.gallery && validated.gallery.length > 0) {
        await tx.productImage.deleteMany({ where: { productId: parsedId.data } });
        await tx.productImage.createMany({
          data: validated.gallery.map((g, idx) => ({
            productId: parsedId.data,
            imageUrl: g.imageUrl,
            colorName: g.colorName ? g.colorName.trim() : null,
            displayOrder: idx,
            isCover: idx === 0 || g.isCover || false,
          })),
        });
      } else if (validated.imageUrl) {
        const existingImage = await tx.productImage.findFirst({
          where: { productId: parsedId.data, isCover: true },
        });

        if (existingImage) {
          await tx.productImage.update({
            where: { id: existingImage.id },
            data: { imageUrl: validated.imageUrl },
          });
        } else {
          await tx.productImage.create({
            data: {
              productId: parsedId.data,
              imageUrl: validated.imageUrl,
              displayOrder: 0,
              isCover: true,
            },
          });
        }
      }

      return product;
    });

    revalidatePath("/");
    revalidatePath("/admin");

    return { success: true, product: updated };
  } catch (error) {
    console.error("[updateProductAction] Error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao atualizar peça.",
    };
  }
}

export async function deleteProductAction(id: string) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return { success: false, error: session.error };
  }

  try {
    if (!isDatabaseConfigured()) {
      return { success: true, id };
    }

    const parsedId = UuidSchema.safeParse(id);
    if (!parsedId.success) {
      return { success: false, error: "ID de produto inválido." };
    }

    const { prisma } = await import("@/lib/prisma");
    await prisma.product.update({
      where: { id: parsedId.data },
      data: { active: false },
    });
    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true, id: parsedId.data };
  } catch (error) {
    console.error("[deleteProductAction] Error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao excluir peça.",
    };
  }
}

export async function toggleProductStockAction(id: string, currentInStock: boolean) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return { success: false, error: session.error };
  }

  try {
    if (!isDatabaseConfigured()) {
      return { success: true, inStock: !currentInStock };
    }

    const parsedId = UuidSchema.safeParse(id);
    if (!parsedId.success) {
      return { success: false, error: "ID de produto inválido." };
    }

    const { prisma } = await import("@/lib/prisma");
    await prisma.product.update({
      where: { id: parsedId.data },
      data: { inStock: !currentInStock },
    });
    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true, inStock: !currentInStock };
  } catch {
    return { success: false, error: "Erro ao atualizar estoque" };
  }
}

function mapDbProductToClient(p: ProductWithRelations): Product {
  const images =
    p.images && p.images.length > 0
      ? p.images.map((img) => img.imageUrl)
      : [
          "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
        ];

  const gallery =
    p.images && p.images.length > 0
      ? p.images.map((img) => ({
          id: img.id,
          imageUrl: img.imageUrl,
          colorName: img.colorName || null,
          isCover: img.isCover || false,
        }))
      : [];

  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    categoryId: p.categoryId || "cat-1",
    categoryName: p.category?.name || "Geral",
    price: Number(p.price),
    promotionalPrice: p.promotionalPrice ? Number(p.promotionalPrice) : null,
    description: p.description || "",
    isMadeToOrder: p.isMadeToOrder,
    productionDays: p.productionDays || 5,
    availableColors: p.availableColors || [],
    availableSizes: p.availableSizes || [],
    inStock: p.inStock,
    featured: p.featured,
    active: p.active,
    images,
    gallery,
    createdAt: p.createdAt.toISOString(),
  };
}
