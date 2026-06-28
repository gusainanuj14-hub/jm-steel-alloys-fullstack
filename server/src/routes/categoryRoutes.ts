import { Router } from 'express';
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController';
import { protect, restrictTo } from '../middleware/auth';
import { body } from 'express-validator';
import { validate } from '../middleware/validate';

const router = Router();

const categoryValidator = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
  body('description').trim().notEmpty().withMessage('Category description is required'),
];

router.get('/', getCategories);
router.get('/:id', getCategoryById);
router.post('/', protect, restrictTo('super_admin', 'admin'), categoryValidator, validate, createCategory);
router.put('/:id', protect, restrictTo('super_admin', 'admin'), categoryValidator, validate, updateCategory);
router.delete('/:id', protect, restrictTo('super_admin', 'admin'), deleteCategory);

export default router;
