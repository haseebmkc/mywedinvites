import { z } from 'zod';
export const productSchema = z.object({
  sku: z.string().trim().min(2).max(40),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).optional().default(''),
  tier: z.string().trim().max(40).optional().default('Signature'),
  price: z.coerce.number().int().min(1).max(100000000),
  moq: z.coerce.number().int().min(1).max(1000000),
  step: z.coerce.number().int().min(1).max(1000000),
  imageUrl: z.union([z.string().url().max(2048).refine(value => new URL(value).protocol === 'https:'), z.literal('')]).optional().default(''),
  active: z.boolean().optional().default(true),
  categoryId: z.string().min(1)
});
export const categorySchema = z.object({ name: z.string().trim().min(2).max(50) });
export const orderSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(25),
  email: z.string().trim().email().max(150).or(z.literal('')).optional().default(''),
  city: z.string().trim().max(80).optional().default(''),
  eventDate: z.string().max(40).optional().default(''),
  brideName: z.string().trim().max(100).optional().default(''),
  groomName: z.string().trim().max(100).optional().default(''),
  eventType: z.string().trim().max(80).optional().default(''),
  venue: z.string().trim().max(200).optional().default(''),
  notes: z.string().trim().max(1500).optional().default(''),
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.coerce.number().int().min(1).max(1000000) })).min(1).max(50)
});
