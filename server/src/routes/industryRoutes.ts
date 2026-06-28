import { Router } from 'express';
import {
  getIndustries,
  getIndustryById,
  createIndustry,
  updateIndustry,
  deleteIndustry,
} from '../controllers/industryController';
import { protect, restrictTo } from '../middleware/auth';
import { uploadIndustryImage } from '../middleware/upload';
import { body } from 'express-validator';
import { validate } from '../middleware/validate';

const router = Router();

const industryValidator = [
  body('name').trim().notEmpty().withMessage('Industry name is required'),
  body('description').trim().notEmpty().withMessage('Industry description is required'),
];

router.get('/', getIndustries);
router.get('/:id', getIndustryById);
router.post(
  '/',
  protect,
  restrictTo('super_admin', 'admin'),
  uploadIndustryImage.single('image'),
  industryValidator,
  validate,
  createIndustry
);
router.put(
  '/:id',
  protect,
  restrictTo('super_admin', 'admin'),
  uploadIndustryImage.single('image'),
  updateIndustry
);
router.delete('/:id', protect, restrictTo('super_admin', 'admin'), deleteIndustry);

export default router;
