import { Router } from 'express';
import {
  submitContactForm,
  getContactEnquiries,
  getContactEnquiryById,
  updateContactEnquiry,
  deleteContactEnquiry,
  exportContactEnquiriesCSV,
} from '../controllers/contactController';
import { contactValidator } from '../utils/validators/contactValidators';
import { validate } from '../middleware/validate';
import { protect, restrictTo } from '../middleware/auth';
import { contactFormLimiter } from '../middleware/rateLimiter';

const router = Router();

// Public
router.post('/', contactFormLimiter, contactValidator, validate, submitContactForm);

// Admin
router.get('/export/csv', protect, restrictTo('super_admin', 'admin'), exportContactEnquiriesCSV);
router.get('/', protect, getContactEnquiries);
router.get('/:id', protect, getContactEnquiryById);
router.put('/:id', protect, updateContactEnquiry);
router.delete('/:id', protect, restrictTo('super_admin', 'admin'), deleteContactEnquiry);

export default router;
