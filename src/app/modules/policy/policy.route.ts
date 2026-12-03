import express from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { PolicyController } from './policy.controller';
import { PolicyValidation } from './policy.validation';

const router = express.Router();

// Add / Update (admin) — type na thakle create, thakle update
router.put(
  '/update/:type',
  auth(USER_ROLES.ADMIN),
  validateRequest(PolicyValidation.upsertPolicyZodSchema),
  PolicyController.upsertPolicy,
);

// Get (public) — login lagbe na
router.get(
  '/get/:type',
  validateRequest(PolicyValidation.typeParamZodSchema),
  PolicyController.getPolicy,
);

// Delete (admin)
router.delete(
  '/:type',
  auth(USER_ROLES.ADMIN),
  validateRequest(PolicyValidation.typeParamZodSchema),
  PolicyController.deletePolicy,
);

export const PolicyRoutes = router;
