import { body } from 'express-validator';

export const contactValidator = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters')
    .escape(),
  body('company').optional().trim().isLength({ max: 150 }).escape(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[+]?[\d\s-()]{7,20}$/)
    .withMessage('Please provide a valid phone number'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('productInterested').trim().notEmpty().withMessage('Please select a product of interest').escape(),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters')
    .escape(),
  // Honeypot field for spam prevention — must remain empty
  body('website').optional().isEmpty().withMessage('Spam detected'),
];

export const quoteValidator = [
  body('customerName').trim().notEmpty().withMessage('Customer name is required').escape(),
  body('company').optional().trim().isLength({ max: 150 }).escape(),
  body('email').trim().notEmpty().isEmail().withMessage('Please provide a valid email address').normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[+]?[\d\s-()]{7,20}$/)
    .withMessage('Please provide a valid phone number'),
  body('products').isArray({ min: 1 }).withMessage('At least one product must be specified'),
  body('quantity').trim().notEmpty().withMessage('Quantity is required').escape(),
  body('deliveryLocation').trim().notEmpty().withMessage('Delivery location is required').escape(),
  body('remarks').optional().trim().isLength({ max: 1000 }).escape(),
  body('website').optional().isEmpty().withMessage('Spam detected'),
];
