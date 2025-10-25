const { Reminder, User } = require('../models');
const { Op } = require('sequelize');
const emailConfig = require('../config/email');

class ReminderService {
  static async createReminder(userId, reminderData) {
    try {
      const reminder = await Reminder.create({
        ...reminderData,
        user_id: userId
      });

      return await Reminder.findByPk(reminder.id, {
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name'] }]
      });
    } catch (error) {
      throw error;
    }
  }

  static async getUserReminders(userId, options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        reminder_type,
        is_sent,
        sortBy = 'due_date',
        sortOrder = 'ASC'
      } = options;

      const offset = (page - 1) * limit;
      const whereClause = { user_id: userId };

      if (reminder_type) {
        whereClause.reminder_type = reminder_type;
      }

      if (is_sent !== undefined) {
        whereClause.is_sent = is_sent === 'true';
      }

      const { count, rows } = await Reminder.findAndCountAll({
        where: whereClause,
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name'] }],
        order: [[sortBy, sortOrder]],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      return {
        reminders: rows,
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

  static async getUpcomingReminders(userId, days = 7) {
    try {
      const today = new Date();
      const futureDate = new Date();
      futureDate.setDate(today.getDate() + days);

      const reminders = await Reminder.findAll({
        where: {
          user_id: userId,
          due_date: {
            [Op.between]: [today, futureDate]
          },
          is_sent: false
        },
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name'] }],
        order: [['due_date', 'ASC']]
      });

      return reminders;
    } catch (error) {
      throw error;
    }
  }

  static async updateReminder(reminderId, userId, updateData) {
    try {
      const reminder = await Reminder.findOne({
        where: { id: reminderId, user_id: userId }
      });

      if (!reminder) {
        throw new Error('Reminder not found or you do not have permission to update it');
      }

      await reminder.update(updateData);
      return await Reminder.findByPk(reminder.id, {
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name'] }]
      });
    } catch (error) {
      throw error;
    }
  }

  static async deleteReminder(reminderId, userId) {
    try {
      const reminder = await Reminder.findOne({
        where: { id: reminderId, user_id: userId }
      });

      if (!reminder) {
        throw new Error('Reminder not found or you do not have permission to delete it');
      }

      await reminder.destroy();
      return { message: 'Reminder deleted successfully' };
    } catch (error) {
      throw error;
    }
  }

  static async getReminderById(reminderId, userId) {
    try {
      const reminder = await Reminder.findOne({
        where: { id: reminderId, user_id: userId },
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name'] }]
      });

      if (!reminder) {
        throw new Error('Reminder not found');
      }

      return reminder;
    } catch (error) {
      throw error;
    }
  }

  static async checkAndSendReminders() {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const dueReminders = await Reminder.findAll({
        where: {
          due_date: {
            [Op.lte]: today
          },
          is_sent: false
        },
        include: [{ model: User, as: 'user', attributes: ['id', 'email', 'business_name'] }]
      });

      const results = [];

      for (const reminder of dueReminders) {
        try {
          await this.sendReminderEmail(reminder);
          reminder.is_sent = true;
          await reminder.save();
          
          results.push({
            reminderId: reminder.id,
            status: 'sent',
            userEmail: reminder.user.email
          });
        } catch (error) {
          results.push({
            reminderId: reminder.id,
            status: 'failed',
            error: error.message
          });
        }
      }

      return results;
    } catch (error) {
      throw error;
    }
  }

  static async sendReminderEmail(reminder) {
    try {
      const mailOptions = {
        from: emailConfig.from,
        to: reminder.user.email,
        subject: `Reminder: ${reminder.title} - BizGrow`,
        html: `
          <h2>Reminder: ${reminder.title}</h2>
          <p>Hello ${reminder.user.business_name || 'there'},</p>
          <p>This is a reminder for: <strong>${reminder.title}</strong></p>
          ${reminder.message ? `<p>${reminder.message}</p>` : ''}
          <p>Due Date: ${new Date(reminder.due_date).toLocaleDateString()}</p>
          <p>Reminder Type: ${reminder.reminder_type}</p>
          <hr>
          <p>Best regards,<br>BizGrow Team</p>
        `
      };

      await emailConfig.transporter.sendMail(mailOptions);
    } catch (error) {
      throw error;
    }
  }

  static async createTaxDeadlineReminders(userId) {
    try {
      const currentYear = new Date().getFullYear();
      const taxDeadlines = [
        {
          title: 'Q1 Tax Filing Deadline',
          due_date: `${currentYear}-04-15`,
          reminder_type: 'tax_deadline',
          message: 'Quarter 1 tax filing deadline is approaching. Make sure to file your taxes on time.'
        },
        {
          title: 'Q2 Tax Filing Deadline',
          due_date: `${currentYear}-07-15`,
          reminder_type: 'tax_deadline',
          message: 'Quarter 2 tax filing deadline is approaching. Make sure to file your taxes on time.'
        },
        {
          title: 'Q3 Tax Filing Deadline',
          due_date: `${currentYear}-10-15`,
          reminder_type: 'tax_deadline',
          message: 'Quarter 3 tax filing deadline is approaching. Make sure to file your taxes on time.'
        },
        {
          title: 'Annual Tax Filing Deadline',
          due_date: `${currentYear + 1}-01-31`,
          reminder_type: 'tax_deadline',
          message: 'Annual tax filing deadline is approaching. Make sure to file your taxes on time.'
        }
      ];

      const createdReminders = [];
      for (const deadline of taxDeadlines) {
        const reminder = await Reminder.create({
          ...deadline,
          user_id: userId
        });
        createdReminders.push(reminder);
      }

      return createdReminders;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = ReminderService;
