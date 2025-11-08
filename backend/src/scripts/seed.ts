import sequelize from '../config/database';
import User, { UserRole } from '../models/User';
import Category from '../models/Category';
import Product from '../models/Product';
import bcrypt from 'bcryptjs';

// Import models to trigger associations
import '../models';

async function seed() {
  try {
    console.log('🌱 Starting database seed...');

    // Sync database
    await sequelize.sync({ alter: true });

    // 1. Create Admin User (if not exists)
    const adminEmail = 'admin@phonestore.com';
    let admin = await User.findOne({ where: { email: adminEmail } });
    
    if (!admin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      admin = await User.create({
        email: adminEmail,
        password: hashedPassword,
        fullName: 'Admin User',
        role: UserRole.ADMIN
      });
      console.log('✅ Admin user created:', adminEmail, '/ admin123');
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    // 2. Create Categories
    const categories = [
      { name: 'iPhone', description: 'Điện thoại iPhone của Apple' },
      { name: 'Samsung', description: 'Điện thoại Samsung Galaxy' },
      { name: 'Xiaomi', description: 'Điện thoại Xiaomi' },
      { name: 'OPPO', description: 'Điện thoại OPPO' },
      { name: 'Realme', description: 'Điện thoại Realme' }
    ];

    const createdCategories = [];
    for (const catData of categories) {
      let category = await Category.findOne({ where: { name: catData.name } });
      if (!category) {
        category = await Category.create(catData);
        createdCategories.push(category);
        console.log(`✅ Category created: ${catData.name}`);
      } else {
        createdCategories.push(category);
        console.log(`ℹ️  Category already exists: ${catData.name}`);
      }
    }

    // 3. Create Products
    const products = [
      {
        name: 'iPhone 15 Pro Max 256GB',
        description: 'iPhone 15 Pro Max với chip A17 Pro, camera 48MP, pin lâu hơn',
        price: 28990000,
        discount: 5,
        stock: 50,
        brand: 'Apple',
        model: 'iPhone 15 Pro Max',
        color: 'Titanium Natural',
        storage: '256GB',
        ram: '8GB',
        screenSize: '6.7 inch',
        camera: '48MP + 12MP + 12MP',
        battery: '4422 mAh',
        os: 'iOS 17',
        images: ['https://cdsassets.apple.com/live/7WUAS350/images/tech-specs/iphone-15-pro-max.png'],
        categoryId: createdCategories[0].id,
        status: 'active' as 'active'
      },
      {
        name: 'Samsung Galaxy S24 Ultra 512GB',
        description: 'Galaxy S24 Ultra với S Pen, camera 200MP, màn hình Dynamic AMOLED 2X',
        price: 29990000,
        discount: 0,
        stock: 30,
        brand: 'Samsung',
        model: 'Galaxy S24 Ultra',
        color: 'Titanium Black',
        storage: '512GB',
        ram: '12GB',
        screenSize: '6.8 inch',
        camera: '200MP + 50MP + 12MP + 10MP',
        battery: '5000 mAh',
        os: 'Android 14',
        images: ['https://via.placeholder.com/400x400?text=Samsung+S24+Ultra'],
        categoryId: createdCategories[1].id,
        status: 'active' as 'active'
      },
      {
        name: 'Xiaomi 14 Pro 512GB',
        description: 'Xiaomi 14 Pro với chip Snapdragon 8 Gen 3, camera Leica',
        price: 19990000,
        discount: 10,
        stock: 40,
        brand: 'Xiaomi',
        model: '14 Pro',
        color: 'Black',
        storage: '512GB',
        ram: '16GB',
        screenSize: '6.73 inch',
        camera: '50MP + 50MP + 50MP',
        battery: '4880 mAh',
        os: 'MIUI 15',
        images: ['https://via.placeholder.com/400x400?text=Xiaomi+14+Pro'],
        categoryId: createdCategories[2].id,
        status: 'active' as 'active'
      },
      {
        name: 'iPhone 15 128GB',
        description: 'iPhone 15 với chip A16 Bionic, camera 48MP dual camera',
        price: 19990000,
        discount: 0,
        stock: 60,
        brand: 'Apple',
        model: 'iPhone 15',
        color: 'Blue',
        storage: '128GB',
        ram: '6GB',
        screenSize: '6.1 inch',
        camera: '48MP + 12MP',
        battery: '3349 mAh',
        os: 'iOS 17',
        images: ['https://via.placeholder.com/400x400?text=iPhone+15'],
        categoryId: createdCategories[0].id,
        status: 'active' as 'active'
      },
      {
        name: 'Samsung Galaxy A55 5G 256GB',
        description: 'Galaxy A55 với màn hình Super AMOLED, camera 50MP',
        price: 8990000,
        discount: 15,
        stock: 80,
        brand: 'Samsung',
        model: 'Galaxy A55 5G',
        color: 'Awesome Navy',
        storage: '256GB',
        ram: '8GB',
        screenSize: '6.6 inch',
        camera: '50MP + 12MP + 5MP',
        battery: '5000 mAh',
        os: 'Android 14',
        images: ['https://via.placeholder.com/400x400?text=Galaxy+A55'],
        categoryId: createdCategories[1].id,
        status: 'active' as 'active'
      },
      {
        name: 'OPPO Find X7 Ultra 512GB',
        description: 'OPPO Find X7 Ultra với camera Hasselblad, chip Snapdragon 8 Gen 3',
        price: 24990000,
        discount: 8,
        stock: 25,
        brand: 'OPPO',
        model: 'Find X7 Ultra',
        color: 'Ocean Blue',
        storage: '512GB',
        ram: '16GB',
        screenSize: '6.82 inch',
        camera: '50MP + 50MP + 50MP + 64MP',
        battery: '5000 mAh',
        os: 'ColorOS 14',
        images: ['https://via.placeholder.com/400x400?text=OPPO+X7+Ultra'],
        categoryId: createdCategories[3].id,
        status: 'active' as 'active'
      },
      {
        name: 'Realme GT 6 256GB',
        description: 'Realme GT 6 với chip Snapdragon 8s Gen 3, sạc nhanh 120W',
        price: 12990000,
        discount: 12,
        stock: 45,
        brand: 'Realme',
        model: 'GT 6',
        color: 'Fluid Silver',
        storage: '256GB',
        ram: '16GB',
        screenSize: '6.78 inch',
        camera: '50MP + 8MP + 2MP',
        battery: '5500 mAh',
        os: 'Realme UI 5.0',
        images: ['https://via.placeholder.com/400x400?text=Realme+GT+6'],
        categoryId: createdCategories[4].id,
        status: 'active' as 'active'
      },
      {
        name: 'Xiaomi Redmi Note 13 Pro 256GB',
        description: 'Redmi Note 13 Pro với camera 200MP, màn hình AMOLED',
        price: 6990000,
        discount: 20,
        stock: 100,
        brand: 'Xiaomi',
        model: 'Redmi Note 13 Pro',
        color: 'Purple',
        storage: '256GB',
        ram: '12GB',
        screenSize: '6.67 inch',
        camera: '200MP + 8MP + 2MP',
        battery: '5100 mAh',
        os: 'MIUI 14',
        images: ['https://via.placeholder.com/400x400?text=Redmi+Note+13'],
        categoryId: createdCategories[2].id,
        status: 'active' as 'active'
      }
    ];

    for (const productData of products) {
      const existing = await Product.findOne({ 
        where: { 
          name: productData.name,
          model: productData.model 
        } 
      });
      
      if (!existing) {
        await Product.create(productData as any);
        console.log(`✅ Product created: ${productData.name}`);
      } else {
        // Update existing product with new data
        await existing.update(productData as any);
        console.log(`🔄 Product updated: ${productData.name}`);
      }
    }

    console.log('\n✅ Database seed completed successfully!');
    console.log('\n📱 Login credentials:');
    console.log('   Admin: admin@phonestore.com / admin123');
    console.log('   (Or use any user account you created)');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seed();

