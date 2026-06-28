import { Router } from 'express';
import { login, refresh, logout, getProfile } from '../controllers/authController';
import { loginValidator } from '../utils/validators/authValidators';
import { validate } from '../middleware/validate';
import { protect } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/login', authLimiter, loginValidator, validate, login);
router.post('/refresh', refresh);
router.post('/logout', protect, logout);
router.get('/me', protect, getProfile);

export default router;
