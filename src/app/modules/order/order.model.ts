import { model, Schema } from 'mongoose';
import { ICustomer, IOrder, IOrderItem } from './order.interface';
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from './order.constant';

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true, min: 0 },
    isPreOrder: { type: Boolean, default: false },
  },
  { _id: false },
);

const customerSchema = new Schema<ICustomer>(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    deliveryAddress: { type: String, required: true, trim: true },
    email: { type: String, default: null, trim: true, lowercase: true },
    orderNotes: { type: String, default: null },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    customer: { type: customerSchema, required: true },
    items: {
      type: [orderItemSchema],
      validate: [(v: IOrderItem[]) => v.length > 0, 'Order must have items'],
    },
    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, min: 0, default: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    isPreOrder: { type: Boolean, default: false },
    paymentMethod: {
      type: String,
      enum: PAYMENT_METHOD,
      default: 'Cash on Delivery',
    },
    paymentStatus: { type: String, enum: PAYMENT_STATUS, default: 'Unpaid' },
    status: { type: String, enum: ORDER_STATUS, default: 'Pending Confirmation' },
    whatsappQueryUrl: { type: String },
    clientIp: { type: String },
  },
  {
    timestamps: true,
  },
);

export const Order = model<IOrder>('Order', orderSchema);
