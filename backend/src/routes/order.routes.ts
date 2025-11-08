import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder
} from '../controllers/order.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', getAllOrders);
router.get('/:id', getOrderById);
router.post('/', createOrder);
router.put('/:id/status', updateOrderStatus);
router.put('/:id/cancel', cancelOrder);

export default router;

