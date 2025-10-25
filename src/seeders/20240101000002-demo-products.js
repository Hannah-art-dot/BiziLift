'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const products = [
      {
        id: '770e8400-e29b-41d4-a716-446655440001',
        user_id: '550e8400-e29b-41d4-a716-446655440002',
        title: 'Professional Web Development Service',
        description: 'Full-stack web development services for small businesses. Includes responsive design, database integration, and deployment.',
        price: 2500.00,
        category: 'services',
        images: ['/uploads/products/web-dev-1.jpg'],
        status: 'active',
        views_count: 25,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: '770e8400-e29b-41d4-a716-446655440002',
        user_id: '550e8400-e29b-41d4-a716-446655440002',
        title: 'Business Consulting Package',
        description: 'Comprehensive business consulting including strategy development, market analysis, and growth planning.',
        price: 500.00,
        category: 'consulting',
        images: ['/uploads/products/consulting-1.jpg'],
        status: 'active',
        views_count: 18,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: '770e8400-e29b-41d4-a716-446655440003',
        user_id: '550e8400-e29b-41d4-a716-446655440002',
        title: 'Digital Marketing Strategy',
        description: 'Complete digital marketing strategy development including SEO, social media, and content marketing.',
        price: 1200.00,
        category: 'marketing',
        images: ['/uploads/products/marketing-1.jpg'],
        status: 'active',
        views_count: 32,
        created_at: new Date(),
        updated_at: new Date()
      }
    ];

    await queryInterface.bulkInsert('products', products, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('products', null, {});
  }
};
