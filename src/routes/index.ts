import express from 'express';
import { AuthRoutes } from '../app/modules/auth/auth.route';
import { UserRoutes } from '../app/modules/user/user.route';
import { FeatureRoutes } from '../app/modules/features/features.route';
import { ProductRoutes } from '../app/modules/product/product.route';
import { OrderRoutes } from '../app/modules/order/order.route';
import { ContactUsRoutes } from '../app/modules/contactus/contactus.route';
import { NotificationRoutes } from '../app/modules/notification/notification.route';
import { DashboardRoutes } from '../app/modules/dashboard/dashboard.route';
import { PolicyRoutes } from '../app/modules/policy/policy.route';
import { SettingsRoutes } from '../app/modules/settings/settings.route';

const router = express.Router();

const apiRoutes = [
  { path: '/user', route: UserRoutes },
  { path: '/auth', route: AuthRoutes },
  { path: '/features', route: FeatureRoutes },
  { path: '/product', route: ProductRoutes },
  { path: '/order', route: OrderRoutes },
  { path: '/contact-us', route: ContactUsRoutes },
  { path: '/notification', route: NotificationRoutes },
  { path: '/dashboard', route: DashboardRoutes },
  { path: '/policy', route: PolicyRoutes },
  { path: '/settings', route: SettingsRoutes },
];

apiRoutes.forEach(route => router.use(route.path, route.route));

export default router;
