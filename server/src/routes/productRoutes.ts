import { Router } from 'express';
import {
  getProducts,
  getProductBySlug,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  exportProductsCSV,
} from '../controllers/productController';
import { createProductValidator, updateProductValidator } from '../utils/validators/productValidators';
import { validate } from '../middleware/validate';
import { protect, restrictTo } from '../middleware/auth';
import multer from 'multer';
import path from 'path';
import { env } from '../config/env';

// Combined storage handler for image + gallery + brochure fields in one request
const combinedUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, file, cb) => {
      const subfolder = file.fieldname === 'brochure' ? 'brochures' : 'products';
      const dir = path.join(__dirname, '..', '..', env.UPLOAD_DIR, subfolder);
      cb(null, dir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9-_]/g, '-').slice(0, 40);
      cb(null, `${base}-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
    },
  }),
  limits: { fileSize: env.MAX_FILE_UPLOAD_MB * 1024 * 1024 },
});

const router = Router();

// Public routes
router.get('/', getProducts);
router.get('/export/csv', protect, restrictTo('super_admin', 'admin'), exportProductsCSV);
router.get('/id/:id', protect, getProductById);
router.get('/:slug', getProductBySlug);

// Admin routes
router.post(
  '/',
  protect,
  restrictTo('super_admin', 'admin', 'editor'),
  combinedUpload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'gallery', maxCount: 10 },
    { name: 'brochure', maxCount: 1 },
  ]),
  createProductValidator,
  validate,
  createProduct
);

router.put(
  '/:id',
  protect,
  restrictTo('super_admin', 'admin', 'editor'),
  combinedUpload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'gallery', maxCount: 10 },
    { name: 'brochure', maxCount: 1 },
  ]),
  updateProductValidator,
  validate,
  updateProduct
);

router.delete('/:id', protect, restrictTo('super_admin', 'admin'), deleteProduct);

export default router;
