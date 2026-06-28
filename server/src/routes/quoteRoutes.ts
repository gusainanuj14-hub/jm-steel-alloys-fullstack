import { Router } from 'express';
import {
  submitQuoteRequest,
  getQuoteRequests,
  getQuoteRequestById,
  updateQuoteRequest,
  deleteQuoteRequest,
  exportQuoteRequestsCSV,
} from '../controllers/quoteController';
import { quoteValidator } from '../utils/validators/contactValidators';
import { validate } from '../middleware/validate';
import { protect, restrictTo } from '../middleware/auth';
import { contactFormLimiter } from '../middleware/rateLimiter';

const router = Router();

// Public
router.post('/', contactFormLimiter, quoteValidator, validate, submitQuoteRequest);

// Admin
router.get('/export/csv', protect, restrictTo('super_admin', 'admin'), exportQuoteRequestsCSV);
router.get('/', protect, getQuoteRequests);
router.get('/:id', protect, getQuoteRequestById);
router.put('/:id', protect, updateQuoteRequest);
router.delete('/:id', protect, restrictTo('super_admin', 'admin'), deleteQuoteRequest);

export default router;
