import express, { NextFunction, Request, Response } from 'express';
import { USER_ROLES } from '../../../enums/user';
import auth from '../../middlewares/auth';
import multer from 'multer';
import { StatusCodes } from 'http-status-codes';
import ApiError from '../../../errors/ApiError';
import { ProductController } from './product.controller';
import { ProductValidation } from './product.validation';

const router = express.Router();

// Memory storage -> buffer Cloudinary te stream hoy (disk e save hoy na)
const uploadProductImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per image
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) return cb(null, true);
    cb(new ApiError(StatusCodes.BAD_REQUEST, 'Only image files are allowed'));
  },
}).array('image', 5);

// multipart/form-data: JSON fields in `data`, images in `image` (max 5)
router.post(
  '/create',
  auth(USER_ROLES.ADMIN),
  uploadProductImages,
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body.data ? JSON.parse(req.body.data) : req.body;
      req.body = ProductValidation.createProductZodSchema.parse(body);
      return ProductController.createProduct(req, res, next);
    } catch (error) {
      next(error);
    }
  },
);

router.get('/get-all', ProductController.getAllProducts);

// :id can be the Mongo _id or the product slug
router.get('/get-details/:id', ProductController.getProductDetails);

router.patch(
  '/update/:id',
  auth(USER_ROLES.ADMIN),
  uploadProductImages,
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const { data, removeImages, ...rest } = req.body;
      const body = data ? JSON.parse(data) : rest;

      // removeImages `data` JSON er moddhe ba alada form field
      // (`removeImages` / `removeImages[]`) hishebe ashte pare — duitai merge
      const toArray = (v: unknown): string[] =>
        v === undefined ? [] : Array.isArray(v) ? v : [v as string];
      const merged = [...toArray(body.removeImages), ...toArray(removeImages)]
        .map(url => String(url).trim())
        .filter(Boolean);
      if (merged.length > 0) body.removeImages = [...new Set(merged)];

      req.body = ProductValidation.updateProductZodSchema.parse(body);
      return ProductController.updateProduct(req, res, next);
    } catch (error) {
      next(error);
    }
  },
);

router.delete(
  '/delete/:id',
  auth(USER_ROLES.ADMIN),
  ProductController.deleteProduct,
);

export const ProductRoutes = router;
