'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const transactions = [
      {
        id: '660e8400-e29b-41d4-a716-446655440001',
        user_id: '550e8400-e29b-41d4-a716-446655440002',
        type: 'income',
        category: 'sales',
        amount: 1500.00,
        description: 'Product sales for Q1',
        transaction_date: '2024-01-15',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: '660e8400-e29b-41d4-a716-446655440002',
        user_id: '550e8400-e29b-41d4-a716-446655440002',
        type: 'expense',
        category: 'supplies',
        amount: 300.00,
        description: 'Office supplies purchase',
        transaction_date: '2024-01-16',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: '660e8400-e29b-41d4-a716-446655440003',
        user_id: '550e8400-e29b-41d4-a716-446655440002',
        type: 'income',
        category: 'consulting',
        amount: 800.00,
        description: 'Consulting services',
        transaction_date: '2024-01-20',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: '660e8400-e29b-41d4-a716-446655440004',
        user_id: '550e8400-e29b-41d4-a716-446655440002',
        type: 'expense',
        category: 'utilities',
        amount: 150.00,
        description: 'Monthly utilities',
        transaction_date: '2024-01-25',
        created_at: new Date(),
        updated_at: new Date()
      }
    ];

    await queryInterface.bulkInsert('transactions', transactions, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('transactions', null, {});
  }
};
