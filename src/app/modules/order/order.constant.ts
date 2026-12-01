import '../../../config'; // .env load nishchit kori (SHIPPING_FEE er jonno)

export const ORDER_STATUS = [
  'Pending Confirmation',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Confirmed',
] as const;

export const PAYMENT_STATUS = ['Unpaid', 'Paid', 'Refunded'] as const;

export const PAYMENT_METHOD = ['Cash on Delivery'] as const;

// Ei status e gele order ar change kora jabe na
export const FINAL_ORDER_STATUS = ['Delivered', 'Cancelled'];

// Delivery charge (taka). .env e SHIPPING_FEE dile seta use hobe
export const SHIPPING_FEE = Number(process.env.SHIPPING_FEE ?? 0);
