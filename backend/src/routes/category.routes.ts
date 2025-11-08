import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../models/User';
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/category.controller';

const router = Router();

// Public routes
router.get('/', getAllCategories);
router.get('/:id', getCategoryById);

// Admin only routes
router.post('/', authenticate, authorize(UserRole.ADMIN), createCategory);
router.put('/:id', authenticate, authorize(UserRole.ADMIN), updateCategory);
router.delete('/:id', authenticate, authorize(UserRole.ADMIN), deleteCategory);

export default router;

