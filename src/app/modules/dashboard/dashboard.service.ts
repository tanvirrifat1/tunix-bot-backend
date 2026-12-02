import { StatusCodes } from 'http-status-codes';
import ApiError from '../../../errors/ApiError';
import { Feature } from '../features/features.model';
import { Order } from '../order/order.model';
import { Product } from '../product/product.model';
import {
  DASHBOARD_TIMEZONE,
  DELIVERED_STATUS,
  PAID_STATUS,
  PENDING_STATUS,
  SALES_PERIODS,
  SalesPeriod,
  TZ_OFFSET_MS,
} from './dashboard.constant';

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];
const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// ---------- 1. Overview cards ----------

const getOverview = async () => {
  const [revenueAgg, totalOrders, pendingOrders, totalProducts, totalFeatures] =
    await Promise.all([
      // Revenue: shudhu Paid order er totalAmount
      Order.aggregate([
        { $match: { paymentStatus: PAID_STATUS } },
        {
          $group: {
            _id: null,
            total: { $sum: '$totalAmount' },
            count: { $sum: 1 },
          },
        },
      ]),
      // Orders: pending chara baki shob order
      Order.countDocuments({ status: { $ne: PENDING_STATUS } }),
      Order.countDocuments({ status: PENDING_STATUS }),
      Product.countDocuments(),
      Feature.countDocuments(),
    ]);

  return {
    totalRevenue: revenueAgg[0]?.total ?? 0,
    paidOrders: revenueAgg[0]?.count ?? 0,
    totalOrders,
    pendingOrders,
    totalProducts,
    totalFeatures,
  };
};

// ---------- 2. Sales progress (chart) ----------

// UTC Date <-> Dhaka local (local value UTC field e rakhi)
const toLocal = (d: Date) => new Date(d.getTime() + TZ_OFFSET_MS);
const fromLocal = (d: Date) => new Date(d.getTime() - TZ_OFFSET_MS);
const pad = (n: number) => String(n).padStart(2, '0');

type Bucket = { key: string; label: string };

// Period onujayi date range ar chart bucket banai
const buildRange = (period: SalesPeriod) => {
  const l = toLocal(new Date());
  const y = l.getUTCFullYear();
  const m = l.getUTCMonth();
  const todayStart = fromLocal(new Date(Date.UTC(y, m, l.getUTCDate())));
  const buckets: Bucket[] = [];

  if (period === 'daily') {
    // Aj 00:00 - 23:59, ghonta hisabe
    for (let h = 0; h < 24; h++) {
      buckets.push({ key: pad(h), label: `${pad(h)}:00` });
    }
    return {
      from: todayStart,
      to: new Date(todayStart.getTime() + DAY_MS),
      dateFormat: '%H',
      buckets,
    };
  }

  if (period === 'weekly') {
    // Last 7 din (aj soho), din hisabe
    const from = new Date(todayStart.getTime() - 6 * DAY_MS);
    for (let i = 0; i < 7; i++) {
      const d = toLocal(new Date(from.getTime() + i * DAY_MS));
      buckets.push({
        key: d.toISOString().slice(0, 10),
        label: WEEKDAY_NAMES[d.getUTCDay()],
      });
    }
    return {
      from,
      to: new Date(todayStart.getTime() + DAY_MS),
      dateFormat: '%Y-%m-%d',
      buckets,
    };
  }

  if (period === 'monthly') {
    // Ei mash, din hisabe
    const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    for (let d = 1; d <= days; d++) {
      buckets.push({
        key: `${y}-${pad(m + 1)}-${pad(d)}`,
        label: `${d} ${MONTH_NAMES[m]}`,
      });
    }
    return {
      from: fromLocal(new Date(Date.UTC(y, m, 1))),
      to: fromLocal(new Date(Date.UTC(y, m + 1, 1))),
      dateFormat: '%Y-%m-%d',
      buckets,
    };
  }

  // yearly: ei bochor, mash hisabe
  for (let i = 0; i < 12; i++) {
    buckets.push({ key: pad(i + 1), label: MONTH_NAMES[i] });
  }
  return {
    from: fromLocal(new Date(Date.UTC(y, 0, 1))),
    to: fromLocal(new Date(Date.UTC(y + 1, 0, 1))),
    dateFormat: '%m',
    buckets,
  };
};

