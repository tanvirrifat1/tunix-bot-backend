import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from './order.constant';

const createOrderZodSchema = z.object({
  body: z.object({
    customer: z.object({
      fullName: z.string({ required_error: 'Full name is required' }).min(1),
      phone: z.string({ required_error: 'Phone is required' }).min(6),
      deliveryAddress: z
        .string({ required_error: 'Delivery address is required' })
        .min(1),
      // optional: na dile / null / "" dile null save hobe
      email: z.preprocess(
        v => (typeof v === 'string' && v.trim() === '' ? null : v),
        z.string().trim().email('Invalid email').nullable().optional(),
      ),
      orderNotes: z.string().nullable().optional(),
    }),
    items: z
      .array(
        z.object({
          product: z
            .string({ required_error: 'Product id is required' })
            .refine(isValidObjectId, 'Invalid product id'),
          quantity: z.number().int().min(1, 'Quantity must be at least 1'),
        }),
      )
      .min(1, 'At least one item is required'),
    paymentMethod: z.enum(PAYMENT_METHOD).optional(),
    shippingFee: z.number().min(0, 'Shipping fee cannot be negative').optional(),
    whatsappQueryUrl: z.string().url().optional(),
  }),
});

const updateStatusZodSchema = z.object({
  body: z
    .object({
      status: z.enum(ORDER_STATUS).optional(),
      paymentStatus: z.enum(PAYMENT_STATUS).optional(),
    })
    .refine(b => b.status || b.paymentStatus, {
      message: 'status or paymentStatus is required',
    }),
});

export const OrderValidation = {
  createOrderZodSchema,
  updateStatusZodSchema,
};
