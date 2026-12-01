import express from 'express';
import { FeatureController } from './features.controller';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { USER_ROLES } from '../../../enums/user';
import { FeatureValidation } from './features.validation';

const router = express.Router();

router.post(
  '/create',
  auth(USER_ROLES.ADMIN),
  validateRequest(FeatureValidation.createFeatureZodSchema),
  FeatureController.createFeatures,
);

router.get('/get-all', FeatureController.getAllFeatures);

router.get('/get-details/:id', FeatureController.getDetailsFeatures);

router.patch(
  '/update/:id',
  auth(USER_ROLES.ADMIN),
  validateRequest(FeatureValidation.updateFeatureZodSchema),
  FeatureController.updateFeatures,
);

router.delete(
  '/delete/:id',
  auth(USER_ROLES.ADMIN),
  FeatureController.deleteFeatures,
);

export const FeatureRoutes = router;
