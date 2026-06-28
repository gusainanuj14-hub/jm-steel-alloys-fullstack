import { Router } from 'express';
import authRoutes from './authRoutes';
import productRoutes from './productRoutes';
import categoryRoutes from './categoryRoutes';
import industryRoutes from './industryRoutes';
import testimonialRoutes from './testimonialRoutes';
import contactRoutes from './contactRoutes';
import quoteRoutes from './quoteRoutes';
import dashboardRoutes from './dashboardRoutes';
import settingsRoutes from './settingsRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/industries', industryRoutes);
router.use('/testimonials', testimonialRoutes);
router.use('/contact', contactRoutes);
router.use('/quote', quoteRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/settings', settingsRoutes);

router.get('/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'API is healthy', timestamp: new Date().toISOString() });
});

export default router;
