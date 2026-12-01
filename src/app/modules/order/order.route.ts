import express from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { OrderController } from './order.controller';
import { OrderValidation } from './order.validation';

const router = express.Router();

// Customer (guest) order — login lagbe na
router.post(
  '/create',
  validateRequest(OrderValidation.createOrderZodSchema),
  OrderController.createOrder,
);

router.get('/get-all', auth(USER_ROLES.ADMIN), OrderController.getAllOrders);

// :id = Mongo _id or orderNumber
router.get(
  '/get-details/:id',
  auth(USER_ROLES.ADMIN),
  OrderController.getOrderDetails,
);

router.patch(
  '/update-status/:id',
  auth(USER_ROLES.ADMIN),
  validateRequest(OrderValidation.updateStatusZodSchema),
  OrderController.updateOrderStatus,
);

router.delete('/delete/:id', auth(USER_ROLES.ADMIN), OrderController.deleteOrder);

export const OrderRoutes = router;
