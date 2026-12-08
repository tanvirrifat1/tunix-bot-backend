import { z } from 'zod';

const technicalSpecsSchema = z.object({
  display: z.string().optional(),
  battery: z.string().optional(),
  sensors: z.array(z.string()).optional(),
  connectivity: z.string().optional(),
  dimensions: z.string().optional(),
  weight: z.string().optional(),
  materials: z.string().optional(),
});

const createProductZodSchema = z.object({
  name: z.string({ required_error: 'Name is required' }).min(1),
  slug: z.string().optional(),
  tagline: z.string().optional(),
  description: z.string({ required_error: 'Description is required' }),
  price: z.number({ required_error: 'Price is required' }).min(0),
  inStock: z.boolean().optional(),
  stockCount: z.number().int().min(0).optional(),
  allowPreOrder: z.boolean().optional(),
  badge: z.string().optional(),
  features: z.array(z.string()).optional(),
  technicalSpecs: technicalSpecsSchema.optional(),
  inTheBox: z.array(z.string()).optional(),
});

const updateProductZodSchema = createProductZodSchema.partial().extend({
  // je purono image gula delete korte chan, tader URL
  removeImages: z.array(z.string()).optional(),
});

export const ProductValidation = {
  createProductZodSchema,
  updateProductZodSchema,
};
