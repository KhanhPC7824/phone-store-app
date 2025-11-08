import { Request, Response } from 'express';
import Order, { OrderStatus } from '../models/Order';
import OrderItem from '../models/OrderItem';
import Product from '../models/Product';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth.middleware';

export const getAllOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { role, id: userId } = req.user!;
    const { page = '1', limit = '10', status } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const offset = (pageNum - 1) * limitNum;

    const where: any = {};
    
    // Users can only see their own orders
    if (role === 'user') {
      where.userId = userId;
    }

    if (status) {
      where.status = status;
    }

    const { count, rows } = await Order.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['id', 'email', 'fullName', 'phone']
        },
        {
          model: OrderItem,
          as: 'OrderItems',
          include: [
            {
              model: Product,
              as: 'Product',
              attributes: ['id', 'name', 'images', 'brand', 'model']
            }
          ]
        }
      ],
      limit: limitNum,
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      orders: rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: count,
        totalPages: Math.ceil(count / limitNum)
      }
    });
  } catch (error: any) {
    console.error('Get all orders error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getOrderById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { role, id: userId } = req.user!;

    const where: any = { id };
    
    // Users can only see their own orders
    if (role === 'user') {
      where.userId = userId;
    }

    const order = await Order.findOne({
      where,
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['id', 'email', 'fullName', 'phone']
        },
        {
          model: OrderItem,
          as: 'OrderItems',
          include: [
            {
              model: Product,
              as: 'Product'
            }
          ]
        }
      ]
    });

    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    res.json(order);
  } catch (error: any) {
    console.error('Get order by id error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { items, shippingAddress, shippingPhone, shippingName, notes } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ message: 'Order items are required' });
      return;
    }

    // Calculate total amount and validate products
    let totalAmount = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = await Product.findByPk(item.productId);
      if (!product) {
        res.status(404).json({ message: `Product with id ${item.productId} not found` });
        return;
      }

      if (product.stock < item.quantity) {
        res.status(400).json({ message: `Insufficient stock for product ${product.name}` });
        return;
      }

      const itemPrice = product.discount
        ? Number(product.price) * (1 - Number(product.discount) / 100)
        : Number(product.price);
      
      const itemTotal = itemPrice * item.quantity;
      totalAmount += itemTotal;

      orderItemsData.push({
        productId: item.productId,
        quantity: item.quantity,
        price: itemPrice,
        product // Store for later use
      });
    }

    // Create order
    const order = await Order.create({
      userId,
      totalAmount,
      shippingAddress,
      shippingPhone,
      shippingName,
      notes,
      status: OrderStatus.PENDING
    });

    // Create order items and update stock
    for (const itemData of orderItemsData) {
      await OrderItem.create({
        orderId: order.id,
        productId: itemData.productId,
        quantity: itemData.quantity,
        price: itemData.price
      });

      // Update product stock
      await itemData.product.decrement('stock', { by: itemData.quantity });
    }

    const orderWithDetails = await Order.findByPk(order.id, {
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['id', 'email', 'fullName', 'phone']
        },
        {
          model: OrderItem,
          as: 'OrderItems',
          include: [
            {
              model: Product,
              as: 'Product'
            }
          ]
        }
      ]
    });

    res.status(201).json({
      message: 'Order created successfully',
      order: orderWithDetails
    });
  } catch (error: any) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!Object.values(OrderStatus).includes(status)) {
      res.status(400).json({ message: 'Invalid order status' });
      return;
    }

    const order = await Order.findByPk(id);
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    await order.update({ status });
    const updatedOrder = await Order.findByPk(id, {
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['id', 'email', 'fullName', 'phone']
        },
        {
          model: OrderItem,
          as: 'OrderItems',
          include: [
            {
              model: Product,
              as: 'Product'
            }
          ]
        }
      ]
    });

    res.json({
      message: 'Order status updated successfully',
      order: updatedOrder
    });
  } catch (error: any) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const cancelOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { role, id: userId } = req.user!;

    const where: any = { id };
    if (role === 'user') {
      where.userId = userId;
    }

    const order = await Order.findOne({
      where,
      include: [
        {
          model: OrderItem,
          as: 'OrderItems',
          include: [
            {
              model: Product,
              as: 'Product'
            }
          ]
        }
      ]
    });

    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    if (order.status === OrderStatus.DELIVERED || order.status === OrderStatus.CANCELLED) {
      res.status(400).json({ message: 'Cannot cancel this order' });
      return;
    }

    // Restore stock
    for (const item of order.OrderItems || []) {
      await Product.increment('stock', {
        by: item.quantity,
        where: { id: item.productId }
      });
    }

    await order.update({ status: OrderStatus.CANCELLED });

    res.json({ message: 'Order cancelled successfully' });
  } catch (error: any) {
    console.error('Cancel order error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

