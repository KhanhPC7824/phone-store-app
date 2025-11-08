import { Request, Response } from 'express';
import { Op, Sequelize } from 'sequelize';
import Order, { OrderStatus } from '../models/Order';
import OrderItem from '../models/OrderItem';
import Product from '../models/Product';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth.middleware';
import { QueryTypes } from 'sequelize';
import sequelize from '../config/database';

// Get revenue over time
export const getRevenueOverTime = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { period = 'month', startDate, endDate } = req.query;

    // Calculate date range
    let start: Date;
    let end: Date = new Date();

    if (startDate && endDate) {
      start = new Date(startDate as string);
      end = new Date(endDate as string);
    } else {
      // Default: last 30 days
      start = new Date();
      start.setDate(start.getDate() - 30);
    }

    // Use raw query for better PostgreSQL date functions
    const dateColumn = period === 'day' ? "DATE_TRUNC('day', \"createdAt\")" 
                     : period === 'week' ? "DATE_TRUNC('week', \"createdAt\")"
                     : "DATE_TRUNC('month', \"createdAt\")";
    
    const query = `
      SELECT 
        ${dateColumn} as date,
        SUM("totalAmount")::float as revenue,
        COUNT(id)::int as "orderCount"
      FROM orders
      WHERE status != 'cancelled'
        AND "createdAt" >= :startDate
        AND "createdAt" <= :endDate
      GROUP BY date
      ORDER BY date ASC
    `;

    const revenueData = await sequelize.query(query, {
      replacements: {
        startDate: start,
        endDate: end
      },
      type: QueryTypes.SELECT
    }) as any[];

    // Format data for chart
    const formattedData = revenueData.map((item: any) => {
      const date = item.date ? (item.date instanceof Date ? item.date : new Date(item.date)) : null;
      return {
        date: date ? date.toISOString().split('T')[0] : '',
        revenue: parseFloat(item.revenue || 0),
        orderCount: parseInt(item.orderCount || 0)
      };
    });

    res.json({
      period,
      data: formattedData,
      totalRevenue: formattedData.reduce((sum, item) => sum + item.revenue, 0),
      totalOrders: formattedData.reduce((sum, item) => sum + item.orderCount, 0)
    });
  } catch (error: any) {
    console.error('Get revenue over time error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get top selling products
export const getTopSellingProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { limit = 10, startDate, endDate } = req.query;

    let dateFilter = '';
    const replacements: any = {
      limit: parseInt(limit as string)
    };

    if (startDate && endDate) {
      dateFilter = 'AND o."createdAt" >= :startDate AND o."createdAt" <= :endDate';
      replacements.startDate = new Date(startDate as string);
      replacements.endDate = new Date(endDate as string);
    }

    // Use subquery approach for better performance
    const topProductsQuery = `
      SELECT 
        oi."productId",
        SUM(oi.quantity)::int as "totalQuantity",
        SUM(oi.price * oi.quantity)::float as "totalRevenue",
        p.id,
        p.name,
        p.brand,
        p.images,
        p.price
      FROM order_items oi
      INNER JOIN orders o ON oi."orderId" = o.id
      INNER JOIN products p ON oi."productId" = p.id
      WHERE o.status != 'cancelled'
        ${dateFilter}
      GROUP BY oi."productId", p.id, p.name, p.brand, p.images, p.price
      ORDER BY "totalQuantity" DESC
      LIMIT :limit
    `;

    const topProducts = await sequelize.query(topProductsQuery, {
      replacements,
      type: QueryTypes.SELECT
    }) as any[];

    const formattedProducts = topProducts.map((item: any) => ({
      productId: item.productId,
      productName: item.name || 'Unknown',
      brand: item.brand || '',
      image: Array.isArray(item.images) ? item.images[0] : (item.images || ''),
      totalQuantity: parseInt(item.totalQuantity || 0),
      totalRevenue: parseFloat(item.totalRevenue || 0)
    }));

    res.json({
      products: formattedProducts
    });
  } catch (error: any) {
    console.error('Get top selling products error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get user statistics
export const getUserStatistics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { period = 'month' } = req.query;

    // Calculate date range
    let dateThreshold: Date;
    switch (period) {
      case 'week':
        dateThreshold = new Date();
        dateThreshold.setDate(dateThreshold.getDate() - 7);
        break;
      case 'month':
        dateThreshold = new Date();
        dateThreshold.setMonth(dateThreshold.getMonth() - 1);
        break;
      case 'year':
        dateThreshold = new Date();
        dateThreshold.setFullYear(dateThreshold.getFullYear() - 1);
        break;
      default:
        dateThreshold = new Date();
        dateThreshold.setMonth(dateThreshold.getMonth() - 1);
    }

    // New users in period
    const newUsers = await User.count({
      where: {
        createdAt: {
          [Op.gte]: dateThreshold
        },
        role: 'user'
      }
    });

    // Total users
    const totalUsers = await User.count({
      where: {
        role: 'user'
      }
    });

    // Users with orders
    const usersWithOrders = await User.count({
      include: [
        {
          model: Order,
          as: 'Orders',
          required: true,
          where: {
            status: {
              [Op.ne]: OrderStatus.CANCELLED
            }
          }
        }
      ],
      distinct: true
    });

    // Users by registration date (last 30 days)
    const usersByDate = await User.findAll({
      where: {
        createdAt: {
          [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        },
        role: 'user'
      },
      attributes: [
        [sequelize.fn('DATE', sequelize.col('createdAt')), 'date'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: [sequelize.fn('DATE', sequelize.col('createdAt'))],
      order: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'ASC']],
      raw: true
    });

    const formattedUsersByDate = usersByDate.map((item: any) => ({
      date: item.date ? new Date(item.date).toISOString().split('T')[0] : '',
      count: parseInt(item.count || 0)
    }));

    res.json({
      period,
      newUsers,
      totalUsers,
      usersWithOrders,
      usersByDate: formattedUsersByDate
    });
  } catch (error: any) {
    console.error('Get user statistics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get dashboard overview
export const getDashboardOverview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Total stats
    const [totalProducts, totalOrders, totalUsers, totalRevenue] = await Promise.all([
      Product.count({ where: { status: 'active' } }),
      Order.count(),
      User.count({ where: { role: 'user' } }),
      Order.sum('totalAmount', {
        where: {
          status: {
            [Op.ne]: OrderStatus.CANCELLED
          }
        }
      })
    ]);

    // Today's stats
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [todayOrders, todayRevenue, todayUsers] = await Promise.all([
      Order.count({
        where: {
          createdAt: {
            [Op.between]: [todayStart, todayEnd]
          }
        }
      }),
      Order.sum('totalAmount', {
        where: {
          createdAt: {
            [Op.between]: [todayStart, todayEnd]
          },
          status: {
            [Op.ne]: OrderStatus.CANCELLED
          }
        }
      }),
      User.count({
        where: {
          createdAt: {
            [Op.between]: [todayStart, todayEnd]
          },
          role: 'user'
        }
      })
    ]);

    // Orders by status
    const ordersByStatus = await Order.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    const statusCounts: { [key: string]: number } = {};
    ordersByStatus.forEach((item: any) => {
      statusCounts[item.status] = parseInt(item.count || 0);
    });

    res.json({
      totals: {
        products: totalProducts,
        orders: totalOrders,
        users: totalUsers,
        revenue: Number(totalRevenue) || 0
      },
      today: {
        orders: todayOrders,
        revenue: Number(todayRevenue) || 0,
        newUsers: todayUsers
      },
      ordersByStatus: statusCounts
    });
  } catch (error: any) {
    console.error('Get dashboard overview error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

