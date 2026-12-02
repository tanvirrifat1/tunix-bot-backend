import { z } from 'zod';
import { POLICY_TYPES } from './policy.constant';

const typeParams = z.object({
  type: z.enum(POLICY_TYPES, {
    errorMap: () => ({
      message: `Type must be one of: ${POLICY_TYPES.join(', ')}`,
    }),
  }),
});

const getPolicyZodSchema = z.object({
  params: typeParams,
});

const updatePolicyZodSchema = z.object({
  params: typeParams,
  body: z.object({
    title: z.string().trim().min(1, 'Page title is required').optional(),
    summary: z.string().trim().max(300).optional(),
    content: z.string().trim().min(1, 'Policy content is required').optional(),
  }),
});

const updateVisibilityZodSchema = z.object({
  params: typeParams,
  body: z.object({
    isPublished: z.boolean({ required_error: 'isPublished is required' }),
  }),
});

export const PolicyValidation = {
  getPolicyZodSchema,
  updatePolicyZodSchema,
  updateVisibilityZodSchema,
};
