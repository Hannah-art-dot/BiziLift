const { User, Product, Transaction, Reminder } = require('../models');
const { Op } = require('sequelize');

class AdminController {
  static async getAllUsers(req, res, next) {
    try {
      const {
        page = 1,
        limit = 10,
        role,
        search,
        sortBy = 'created_at',
        sortOrder = 'DESC'
      } = req.query;

      const offset = (page - 1) * limit;
      const whereClause = {};

      if (role) {
        whereClause.role = role;
      }

      if (search) {
        whereClause[Op.or] = [
          { email: { [Op.iLike]: `%${search}%` } },
          { business_name: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows } = await User.findAndCountAll({
        where: whereClause,
        attributes: { exclude: ['password'] },
        order: [[sortBy, sortOrder]],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.status(200).json({
        success: true,
        data: rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit)
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async getStatistics(req, res, next) {
    try {
      const [
        totalUsers,
        totalBusinessOwners,
        totalProducts,
        totalTransactions,
        totalReminders,
        recentUsers,
        recentProducts
      ] = await Promise.all([
        User.count(),
        User.count({ where: { role: 'business_owner' } }),
        Product.count({ where: { status: 'active' } }),
        Transaction.count(),
        Reminder.count(),
        User.count({
          where: {
            created_at: {
              [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
            }
          }
        }),
        Product.count({
          where: {
            created_at: {
              [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
            }
          }
        })
      ]);

      // Get revenue statistics
      const revenueData = await Transaction.findAll({
        where: { type: 'income' },
        attributes: [
          [Transaction.sequelize.fn('SUM', Transaction.sequelize.col('amount')), 'total_revenue'],
          [Transaction.sequelize.fn('COUNT', Transaction.sequelize.col('id')), 'transaction_count']
        ],
        raw: true
      });

      const totalRevenue = revenueData[0]?.total_revenue || 0;

      // Get user growth over time (last 12 months)
      const userGrowth = await User.findAll({
        attributes: [
          [User.sequelize.fn('DATE_TRUNC', 'month', User.sequelize.col('created_at')), 'month'],
          [User.sequelize.fn('COUNT', User.sequelize.col('id')), 'count']
        ],
        where: {
          created_at: {
            [Op.gte]: new Date(Date.now() - 12 * 30 * 24 * 60 * 60 * 1000) // Last 12 months
          }
        },
        group: [User.sequelize.fn('DATE_TRUNC', 'month', User.sequelize.col('created_at'))],
        order: [[User.sequelize.fn('DATE_TRUNC', 'month', User.sequelize.col('created_at')), 'ASC']],
        raw: true
      });

      res.status(200).json({
        success: true,
        data: {
          overview: {
            totalUsers,
            totalBusinessOwners,
            totalProducts,
            totalTransactions,
            totalReminders,
            totalRevenue: parseFloat(totalRevenue)
          },
          growth: {
            newUsersLast30Days: recentUsers,
            newProductsLast30Days: recentProducts
          },
          userGrowth,
          platformHealth: {
            activeUsers: totalUsers,
            businessRegistrationRate: totalBusinessOwners / totalUsers * 100,
            averageProductsPerBusiness: totalProducts / totalBusinessOwners || 0
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async flagProduct(req, res, next) {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const product = await Product.findByPk(id);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      product.status = 'flagged';
      await product.save();

      res.status(200).json({
        success: true,
        message: 'Product flagged successfully',
        data: {
          productId: product.id,
          status: product.status,
          flaggedBy: req.user.id,
          reason: reason,
          flaggedAt: new Date()
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async getFlaggedProducts(req, res, next) {
    try {
      const {
        page = 1,
        limit = 10,
        sortBy = 'updated_at',
        sortOrder = 'DESC'
      } = req.query;

      const offset = (page - 1) * limit;

      const { count, rows } = await Product.findAndCountAll({
        where: { status: 'flagged' },
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name'] }],
        order: [[sortBy, sortOrder]],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.status(200).json({
        success: true,
        data: rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit)
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async unflagProduct(req, res, next) {
    try {
      const { id } = req.params;

      const product = await Product.findByPk(id);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      product.status = 'active';
      await product.save();

      res.status(200).json({
        success: true,
        message: 'Product unflagged successfully',
        data: {
          productId: product.id,
          status: product.status,
          unflaggedBy: req.user.id,
          unflaggedAt: new Date()
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteUser(req, res, next) {
    try {
      const { id } = req.params;

      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Soft delete the user
      await user.destroy();

      res.status(200).json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AdminController;