type ChartRow = {
  _id: string;
  orders: number; // ei bucket e koto order asche (shob status)
  amount: number; // ei bucket e koto takar order asche
  deliveredRevenue: number;
  deliveredOrders: number;
  pendingOrders: number;
};

const getSalesProgress = async (period: SalesPeriod = 'weekly') => {
  if (!SALES_PERIODS.includes(period)) {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      `Invalid period. Use one of: ${SALES_PERIODS.join(', ')}`,
    );
  }

  const { from, to, dateFormat, buckets } = buildRange(period);

  const isDelivered = { $eq: ['$status', DELIVERED_STATUS] };
  const isPending = { $eq: ['$status', PENDING_STATUS] };

  // Ek query te:
  //  - Graph: period e jto order asche (count + taka)
  //  - Total Revenue: Delivered order er taka
  //  - Orders Count: Pending order
  const rows: ChartRow[] = await Order.aggregate([
    { $match: { createdAt: { $gte: from, $lt: to } } },
    {
      $group: {
        _id: {
          $dateToString: {
            format: dateFormat,
            date: '$createdAt',
            timezone: DASHBOARD_TIMEZONE,
          },
        },
        orders: { $sum: 1 },
        amount: { $sum: '$totalAmount' },
        deliveredRevenue: {
          $sum: { $cond: [isDelivered, '$totalAmount', 0] },
        },
        deliveredOrders: { $sum: { $cond: [isDelivered, 1, 0] } },
        pendingOrders: { $sum: { $cond: [isPending, 1, 0] } },
      },
    },
  ]);

  const map = new Map(rows.map(r => [r._id, r]));

  const chart = buckets.map(b => {
    const r = map.get(b.key);
    return {
      key: b.key,
      label: b.label,
      orders: r?.orders ?? 0,
      amount: r?.amount ?? 0,
    };
  });

  const sum = (field: keyof Omit<ChartRow, '_id'>) =>
    rows.reduce((s, r) => s + r[field], 0);

  const totalRevenue = sum('deliveredRevenue');
  const deliveredOrders = sum('deliveredOrders');

  return {
    period,
    range: { from, to },
    summary: {
      totalRevenue, // Delivered order er mot taka
      ordersCount: sum('pendingOrders'), // Pending order
      deliveredOrders,
      totalOrders: sum('orders'), // period e mot koto order asche
      totalOrderAmount: sum('amount'), // period e mot koto takar order asche
      avgOrderValue: deliveredOrders
        ? Math.round(totalRevenue / deliveredOrders)
        : 0,
    },
    chart,
  };
};

// ---------- 3. Detailed performance ledger (table) ----------

const growthPercent = (current: number, previous: number) => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
};

// 0 -> "12:00 AM", 13 -> "1:00 PM"
const formatHour = (h: number, min = '00') =>
  `${h % 12 || 12}:${min} ${h < 12 ? 'AM' : 'PM'}`;

type LedgerBucket = { key: number; label: string; range: string };

