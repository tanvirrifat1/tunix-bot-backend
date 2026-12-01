// Bangladesh time (UTC+6, no DST) — "today", "this month" etc. Dhaka time e hisab hobe
export const DASHBOARD_TIMEZONE = 'Asia/Dhaka';
export const TZ_OFFSET_MS = 6 * 60 * 60 * 1000;

export const SALES_PERIODS = ['daily', 'weekly', 'monthly', 'yearly'] as const;
export type SalesPeriod = (typeof SALES_PERIODS)[number];

// Revenue shudhu Paid order theke
export const PAID_STATUS = 'Paid';
// Orders count / units dispatched shudhu Delivered order theke
export const DELIVERED_STATUS = 'Delivered';
export const PENDING_STATUS = 'Pending Confirmation';
