import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface ProductAttributes {
  id: number;
  name: string;
  description?: string;
  price: number;
  discount?: number;
  stock: number;
  brand: string;
  model: string;
  color?: string;
  storage?: string;
  ram?: string;
  screenSize?: string;
  camera?: string;
  battery?: string;
  os?: string;
  images: string[];
  categoryId: number;
  status: 'active' | 'inactive';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ProductCreationAttributes extends Optional<ProductAttributes, 'id' | 'discount' | 'description' | 'color' | 'storage' | 'ram' | 'screenSize' | 'camera' | 'battery' | 'os' | 'status' | 'createdAt' | 'updatedAt'> {}

class Product extends Model<ProductAttributes, ProductCreationAttributes> implements ProductAttributes {
  public id!: number;
  public name!: string;
  public description?: string;
  public price!: number;
  public discount?: number;
  public stock!: number;
  public brand!: string;
  public model!: string;
  public color?: string;
  public storage?: string;
  public ram?: string;
  public screenSize?: string;
  public camera?: string;
  public battery?: string;
  public os?: string;
  public images!: string[];
  public categoryId!: number;
  public status!: 'active' | 'inactive';
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  
  // Associations (defined in models/index.ts)
  public Category?: any;
}

Product.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    discount: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 100
      }
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    brand: {
      type: DataTypes.STRING,
      allowNull: false
    },
    model: {
      type: DataTypes.STRING,
      allowNull: false
    },
    color: {
      type: DataTypes.STRING,
      allowNull: true
    },
    storage: {
      type: DataTypes.STRING,
      allowNull: true
    },
    ram: {
      type: DataTypes.STRING,
      allowNull: true
    },
    screenSize: {
      type: DataTypes.STRING,
      allowNull: true
    },
    camera: {
      type: DataTypes.STRING,
      allowNull: true
    },
    battery: {
      type: DataTypes.STRING,
      allowNull: true
    },
    os: {
      type: DataTypes.STRING,
      allowNull: true
    },
    images: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: false,
      defaultValue: []
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'categories',
        key: 'id'
      }
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      defaultValue: 'active',
      allowNull: false
    }
  },
  {
    sequelize,
    tableName: 'products',
    timestamps: true
  }
);

export default Product;

