const ReminderService = require('../services/reminderService');

class ReminderController {
  static async getReminders(req, res, next) {
    try {
      const {
        page = 1,
        limit = 10,
        reminder_type,
        is_sent,
        sortBy = 'due_date',
        sortOrder = 'ASC'
      } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        reminder_type,
        is_sent,
        sortBy,
        sortOrder
      };

      const result = await ReminderService.getUserReminders(req.user.id, options);

      res.status(200).json({
        success: true,
        data: result.reminders,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }

  static async createReminder(req, res, next) {
    try {
      const reminderData = req.body;
      const reminder = await ReminderService.createReminder(req.user.id, reminderData);

      res.status(201).json({
        success: true,
        message: 'Reminder created successfully',
        data: reminder
      });
    } catch (error) {
      next(error);
    }
  }

  static async getReminder(req, res, next) {
    try {
      const { id } = req.params;
      const reminder = await ReminderService.getReminderById(id, req.user.id);

      res.status(200).json({
        success: true,
        data: reminder
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateReminder(req, res, next) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const reminder = await ReminderService.updateReminder(id, req.user.id, updateData);

      res.status(200).json({
        success: true,
        message: 'Reminder updated successfully',
        data: reminder
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteReminder(req, res, next) {
    try {
      const { id } = req.params;
      await ReminderService.deleteReminder(id, req.user.id);

      res.status(200).json({
        success: true,
        message: 'Reminder deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  static async getUpcomingReminders(req, res, next) {
    try {
      const { days = 7 } = req.query;
      const reminders = await ReminderService.getUpcomingReminders(req.user.id, parseInt(days));

      res.status(200).json({
        success: true,
        data: reminders
      });
    } catch (error) {
      next(error);
    }
  }

  static async createTaxDeadlineReminders(req, res, next) {
    try {
      const reminders = await ReminderService.createTaxDeadlineReminders(req.user.id);

      res.status(201).json({
        success: true,
        message: 'Tax deadline reminders created successfully',
        data: reminders
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ReminderController;
