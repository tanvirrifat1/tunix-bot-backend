import { z } from 'zod';
import { POLICY_TYPES } from './policy.constant';

const typeParams = z.object({
  type: z.enum(POLICY_TYPES, {
    errorMap: () => ({
      message: `Type must be one of: ${POLICY_TYPES.join(', ')}`,
    }),
  }),
});

const typeParamZodSchema = z.object({
  params: typeParams,
});

const upsertPolicyZodSchema = z.object({
  params: typeParams,
  body: z.object({
    title: z.string().trim().optional(),
    content: z
      .string({ required_error: 'Content is required' })
      .trim()
      .min(1, 'Content is required'),
  }),
});

export const PolicyValidation = {
  typeParamZodSchema,
  upsertPolicyZodSchema,
};
