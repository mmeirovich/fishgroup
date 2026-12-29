import { z } from "zod";

export const createBagSchema = z.object({
  title: z.string().trim().min(2, "Title is too short").max(120),
  description: z.string().trim().max(800).optional().nullable(),
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .refine(
      (val) =>
        !val ||
        val.startsWith("/") ||
        val.startsWith("https://") ||
        val.startsWith("http://"),
      "Image URL must be a valid http(s) URL or local upload path"
    ),
  totalQuantity: z.coerce.number().int().min(1).max(100000),
  totalPriceIls: z.coerce.number().positive().max(1000000),
  minOrderQty: z.coerce.number().int().min(1).max(10000).default(1),
});

export const updateBagSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(800).optional().nullable(),
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .refine(
      (val) =>
        !val ||
        val.startsWith("/") ||
        val.startsWith("https://") ||
        val.startsWith("http://"),
      "Image URL must be a valid http(s) URL or local upload path"
    ),
  totalQuantity: z.coerce.number().int().min(1).max(100000).optional(),
  totalPriceIls: z.coerce.number().positive().max(1000000).optional(),
  minOrderQty: z.coerce.number().int().min(1).max(10000).optional(),
  status: z.enum(["OPEN", "SOLD"]).optional(),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Name is required").max(80),
  customerPhone: z
    .string()
    .trim()
    .min(6, "Phone/WhatsApp number is required")
    .max(30),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
  note: z.string().trim().max(240).optional().nullable(),
});
