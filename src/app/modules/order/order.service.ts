import { StatusCodes } from 'http-status-codes';
import { isValidObjectId, Types } from 'mongoose';
import ApiError from '../../../errors/ApiError';
import { Product } from '../product/product.model';
import { FINAL_ORDER_STATUS, SHIPPING_FEE } from './order.constant';
import {
  ICustomer,
  IOrder,
  IOrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from './order.interface';
import { Order } from './order.model';
import { NotificationService } from '../notification/notification.service';

type ICreateOrderPayload = {
  customer: ICustomer;
  items: { product: string; quantity: number }[];
  paymentMethod?: PaymentMethod;
  shippingFee?: number;
  whatsappQueryUrl?: string;
};

// e.g. ZUMI-261201-4F7K2A
const generateOrderNumber = () => {
  const d = new Date();
  const date = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `ZUMI-${date}-${rand}`;
};

// Stock ferot dei (cancel / delete hole)
const restoreStock = async (items: IOrderItem[]) => {
  await Promise.all(
    items.map(item =>
      Product.updateOne(
        { _id: item.product },
        { $inc: { stockCount: item.quantity }, $set: { inStock: true } },
      ),
    ),
  );
};

const findOrder = async (idOrNumber: string) => {
  const order = isValidObjectId(idOrNumber)
    ? await Order.findById(idOrNumber)
    : await Order.findOne({ orderNumber: idOrNumber });

  if (!order) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Order not found');
  }
  return order;
};

const createOrder = async (payload: ICreateOrderPayload, clientIp?: string) => {
  // Same product dui bar thakle quantity merge kori
  const quantityMap = new Map<string, number>();
  payload.items.forEach(({ product, quantity }) =>
    quantityMap.set(product, (quantityMap.get(product) || 0) + quantity),
  );

  const productIds = [...quantityMap.keys()];
  const products = await Product.find({ _id: { $in: productIds } }).lean();

  if (products.length !== productIds.length) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'One or more products not found');
  }

  // Price DB theke — client er price trust kori na
  const items: IOrderItem[] = products.map(p => {
    const quantity = quantityMap.get(String(p._id)) as number;
    if (!p.inStock || p.stockCount < quantity) {
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        `${p.name} is out of stock (available: ${p.stockCount})`,
      );
    }
    return {
      product: p._id as Types.ObjectId,
      unitPrice: p.price,
      quantity,
      subtotal: p.price * quantity,
    };
  });

  // Atomic stock komano — ek shathe duijon order korleo stock minus e jabe na
  const reserved: IOrderItem[] = [];
  for (const item of items) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.product, stockCount: { $gte: item.quantity } },
      { $inc: { stockCount: -item.quantity } },
      { new: true },
    );
    if (!updated) {
      await restoreStock(reserved);
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        'Some products just went out of stock, please try again',
      );
    }
    if (updated.stockCount === 0) {
      await Product.updateOne({ _id: updated._id }, { inStock: false });
    }
    reserved.push(item);
  }

  const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
  // client dile seta, na dile .env er SHIPPING_FEE (default 0)
  const shippingFee = payload.shippingFee ?? SHIPPING_FEE;

  let order;
  try {
    order = await Order.create({
      orderNumber: generateOrderNumber(),
      customer: payload.customer,
      items,
      subtotal,
      shippingFee,
      totalAmount: subtotal, // shippingFee total e add hoy na
      paymentMethod: payload.paymentMethod || 'Cash on Delivery',
      whatsappQueryUrl: payload.whatsappQueryUrl,
      clientIp,
    });
  } catch (error) {
    await restoreStock(reserved);
    throw error;
  }

  // Admin er jonno notification
  await NotificationService.createNotification({
    type: 'ORDER',
    title: 'New order received',
    message: `${order.customer.fullName} placed order ${order.orderNumber} (৳${order.totalAmount})`,
    referenceId: order._id,
  });

  return order;
};

const getAllOrders = async (query: Record<string, unknown>) => {
  const { page, limit, searchTerm, status, paymentStatus } = query;

  const andConditions: Record<string, unknown>[] = [];

  // Search by order number / customer name / phone
  if (searchTerm) {
    andConditions.push({
      $or: ['orderNumber', 'customer.fullName', 'customer.phone'].map(
        field => ({ [field]: { $regex: searchTerm, $options: 'i' } }),
      ),
    });
  }
  if (status) andConditions.push({ status });
  if (paymentStatus) andConditions.push({ paymentStatus });

  const whereConditions =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const pages = parseInt(page as string) || 1;
  const size = parseInt(limit as string) || 10;
  const skip = (pages - 1) * size;

  const result = await Order.find(whereConditions)
    .populate('items.product', 'name slug image price')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(size)
    .lean();

  const total = await Order.countDocuments(whereConditions);

  return {
    meta: {
      page: pages,
      limit: size,
      total,
      totalPage: Math.ceil(total / size),
    },
    data: result,
  };
};

const getOrderDetails = async (idOrNumber: string) => {
  const order = await findOrder(idOrNumber);
  return order.populate('items.product', 'name slug image price');
};

// status, paymentStatus — kono restriction nai, admin je value dibe sheta boshbe
const updateOrderStatus = async (
  id: string,
  { status, paymentStatus }: { status?: OrderStatus; paymentStatus?: PaymentStatus },
) => {
  const order = await findOrder(id);

  if (status && status !== order.status) {
    // Stock hishab thik rakhi (error dey na)
    if (status === 'Cancelled') {
      await restoreStock(order.items);
    } else if (order.status === 'Cancelled') {
      // Cancelled theke abar active -> stock kete nei, 0 er niche jabe na
      await Promise.all(
        order.items.map(item =>
          Product.updateOne({ _id: item.product }, [
            {
              $set: {
                stockCount: {
                  $max: [0, { $subtract: ['$stockCount', item.quantity] }],
                },
              },
            },
            { $set: { inStock: { $gt: ['$stockCount', 0] } } },
          ]),
        ),
      );
    }
    order.status = status;
  }

  if (paymentStatus) {
    order.paymentStatus = paymentStatus;
  }

  await order.save();

  return order;
};

const deleteOrder = async (id: string) => {
  const order = await findOrder(id);

  // Active order delete hole stock ferot
  if (!FINAL_ORDER_STATUS.includes(order.status)) {
    await restoreStock(order.items);
  }

  await Order.findByIdAndDelete(order._id);
  return order as IOrder;
};

export const OrderService = {
  createOrder,
  getAllOrders,
  getOrderDetails,
  updateOrderStatus,
  deleteOrder,
};
