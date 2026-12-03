import express from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { SettingsController } from './settings.controller';
import { SettingsValidation } from './settings.validation';

const router = express.Router();

// Get (public) — website e delivery fee / support phone dekhanor jonno
router.get('/get', SettingsController.getSettings);

// Update (admin)
router.patch(
  '/update',
  auth(USER_ROLES.ADMIN),
  validateRequest(SettingsValidation.updateSettingsZodSchema),
  SettingsController.updateSettings,
);

export const SettingsRoutes = router;
