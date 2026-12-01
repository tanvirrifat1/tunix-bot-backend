import { z } from 'zod';

const createFeatureZodSchema = z.object({
  body: z.object({
    icon: z.string({ required_error: 'Icon is required' }).trim().min(1),
    title: z.string({ required_error: 'Title is required' }).trim().min(1),
    des: z.string({ required_error: 'Description is required' }).trim().min(1),
  }),
});

const updateFeatureZodSchema = z.object({
  body: z
    .object({
      icon: z.string().trim().min(1).optional(),
      title: z.string().trim().min(1).optional(),
      des: z.string().trim().min(1).optional(),
    })
    .refine(b => Object.keys(b).length > 0, {
      message: 'At least one field (icon, title, des) is required',
    }),
});

export const FeatureValidation = {
  createFeatureZodSchema,
  updateFeatureZodSchema,
};
