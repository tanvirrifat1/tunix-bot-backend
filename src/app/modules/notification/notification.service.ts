import { StatusCodes } from 'http-status-codes';
import { Types } from 'mongoose';
import ApiError from '../../../errors/ApiError';
import { errorLogger } from '../../../shared/logger';
import { NotificationType } from './notification.interface';
import { Notification } from './notification.model';

// Order / Contact Us theke call hoy. Fail korleo main kaj (order) fail hobe na.
const createNotification = async (payload: {
  type: NotificationType;
  title: string;
  message: string;
  referenceId: Types.ObjectId | string;
}) => {
  try {
    await Notification.create(payload);
  } catch (error) {
    errorLogger.error('Failed to create notification', error);
  }
};

const getAllNotifications = async (query: Record<string, unknown>) => {
  const { page, limit, type, isRead } = query;

  const filter: Record<string, unknown> = {};
  if (type) filter.type = type;
  if (isRead === 'true' || isRead === 'false') filter.isRead = isRead === 'true';

  const pages = parseInt(page as string) || 1;
  const size = parseInt(limit as string) || 10;
  const skip = (pages - 1) * size;

  const [result, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(size)
      .lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ isRead: false }),
  ]);

  return {
    meta: {
      page: pages,
      limit: size,
      total,
      totalPage: Math.ceil(total / size),
    },
    data: { unreadCount, notifications: result },
  };
};

const getUnreadCount = async () => {
  const unreadCount = await Notification.countDocuments({ isRead: false });
  return { unreadCount };
};

const markAsRead = async (id: string) => {
  const result = await Notification.findByIdAndUpdate(
    id,
    { isRead: true },
    { new: true },
  );
  if (!result) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Notification not found');
  }
  return result;
};

const markAllAsRead = async () => {
  const result = await Notification.updateMany(
    { isRead: false },
    { isRead: true },
  );
  return { modifiedCount: result.modifiedCount };
};

const deleteNotification = async (id: string) => {
  const result = await Notification.findByIdAndDelete(id);
  if (!result) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Notification not found');
  }
  return result;
};

export const NotificationService = {
  createNotification,
  getAllNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
