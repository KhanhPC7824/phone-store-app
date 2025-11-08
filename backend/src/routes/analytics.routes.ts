import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../models/User';
import {
  getRevenueOverTime,
  getTopSellingProducts,
  getUserStatistics,
  getDashboardOverview
} from '../controllers/analytics.controller';

const router = Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorize(UserRole.ADMIN));

router.get('/revenue', getRevenueOverTime);
router.get('/top-products', getTopSellingProducts);
router.get('/users', getUserStatistics);
router.get('/dashboard', getDashboardOverview);

export default router;

