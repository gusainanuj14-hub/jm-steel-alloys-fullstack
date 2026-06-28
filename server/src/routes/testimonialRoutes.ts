import { Router } from 'express';
import {
  getTestimonials,
  getTestimonialById,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '../controllers/testimonialController';
import { protect, restrictTo } from '../middleware/auth';
import { uploadTestimonialImage } from '../middleware/upload';
import { body } from 'express-validator';
import { validate } from '../middleware/validate';

const router = Router();

const testimonialValidator = [
  body('customerName').trim().notEmpty().withMessage('Customer name is required'),
  body('company').trim().notEmpty().withMessage('Company is required'),
  body('designation').trim().notEmpty().withMessage('Designation is required'),
  body('review').trim().notEmpty().withMessage('Review is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
];

router.get('/', getTestimonials);
router.get('/:id', getTestimonialById);
router.post(
  '/',
  protect,
  restrictTo('super_admin', 'admin'),
  uploadTestimonialImage.single('image'),
  testimonialValidator,
  validate,
  createTestimonial
);
router.put(
  '/:id',
  protect,
  restrictTo('super_admin', 'admin'),
  uploadTestimonialImage.single('image'),
  updateTestimonial
);
router.delete('/:id', protect, restrictTo('super_admin', 'admin'), deleteTestimonial);

export default router;