// Protiti period er current + previous range, ar bucket key er Mongo expression.
// bucketKey ekta number dey jeta current ar previous duitatei same mane rakhe
// (jemon weekly te "range shuru theke koto din"), tai previous er sathe row-by-row tulona kora jay.
const buildLedgerRange = (period: SalesPeriod) => {
  const tz = DASHBOARD_TIMEZONE;
  const l = toLocal(new Date());
  const y = l.getUTCFullYear();
  const m = l.getUTCMonth();
  const todayStart = fromLocal(new Date(Date.UTC(y, m, l.getUTCDate())));
  const buckets: LedgerBucket[] = [];

  if (period === 'daily') {
    // Aj, 4 ghontar slot: 12AM, 4AM, 8AM, 12PM, 4PM, 8PM
    for (let h = 0; h < 24; h += 4) {
      buckets.push({
        key: h,
        label: formatHour(h),
        range: `${formatHour(h)} - ${formatHour(h + 3, '59')}`,
      });
    }
    return {
      from: todayStart,
      to: new Date(todayStart.getTime() + DAY_MS),
      prevFrom: new Date(todayStart.getTime() - DAY_MS),
      prevTo: todayStart,
      bucketKey: () => ({
        $multiply: [
          {
            $floor: {
              $divide: [{ $hour: { date: '$createdAt', timezone: tz } }, 4],
            },
          },
          4,
        ],
      }),
      buckets,
    };
  }

  if (period === 'weekly') {
    // Last 7 din (aj soho)
    const from = new Date(todayStart.getTime() - 6 * DAY_MS);
    for (let i = 0; i < 7; i++) {
      const d = toLocal(new Date(from.getTime() + i * DAY_MS));
      buckets.push({
        key: i,
        label: WEEKDAY_NAMES[d.getUTCDay()],
        range: `${d.getUTCDate()} ${MONTH_NAMES[d.getUTCMonth()]}`,
      });
    }
    return {
      from,
      to: new Date(todayStart.getTime() + DAY_MS),
      prevFrom: new Date(from.getTime() - 7 * DAY_MS),
      prevTo: from,
      bucketKey: (start: Date) => ({
        $floor: {
          $divide: [{ $subtract: ['$createdAt', start] }, DAY_MS],
        },
      }),
      buckets,
    };
  }

  if (period === 'monthly') {
    // Ei mash, din hisabe
    const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    for (let d = 1; d <= days; d++) {
      buckets.push({
        key: d,
        label: `${d} ${MONTH_NAMES[m]}`,
        range: `${d} ${MONTH_NAMES[m]} ${y}`,
      });
    }
    const from = fromLocal(new Date(Date.UTC(y, m, 1)));
    return {
      from,
      to: fromLocal(new Date(Date.UTC(y, m + 1, 1))),
      prevFrom: fromLocal(new Date(Date.UTC(y, m - 1, 1))),
      prevTo: from,
      bucketKey: () => ({ $dayOfMonth: { date: '$createdAt', timezone: tz } }),
      buckets,
    };
  }

  // yearly: ei bochor, mash hisabe
  for (let i = 1; i <= 12; i++) {
    buckets.push({
      key: i,
      label: MONTH_NAMES[i - 1],
      range: `${MONTH_NAMES[i - 1]} ${y}`,
    });
  }
  const from = fromLocal(new Date(Date.UTC(y, 0, 1)));
  return {
    from,
    to: fromLocal(new Date(Date.UTC(y + 1, 0, 1))),
    prevFrom: fromLocal(new Date(Date.UTC(y - 1, 0, 1))),
    prevTo: from,
    bucketKey: () => ({ $month: { date: '$createdAt', timezone: tz } }),
    buckets,
  };
};

type LedgerTotalsRow = {
  _id: number;
  revenue: number;
  paidOrders: number;
  deliveredOrders: number;
  units: number;
};
type LedgerProductRow = {
  bucket: number;
  productId: unknown;
  name: string;
  quantity: number;
};

