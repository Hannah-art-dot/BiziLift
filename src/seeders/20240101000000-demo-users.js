'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface, Sequelize) {
    const hashedPassword = await bcrypt.hash('password123', 12);
    
    const users = [
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        email: 'admin@bizgrow.com',
        password: hashedPassword,
        role: 'admin',
        business_name: 'BizGrow Admin',
        phone_number: '+1234567890',
        location: 'New York, NY',
        is_registered_business: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440002',
        email: 'business@example.com',
        password: hashedPassword,
        role: 'business_owner',
        business_name: 'Tech Solutions Inc',
        phone_number: '+1234567891',
        location: 'San Francisco, CA',
        is_registered_business: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440003',
        email: 'consumer@example.com',
        password: hashedPassword,
        role: 'consumer',
        business_name: null,
        phone_number: '+1234567892',
        location: 'Chicago, IL',
        is_registered_business: false,
        created_at: new Date(),
        updated_at: new Date()
      }
    ];

    await queryInterface.bulkInsert('users', users, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', null, {});
  }
};
