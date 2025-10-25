require('dotenv').config();
const app = require('./app');
const { sequelize, syncDatabase } = require('./models');
const cron = require('node-cron');
const ReminderService = require('./services/reminderService');

const PORT = process.env.PORT || 3000;

// Start server
const startServer = async () => {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully');

    // Sync database
    await syncDatabase();

    // Start server
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
      console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    });

    // Set up cron job for reminder notifications
    // Run every day at 9:00 AM
    cron.schedule('0 9 * * *', async () => {
      try {
        console.log('🔄 Running daily reminder check...');
        const results = await ReminderService.checkAndSendReminders();
        console.log(`📧 Reminder check completed. Results:`, results);
      } catch (error) {
        console.error('❌ Error in reminder cron job:', error);
      }
    }, {
      timezone: 'UTC'
    });

    console.log('⏰ Reminder cron job scheduled for 9:00 AM UTC daily');

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('🛑 SIGTERM received, shutting down gracefully');
      server.close(() => {
        console.log('✅ Process terminated');
        sequelize.close();
      });
    });

    process.on('SIGINT', () => {
      console.log('🛑 SIGINT received, shutting down gracefully');
      server.close(() => {
        console.log('✅ Process terminated');
        sequelize.close();
      });
    });

  } catch (error) {
    console.error('❌ Unable to start server:', error);
    process.exit(1);
  }
};

startServer();
