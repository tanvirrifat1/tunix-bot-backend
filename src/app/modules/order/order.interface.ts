import { Types } from 'mongoose';

export type IOrderItem = {
  product: Types.ObjectId;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  isPreOrder: boolean; // true hole ei item er stock kata hoy nai
};
export type ICustomer = {
  fullName: string;
  phone: string;
  deliveryAddress: string;
  email?: string | null;
  orderNotes?: string | null;
};
export type OrderStatus =
  | 'Pending Confirmation'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'Confirmed';
export type PaymentMethod = 'Cash on Delivery';

export type PaymentStatus = 'Unpaid' | 'Paid' | 'Refunded';
export interface IOrder {
  orderNumber: string;
  customer: ICustomer;
  items: IOrderItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  isPreOrder: boolean; // kono ekta item pre-order hole true
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  whatsappQueryUrl?: string;
  clientIp?: string;
}
