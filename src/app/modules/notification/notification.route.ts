import express from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { NotificationController } from './notification.controller';

const router = express.Router();

// Shob route shudhu ADMIN
router.get(
  '/get-all',
  auth(USER_ROLES.ADMIN),
  NotificationController.getAllNotifications,
);

router.get(
  '/unread-count',
  auth(USER_ROLES.ADMIN),
  NotificationController.getUnreadCount,
);

router.patch(
  '/read-all',
  auth(USER_ROLES.ADMIN),
  NotificationController.markAllAsRead,
);

router.patch(
  '/read/:id',
  auth(USER_ROLES.ADMIN),
  NotificationController.markAsRead,
);

router.delete(
  '/delete/:id',
  auth(USER_ROLES.ADMIN),
  NotificationController.deleteNotification,
);

export const NotificationRoutes = router;
