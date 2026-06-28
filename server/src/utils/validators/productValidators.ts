import { body } from 'express-validator';

export const createProductValidator = [
  body('name').trim().notEmpty().withMessage('Product name is required').isLength({ max: 150 }),
  body('category').trim().notEmpty().withMessage('Category is required').isMongoId().withMessage('Invalid category ID'),
  body('grade').trim().notEmpty().withMessage('Grade is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('featured').optional().isBoolean().toBoolean(),
  body('specifications').optional(),
  body('metaTitle').optional().trim().isLength({ max: 70 }),
  body('metaDescription').optional().trim().isLength({ max: 160 }),
];

export const updateProductValidator = [
  body('name').optional().trim().isLength({ min: 1, max: 150 }),
  body('category').optional().isMongoId().withMessage('Invalid category ID'),
  body('grade').optional().trim().notEmpty(),
  body('description').optional().trim().notEmpty(),
  body('featured').optional().isBoolean().toBoolean(),
];
