import express from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { PolicyController } from './policy.controller';
import { PolicyValidation } from './policy.validation';

const router = express.Router();

// ---------- Admin ----------
router.get('/get-all', auth(USER_ROLES.ADMIN), PolicyController.getAllPolicies);

router.get(
  '/admin/:type',
  auth(USER_ROLES.ADMIN),
  validateRequest(PolicyValidation.getPolicyZodSchema),
  PolicyController.getPolicyForAdmin,
);

router.patch(
  '/update/:type',
  auth(USER_ROLES.ADMIN),
  validateRequest(PolicyValidation.updatePolicyZodSchema),
  PolicyController.updatePolicy,
);

router.patch(
  '/visibility/:type',
  auth(USER_ROLES.ADMIN),
  validateRequest(PolicyValidation.updateVisibilityZodSchema),
  PolicyController.updateVisibility,
);

router.patch(
  '/reset/:type',
  auth(USER_ROLES.ADMIN),
  validateRequest(PolicyValidation.getPolicyZodSchema),
  PolicyController.resetPolicy,
);

// ---------- Public (website) — login lagbe na ----------
router.get(
  '/:type',
  validateRequest(PolicyValidation.getPolicyZodSchema),
  PolicyController.getPublicPolicy,
);

export const PolicyRoutes = router;