const getPerformanceLedger = async (period: SalesPeriod = 'daily') => {
  if (!SALES_PERIODS.includes(period)) {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      `Invalid period. Use one of: ${SALES_PERIODS.join(', ')}`,
    );
  }

  const { from, to, prevFrom, prevTo, bucketKey, buckets } =
    buildLedgerRange(period);

  const isPaid = { $eq: ['$paymentStatus', PAID_STATUS] };
  const isDelivered = { $eq: ['$status', DELIVERED_STATUS] };
  const relevantOrders = {
    $or: [{ paymentStatus: PAID_STATUS }, { status: DELIVERED_STATUS }],
  };

  const [[current], previousRows] = await Promise.all([
    Order.aggregate<{
      totals: LedgerTotalsRow[];
      products: LedgerProductRow[];
    }>([
      { $match: { createdAt: { $gte: from, $lt: to }, ...relevantOrders } },
      { $addFields: { _bucket: bucketKey(from) } },
      {
        $facet: {
          // Paid -> revenue, Delivered -> orders + units
          totals: [
            {
              $group: {
                _id: '$_bucket',
                revenue: { $sum: { $cond: [isPaid, '$totalAmount', 0] } },
                paidOrders: { $sum: { $cond: [isPaid, 1, 0] } },
                deliveredOrders: { $sum: { $cond: [isDelivered, 1, 0] } },
                units: {
                  $sum: {
                    $cond: [isDelivered, { $sum: '$items.quantity' }, 0],
                  },
                },
              },
            },
          ],
          // Products sold: Delivered order er item, product onujayi quantity
          products: [
            { $match: { status: DELIVERED_STATUS } },
            { $unwind: '$items' },
            {
              $group: {
                _id: { bucket: '$_bucket', product: '$items.product' },
                quantity: { $sum: '$items.quantity' },
              },
            },
            {
              $lookup: {
                from: Product.collection.name,
                localField: '_id.product',
                foreignField: '_id',
                as: 'p',
              },
            },
            {
              $project: {
                _id: 0,
                bucket: '$_id.bucket',
                productId: '$_id.product',
                name: {
                  $ifNull: [
                    { $arrayElemAt: ['$p.name', 0] },
                    'Deleted product',
                  ],
                },
                quantity: 1,
              },
            },
            { $sort: { quantity: -1, name: 1 } },
          ],
        },
      },
    ]),
    // Previous period er revenue, row-by-row change% er jonno
    Order.aggregate<{ _id: number; revenue: number }>([
      {
        $match: {
          createdAt: { $gte: prevFrom, $lt: prevTo },
          paymentStatus: PAID_STATUS,
        },
      },
      {
        $group: {
          _id: bucketKey(prevFrom),
          revenue: { $sum: '$totalAmount' },
        },
      },
    ]),
  ]);

  const totalsMap = new Map(current.totals.map(t => [Number(t._id), t]));
  const prevMap = new Map(previousRows.map(p => [Number(p._id), p.revenue]));
  const productsMap = new Map<number, Omit<LedgerProductRow, 'bucket'>[]>();
  current.products.forEach(({ bucket, ...p }) => {
    const key = Number(bucket);
    if (!productsMap.has(key)) productsMap.set(key, []);
    productsMap.get(key)!.push(p);
  });

  const totalRevenue = current.totals.reduce((s, t) => s + t.revenue, 0);
  const totalPaidOrders = current.totals.reduce((s, t) => s + t.paidOrders, 0);

  const rows = buckets.map(b => {
    const t = totalsMap.get(b.key);
    const revenue = t?.revenue ?? 0;
    const paidOrders = t?.paidOrders ?? 0;
    return {
      key: b.key,
      label: b.label,
      range: b.range,
      productsSold: productsMap.get(b.key) ?? [],
      grossRevenue: revenue,
      customerOrders: t?.deliveredOrders ?? 0,
      unitsDispatched: t?.units ?? 0,
      avgBasketSize: paidOrders ? Math.round(revenue / paidOrders) : 0,
      // Progress bar: ei row period er mot revenue er koto %
      sharePercent: totalRevenue
        ? Number(((revenue / totalRevenue) * 100).toFixed(1))
        : 0,
      // "+12%": previous period er same row er tulonay revenue change
      changePercent: growthPercent(revenue, prevMap.get(b.key) ?? 0),
    };
  });

  return {
    period,
    timezone: DASHBOARD_TIMEZONE,
    range: { from, to },
    summary: {
      grossRevenue: totalRevenue,
      customerOrders: rows.reduce((s, r) => s + r.customerOrders, 0),
      unitsDispatched: rows.reduce((s, r) => s + r.unitsDispatched, 0),
      avgBasketSize: totalPaidOrders
        ? Math.round(totalRevenue / totalPaidOrders)
        : 0,
      changePercent: growthPercent(
        totalRevenue,
        previousRows.reduce((s, p) => s + p.revenue, 0),
      ),
    },
    rows,
  };
};

// ---------- 4. Recent orders (table) ----------

type RecentOrderDoc = {
  _id: unknown;
  orderNumber: string;
  customer: { fullName: string; phone: string };
  items: { product: { _id: unknown; name: string } | null; quantity: number }[];
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: Date;
};

const getRecentOrders = async (limit = 5) => {
  const safeLimit = Math.min(Math.max(Number(limit) || 5, 1), 50);

  const orders = (await Order.find()
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .select(
      'orderNumber customer.fullName customer.phone items totalAmount status paymentStatus createdAt',
    )
    .populate('items.product', 'name')
    .lean()) as unknown as RecentOrderDoc[];

  return orders.map(o => ({
    _id: o._id,
    orderNumber: o.orderNumber,
    customer: {
      fullName: o.customer?.fullName,
      phone: o.customer?.phone,
    },
    // Robots column: "Vector X1, Deskimon Duo"
    robots: o.items
      .map(i => i.product?.name)
      .filter(Boolean)
      .join(', '),
    items: o.items.map(i => ({
      productId: i.product?._id ?? null,
      name: i.product?.name ?? 'Deleted product',
      quantity: i.quantity,
    })),
    totalAmount: o.totalAmount,
    status: o.status,
    paymentStatus: o.paymentStatus,
    createdAt: o.createdAt,
  }));
};

export const DashboardService = {
  getOverview,
  getSalesProgress,
  getPerformanceLedger,
  getRecentOrders,
};
