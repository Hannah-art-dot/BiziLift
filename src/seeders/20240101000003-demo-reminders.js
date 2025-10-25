'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const reminders = [
      {
        id: '880e8400-e29b-41d4-a716-446655440001',
        user_id: '550e8400-e29b-41d4-a716-446655440002',
        title: 'Q1 Tax Filing Deadline',
        message: 'Don\'t forget to file your quarterly taxes. Deadline is April 15th.',
        reminder_type: 'tax_deadline',
        due_date: '2024-04-15',
        is_sent: false,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: '880e8400-e29b-41d4-a716-446655440002',
        user_id: '550e8400-e29b-41d4-a716-446655440002',
        title: 'Business License Renewal',
        message: 'Your business license expires soon. Make sure to renew it on time.',
        reminder_type: 'custom',
        due_date: '2024-03-01',
        is_sent: false,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: '880e8400-e29b-41d4-a716-446655440003',
        user_id: '550e8400-e29b-41d4-a716-446655440002',
        title: 'Monthly Financial Review',
        message: 'Time to review your monthly financial statements and update your records.',
        reminder_type: 'custom',
        due_date: '2024-02-01',
        is_sent: false,
        created_at: new Date(),
        updated_at: new Date()
      }
    ];

    await queryInterface.bulkInsert('reminders', reminders, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('reminders', null, {});
  }
};
