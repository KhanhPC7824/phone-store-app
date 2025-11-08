import { Request, Response } from 'express';
import Product from '../models/Product';
import Category from '../models/Category';
import { Op } from 'sequelize';

export const getAllProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      page = '1',
      limit = '10',
      categoryId,
      search,
      minPrice,
      maxPrice,
      brand,
      status
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const offset = (pageNum - 1) * limitNum;

    const where: any = {};

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { brand: { [Op.iLike]: `%${search}%` } },
        { model: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (minPrice) {
      where.price = { ...where.price, [Op.gte]: parseFloat(minPrice as string) };
    }

    if (maxPrice) {
      where.price = { ...where.price, [Op.lte]: parseFloat(maxPrice as string) };
    }

    if (brand) {
      where.brand = { [Op.iLike]: `%${brand}%` };
    }

    if (status) {
      where.status = status;
    }

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [
        {
          model: Category,
          as: 'Category',
          attributes: ['id', 'name']
        }
      ],
      limit: limitNum,
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      products: rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: count,
        totalPages: Math.ceil(count / limitNum)
      }
    });
  } catch (error: any) {
    console.error('Get all products error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getProductById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id, {
      include: [
        {
          model: Category,
          as: 'Category'
        }
      ]
    });

    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    res.json(product);
  } catch (error: any) {
    console.error('Get product by id error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const productData = req.body;

    // Validate category exists
    const category = await Category.findByPk(productData.categoryId);
    if (!category) {
      res.status(404).json({ message: 'Category not found' });
      return;
    }

    const product = await Product.create(productData);
    const productWithCategory = await Product.findByPk(product.id, {
      include: [
        {
          model: Category,
          as: 'Category'
        }
      ]
    });

    res.status(201).json({
      message: 'Product created successfully',
      product: productWithCategory
    });
  } catch (error: any) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const productData = req.body;

    const product = await Product.findByPk(id);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    // Validate category if provided
    if (productData.categoryId) {
      const category = await Category.findByPk(productData.categoryId);
      if (!category) {
        res.status(404).json({ message: 'Category not found' });
        return;
      }
    }

    await product.update(productData);
    const updatedProduct = await Product.findByPk(id, {
      include: [
        {
          model: Category,
          as: 'Category'
        }
      ]
    });

    res.json({
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (error: any) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    await product.destroy();
    res.json({ message: 'Product deleted successfully' });
  } catch (error: any) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

