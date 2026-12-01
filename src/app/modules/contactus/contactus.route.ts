import express from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { ContactUsController } from './contactus.controller';
import { ContactUsValidation } from './contactus.validation';

const router = express.Router();

// Website visitor message pathabe — login lagbe na
router.post(
  '/create',
  validateRequest(ContactUsValidation.createInquiryZodSchema),
  ContactUsController.createInquiry,
);

router.get('/get-all', auth(USER_ROLES.ADMIN), ContactUsController.getAllInquiries);

router.get(
  '/get-details/:id',
  auth(USER_ROLES.ADMIN),
  ContactUsController.getInquiryDetails,
);

router.patch(
  '/update-status/:id',
  auth(USER_ROLES.ADMIN),
  validateRequest(ContactUsValidation.updateStatusZodSchema),
  ContactUsController.updateInquiryStatus,
);

router.delete(
  '/delete/:id',
  auth(USER_ROLES.ADMIN),
  ContactUsController.deleteInquiry,
);

export const ContactUsRoutes = router;
