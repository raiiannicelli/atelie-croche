import { z } from "zod";

export const UuidSchema = z.string().uuid("ID inválido");

export const StoreSettingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "O nome do ateliê deve ter pelo menos 3 caracteres")
    .max(80, "O nome do ateliê deve ter no máximo 80 caracteres"),
  whatsappNumber: z
    .string()
    .trim()
    .regex(
      /^\d{10,11}$/,
      "Informe o WhatsApp com DDD (apenas números, 10 ou 11 dígitos)"
    ),
  pixKey: z
    .string()
    .trim()
    .max(100, "Chave PIX deve ter no máximo 100 caracteres")
    .optional()
    .nullable(),
  greetingMessage: z
    .string()
    .trim()
    .max(300, "Mensagem de saudação deve ter no máximo 300 caracteres")
    .optional()
    .nullable(),
  instagramHandle: z
    .string()
    .trim()
    .max(80, "Instagram deve ter no máximo 80 caracteres")
    .optional()
    .nullable(),
});

export type StoreSettingsValues = z.infer<typeof StoreSettingsSchema>;

export const CategoryCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome da categoria deve ter pelo menos 2 caracteres")
    .max(80, "O nome da categoria deve ter no máximo 80 caracteres"),
});

export type CategoryCreateValues = z.infer<typeof CategoryCreateSchema>;

