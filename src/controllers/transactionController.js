const TransactionService = require('../services/transactionService');

class TransactionController {
  static async getTransactions(req, res, next) {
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
      } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        type,
        category,
        startDate,
        endDate,
        sortBy,
        sortOrder
      };

      const result = await TransactionService.getTransactions(req.user.id, options);

      res.status(200).json({
        success: true,
        data: result.transactions,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }

  static async createTransaction(req, res, next) {
    try {
      const transactionData = req.body;
      const transaction = await TransactionService.createTransaction(req.user.id, transactionData);

      res.status(201).json({
        success: true,
        message: 'Transaction created successfully',
        data: transaction
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTransaction(req, res, next) {
    try {
      const { id } = req.params;
      const transaction = await TransactionService.getTransactionById(id, req.user.id);

      res.status(200).json({
        success: true,
        data: transaction
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateTransaction(req, res, next) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const transaction = await TransactionService.updateTransaction(id, req.user.id, updateData);

      res.status(200).json({
        success: true,
        message: 'Transaction updated successfully',
        data: transaction
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteTransaction(req, res, next) {
    try {
      const { id } = req.params;
      await TransactionService.deleteTransaction(id, req.user.id);

      res.status(200).json({
        success: true,
        message: 'Transaction deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  static async getSummary(req, res, next) {
    try {
      const { startDate, endDate } = req.query;
      const options = { startDate, endDate };

      const summary = await TransactionService.getFinancialSummary(req.user.id, options);

      res.status(200).json({
        success: true,
        data: summary
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAnalytics(req, res, next) {
    try {
      const { startDate, endDate, groupBy = 'date' } = req.query;
      const options = { startDate, endDate, groupBy };

      const analytics = await TransactionService.getAnalytics(req.user.id, options);

      res.status(200).json({
        success: true,
        data: analytics
      });
    } catch (error) {
      next(error);
    }
  }

  static async exportTransactions(req, res, next) {
    try {
      const { format = 'csv', startDate, endDate } = req.query;
      const options = { startDate, endDate };

      const exportData = await TransactionService.exportTransactions(req.user.id, format, options);

      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="transactions.csv"');
        
        // Convert to CSV string
        const csvString = [
          'Date,Type,Category,Amount,Description,Business',
          ...exportData.map(row => 
            `${row.Date},${row.Type},${row.Category},${row.Amount},"${row.Description}",${row.Business}`
          )
        ].join('\n');
        
        res.send(csvString);
      } else if (format === 'pdf') {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="transactions.pdf"');
        res.json(exportData);
      }
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TransactionController;
