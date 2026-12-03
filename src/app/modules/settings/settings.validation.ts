import { z } from 'zod';

const updateSettingsZodSchema = z.object({
  body: z.object({
    storeName: z.string().trim().min(1, 'Store title is required').optional(),
    currency: z.string().trim().min(1, 'Currency is required').optional(),
    supportPhone: z.string().trim().optional(),
    insideDhakaFee: z.coerce.number().min(0, 'Fee cannot be negative').optional(),
    outsideDhakaFee: z.coerce
      .number()
      .min(0, 'Fee cannot be negative')
      .optional(),
  }),
});

export const SettingsValidation = {
  updateSettingsZodSchema,
};
