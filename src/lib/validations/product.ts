import { z } from "zod";

export const ProductImageItemSchema = z.object({
  imageUrl: z.string().min(5),
  colorName: z.string().optional().nullable(),
  isCover: z.boolean().optional(),
});

export const ProductFormSchema = z.object({
  title: z.string().min(3, "O nome da peça deve ter no mínimo 3 caracteres").max(100),
  categoryId: z.string().min(1, "Selecione uma categoria"),
  price: z.coerce.number().positive("O valor deve ser maior que zero"),
  promotionalPrice: z.coerce.number().positive("Preço promocional inválido").optional().nullable(),
  description: z.string().min(10, "Adicione uma breve descrição da peça (mínimo 10 caracteres)"),
  isMadeToOrder: z.boolean().default(false),
  productionDays: z.coerce.number().int().min(1, "Mínimo 1 dia").max(60).default(5),
  availableColors: z.string().min(2, "Informe pelo menos uma cor"),
  availableSizes: z.string().optional(),
  imageUrl: z.string().min(5, "Selecione ou envie uma imagem válida para a peça"),
  gallery: z.array(ProductImageItemSchema).optional(),
  inStock: z.boolean().default(true),
  featured: z.boolean().default(false),
});

export type ProductFormValues = z.infer<typeof ProductFormSchema>;
