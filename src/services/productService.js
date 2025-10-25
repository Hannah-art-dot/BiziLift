const { Product, User } = require('../models');
const { Op } = require('sequelize');

class ProductService {
  static async createProduct(userId, productData) {
    try {
      const product = await Product.create({
        ...productData,
        user_id: userId
      });

      return await Product.findByPk(product.id, {
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name', 'business_logo_url'] }]
      });
    } catch (error) {
      throw error;
    }
  }

  static async getProducts(options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        search,
        category,
        minPrice,
        maxPrice,
        sortBy = 'created_at',
        sortOrder = 'DESC'
      } = options;

      const offset = (page - 1) * limit;
      const whereClause = { status: 'active' };

      // Add search functionality
      if (search) {
        whereClause[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
          { category: { [Op.iLike]: `%${search}%` } }
        ];
      }

      // Add category filter
      if (category) {
        whereClause.category = { [Op.iLike]: `%${category}%` };
      }

      // Add price range filter
      if (minPrice !== undefined || maxPrice !== undefined) {
        whereClause.price = {};
        if (minPrice !== undefined) whereClause.price[Op.gte] = minPrice;
        if (maxPrice !== undefined) whereClause.price[Op.lte] = maxPrice;
      }

      const { count, rows } = await Product.findAndCountAll({
        where: whereClause,
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name', 'business_logo_url'] }],
        order: [[sortBy, sortOrder]],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      return {
        products: rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit)
        }
      };
    } catch (error) {
      throw error;
    }
  }

  static async getProductById(productId) {
    try {
      const product = await Product.findOne({
        where: { id: productId, status: 'active' },
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name', 'business_logo_url', 'phone_number', 'location'] }]
      });

      if (!product) {
        throw new Error('Product not found');
      }

      return product;
    } catch (error) {
      throw error;
    }
  }

  static async getUserProducts(userId, options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        status,
        sortBy = 'created_at',
        sortOrder = 'DESC'
      } = options;

      const offset = (page - 1) * limit;
      const whereClause = { user_id: userId };

      if (status) {
        whereClause.status = status;
      }

      const { count, rows } = await Product.findAndCountAll({
        where: whereClause,
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name'] }],
        order: [[sortBy, sortOrder]],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      return {
        products: rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit)
        }
      };
    } catch (error) {
      throw error;
    }
  }

  static async updateProduct(productId, userId, updateData) {
    try {
      const product = await Product.findOne({
        where: { id: productId, user_id: userId }
      });

      if (!product) {
        throw new Error('Product not found or you do not have permission to update it');
      }

      await product.update(updateData);
      return await Product.findByPk(product.id, {
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name'] }]
      });
    } catch (error) {
      throw error;
    }
  }

  static async deleteProduct(productId, userId) {
    try {
      const product = await Product.findOne({
        where: { id: productId, user_id: userId }
      });

      if (!product) {
        throw new Error('Product not found or you do not have permission to delete it');
      }

      await product.destroy();
      return { message: 'Product deleted successfully' };
    } catch (error) {
      throw error;
    }
  }

  static async incrementViewCount(productId) {
    try {
      const product = await Product.findByPk(productId);
      if (product) {
        product.views_count += 1;
        await product.save();
      }
    } catch (error) {
      // Don't throw error for view count increment
      console.error('Error incrementing view count:', error);
    }
  }

  static async flagProduct(productId, adminId) {
    try {
      const product = await Product.findByPk(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      product.status = 'flagged';
      await product.save();

      return { message: 'Product flagged successfully' };
    } catch (error) {
      throw error;
    }
  }

  static async getProductCategories() {
    try {
      const categories = await Product.findAll({
        attributes: ['category'],
        where: {
          category: { [Op.ne]: null },
          status: 'active'
        },
        group: ['category'],
        order: [['category', 'ASC']]
      });

      return categories.map(cat => cat.category).filter(Boolean);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = ProductService;
