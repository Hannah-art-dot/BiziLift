const { Transaction, User } = require('../models');
const { Op } = require('sequelize');

class TransactionService {
  static async createTransaction(userId, transactionData) {
    try {
      const transaction = await Transaction.create({
        ...transactionData,
        user_id: userId
      });

      return await Transaction.findByPk(transaction.id, {
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name'] }]
      });
    } catch (error) {
      throw error;
    }
  }

  static async getTransactions(userId, options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        type,
        category,
        startDate,
        endDate,
        sortBy = 'transaction_date',
        sortOrder = 'DESC'
      } = options;

      const offset = (page - 1) * limit;
      const whereClause = { user_id: userId };

      // Add filters
      if (type) whereClause.type = type;
      if (category) whereClause.category = { [Op.iLike]: `%${category}%` };
      if (startDate && endDate) {
        whereClause.transaction_date = {
          [Op.between]: [startDate, endDate]
        };
      } else if (startDate) {
        whereClause.transaction_date = { [Op.gte]: startDate };
      } else if (endDate) {
        whereClause.transaction_date = { [Op.lte]: endDate };
      }

      const { count, rows } = await Transaction.findAndCountAll({
        where: whereClause,
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name'] }],
        order: [[sortBy, sortOrder]],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      return {
        transactions: rows,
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

  static async getTransactionById(transactionId, userId) {
    try {
      const transaction = await Transaction.findOne({
        where: { id: transactionId, user_id: userId },
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name'] }]
      });

      if (!transaction) {
        throw new Error('Transaction not found');
      }

      return transaction;
    } catch (error) {
      throw error;
    }
  }

  static async updateTransaction(transactionId, userId, updateData) {
    try {
      const transaction = await Transaction.findOne({
        where: { id: transactionId, user_id: userId }
      });

      if (!transaction) {
        throw new Error('Transaction not found');
      }

      await transaction.update(updateData);
      return await Transaction.findByPk(transaction.id, {
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name'] }]
      });
    } catch (error) {
      throw error;
    }
  }

  static async deleteTransaction(transactionId, userId) {
    try {
      const transaction = await Transaction.findOne({
        where: { id: transactionId, user_id: userId }
      });

      if (!transaction) {
        throw new Error('Transaction not found');
      }

      await transaction.destroy();
      return { message: 'Transaction deleted successfully' };
    } catch (error) {
      throw error;
    }
  }

  static async getFinancialSummary(userId, options = {}) {
    try {
      const { startDate, endDate } = options;
      const whereClause = { user_id: userId };

      if (startDate && endDate) {
        whereClause.transaction_date = {
          [Op.between]: [startDate, endDate]
        };
      }

      const transactions = await Transaction.findAll({
        where: whereClause,
        attributes: ['type', 'amount']
      });

      const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

      const totalExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

      const balance = totalIncome - totalExpenses;

      return {
        totalIncome,
        totalExpenses,
        balance,
        transactionCount: transactions.length
      };
    } catch (error) {
      throw error;
    }
  }

  static async getAnalytics(userId, options = {}) {
    try {
      const { startDate, endDate, groupBy = 'date' } = options;
      const whereClause = { user_id: userId };

      if (startDate && endDate) {
        whereClause.transaction_date = {
          [Op.between]: [startDate, endDate]
        };
      }

      let groupByClause;
      if (groupBy === 'date') {
        groupByClause = ['transaction_date', 'type'];
      } else if (groupBy === 'category') {
        groupByClause = ['category', 'type'];
      }

      const analytics = await Transaction.findAll({
        where: whereClause,
        attributes: [
          ...groupByClause,
          [Transaction.sequelize.fn('SUM', Transaction.sequelize.col('amount')), 'total']
        ],
        group: groupByClause,
        order: [[groupByClause[0], 'ASC']]
      });

      return analytics;
    } catch (error) {
      throw error;
    }
  }

  static async exportTransactions(userId, format = 'csv', options = {}) {
    try {
      const { startDate, endDate } = options;
      const whereClause = { user_id: userId };

      if (startDate && endDate) {
        whereClause.transaction_date = {
          [Op.between]: [startDate, endDate]
        };
      }

      const transactions = await Transaction.findAll({
        where: whereClause,
        include: [{ model: User, as: 'user', attributes: ['business_name'] }],
        order: [['transaction_date', 'DESC']]
      });

      if (format === 'csv') {
        return this.generateCSV(transactions);
      } else if (format === 'pdf') {
        return this.generatePDF(transactions);
      }

      throw new Error('Unsupported export format');
    } catch (error) {
      throw error;
    }
  }

  static generateCSV(transactions) {
    const csvData = transactions.map(transaction => ({
      Date: transaction.transaction_date,
      Type: transaction.type,
      Category: transaction.category,
      Amount: transaction.amount,
      Description: transaction.description,
      Business: transaction.user?.business_name || 'N/A'
    }));

    return csvData;
  }

  static generatePDF(transactions) {
    // This would require PDF generation library like PDFKit
    // For now, return the data structure
    return {
      transactions: transactions.map(t => ({
        date: t.transaction_date,
        type: t.type,
        category: t.category,
        amount: t.amount,
        description: t.description
      }))
    };
  }
}

module.exports = TransactionService;
