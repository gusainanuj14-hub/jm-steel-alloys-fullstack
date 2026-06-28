import { Router } from 'express';
import {
  getPublicSettings,
  getAdminSettings,
  updateSiteSettings,
  updateEmailSettings,
} from '../controllers/settingsController';
import { protect, restrictTo } from '../middleware/auth';
import { body } from 'express-validator';
import { validate } from '../middleware/validate';

const router = Router();

const siteSettingsValidator = [
  body('siteName').optional().trim().isLength({ min: 1, max: 150 }),
  body('tagline').optional().trim().isLength({ max: 200 }),
  body('phone').optional().trim().isLength({ max: 30 }),
  body('email').optional().trim().isEmail().withMessage('Provide a valid email'),
  body('address').optional().trim().isLength({ max: 300 }),
  body('businessHours').optional().trim().isLength({ max: 100 }),
  body('maintenanceMode').optional().isBoolean().toBoolean(),
];

const emailSettingsValidator = [
  body('adminNotifyEmail').optional().trim().isEmail().withMessage('Provide a valid email'),
  body('sendCustomerConfirmation').optional().isBoolean().toBoolean(),
  body('sendAdminNotification').optional().isBoolean().toBoolean(),
];

// Public — used by the storefront to render contact info, social links, SEO defaults
router.get('/', getPublicSettings);

// Admin
router.get('/admin', protect, getAdminSettings);
router.put('/site', protect, restrictTo('super_admin', 'admin'), siteSettingsValidator, validate, updateSiteSettings);
router.put(
  '/email',
  protect,
  restrictTo('super_admin', 'admin'),
  emailSettingsValidator,
  validate,
  updateEmailSettings
);

export default router;
