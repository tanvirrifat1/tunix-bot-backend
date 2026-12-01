import express from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { DashboardController } from './dashboard.controller';

const router = express.Router();

// Top 4 cards: revenue, orders, products, features
router.get(
  '/overview',
  auth(USER_ROLES.ADMIN),
  DashboardController.getOverview,
);

// Sales chart: ?period=daily|weekly|monthly|yearly (default weekly)
router.get(
  '/sales',
  auth(USER_ROLES.ADMIN),
  DashboardController.getSalesProgress,
);

// Performance ledger table: ?period=daily|weekly|monthly|yearly (default daily)
router.get(
  '/ledger',
  auth(USER_ROLES.ADMIN),
  DashboardController.getPerformanceLedger,
);

// Recent orders table: ?limit=5 (max 50)
router.get(
  '/recent-orders',
  auth(USER_ROLES.ADMIN),
  DashboardController.getRecentOrders,
);

export const DashboardRoutes = router;
