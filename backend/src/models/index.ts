// Export all models for easier imports
import User from './User';
import Category from './Category';
import Product from './Product';
import Order from './Order';
import OrderItem from './OrderItem';

// Setup associations - must be called after all models are initialized
export function setupAssociations() {
  // Product - Category
  Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'Category' });
  Category.hasMany(Product, { foreignKey: 'categoryId', as: 'Products' });

  // Order - User
  Order.belongsTo(User, { foreignKey: 'userId', as: 'User' });
  User.hasMany(Order, { foreignKey: 'userId', as: 'Orders' });

  // Order - OrderItem
  Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'OrderItems' });
  OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'Order' });

  // OrderItem - Product
  OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'Product' });
  Product.hasMany(OrderItem, { foreignKey: 'productId', as: 'OrderItems' });
}

// Auto-setup associations when this module is imported
setupAssociations();

export { User, Category, Product, Order, OrderItem };

