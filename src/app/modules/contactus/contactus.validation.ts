import { z } from 'zod';
import { INQUIRY_STATUS } from './contactus.constant';

const createInquiryZodSchema = z.object({
  body: z.object({
    name: z.string({ required_error: 'Name is required' }).trim().min(1),
    phone: z.string({ required_error: 'Phone is required' }).trim().min(6),
    // optional: na dile / null / "" dile null save hobe
    email: z.preprocess(
      v => (typeof v === 'string' && v.trim() === '' ? null : v),
      z.string().trim().email('Invalid email').nullable().optional(),
    ),
    message: z.string({ required_error: 'Message is required' }).trim().min(1),
  }),
});

const updateStatusZodSchema = z.object({
  body: z.object({
    status: z.enum(INQUIRY_STATUS, { required_error: 'Status is required' }),
  }),
});

export const ContactUsValidation = {
  createInquiryZodSchema,
  updateStatusZodSchema,
};
