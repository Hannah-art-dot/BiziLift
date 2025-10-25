# BizGrow Backend API

A comprehensive RESTful API for micro and small business management, featuring financial tracking, marketplace functionality, and business legalization guidance.

## 🚀 Features

- **User Authentication**: JWT-based authentication with refresh tokens
- **Financial Management**: Transaction tracking, analytics, and reporting
- **Marketplace**: Product listing and management for business owners
- **Reminder System**: Automated business reminders with email notifications
- **Guidance Hub**: Business legalization steps and document templates
- **Admin Panel**: Platform management and user oversight
- **File Upload**: Secure image upload with compression
- **API Documentation**: Complete Swagger/OpenAPI documentation

## 🛠 Tech Stack

- **Backend**: Node.js with Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT with refresh token mechanism
- **File Upload**: Multer with Sharp for image processing
- **Email**: Nodemailer for notifications
- **Documentation**: Swagger/OpenAPI 3.0
- **Security**: Helmet, CORS, rate limiting
- **Logging**: Winston with Morgan
- **Scheduling**: Node-cron for automated tasks

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL
- npm or yarn

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd bizgrow-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   # Server Configuration
   PORT=3000
   NODE_ENV=development

   # Database Configuration
   DATABASE_URL=postgres://username:password@localhost:5432/bizgrow_db
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=bizgrow_db
   DB_USER=username
   DB_PASSWORD=password

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_REFRESH_SECRET=your-super-secret-refresh-key-here
   JWT_EXPIRE=15m
   JWT_REFRESH_EXPIRE=7d

   # Email Configuration
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   EMAIL_FROM=noreply@bizgrow.com

   # CORS Configuration
   CORS_ORIGIN=http://localhost:3000,http://localhost:3001
   ```

4. **Set up PostgreSQL database**
   ```bash
   # Create database
   createdb bizgrow_db
   
   # Or using psql
   psql -U postgres
   CREATE DATABASE bizgrow_db;
   ```

5. **Run database migrations**
   ```bash
   npm run migrate
   ```

6. **Seed the database (optional)**
   ```bash
   npm run seed
   ```

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3000` (or your configured PORT).

## 📚 API Documentation

Once the server is running, access the interactive API documentation at:
- **Swagger UI**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/health

## 🗄 Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `email` (Unique, Not Null)
- `password` (Hashed with bcrypt)
- `role` (Enum: business_owner, consumer, admin)
- `business_name` (Nullable)
- `business_logo_url` (Nullable)
- `phone_number`
- `location`
- `is_registered_business` (Boolean)
- `created_at`, `updated_at`, `deleted_at`

### Transactions Table
- `id` (UUID, Primary Key)
- `user_id` (Foreign Key to Users)
- `type` (Enum: income, expense)
- `category` (String)
- `amount` (Decimal)
- `description` (Text)
- `transaction_date` (Date)
- `created_at`, `updated_at`

### Products Table
- `id` (UUID, Primary Key)
- `user_id` (Foreign Key to Users)
- `title` (String, Not Null)
- `description` (Text)
- `price` (Decimal)
- `category` (String)
- `images` (Array of URLs)
- `status` (Enum: active, inactive, flagged)
- `views_count` (Integer)
- `created_at`, `updated_at`, `deleted_at`

### Reminders Table
- `id` (UUID, Primary Key)
- `user_id` (Foreign Key to Users)
- `title` (String, Not Null)
- `message` (Text)
- `reminder_type` (Enum: tax_deadline, report_submission, custom)
- `due_date` (Date, Not Null)
- `is_sent` (Boolean)
- `created_at`, `updated_at`

## 🔐 Authentication Flow

1. **Register**: `POST /api/v1/auth/register`
2. **Login**: `POST /api/v1/auth/login` (returns access + refresh tokens)
3. **Use Access Token**: Include `Authorization: Bearer <token>` in requests
4. **Refresh Token**: `POST /api/v1/auth/refresh` when access token expires
5. **Logout**: `POST /api/v1/auth/logout`

## 📊 API Endpoints Overview

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - User logout
- `POST /api/v1/auth/forgot-password` - Password recovery
- `POST /api/v1/auth/reset-password` - Reset password

### User Profile
- `GET /api/v1/users/profile` - Get user profile
- `PUT /api/v1/users/profile` - Update profile
- `POST /api/v1/users/profile/avatar` - Upload business logo
- `DELETE /api/v1/users/profile` - Delete account

### Financial Management
- `GET /api/v1/transactions` - Get transactions (with pagination/filters)
- `POST /api/v1/transactions` - Create transaction
- `GET /api/v1/transactions/:id` - Get single transaction
- `PUT /api/v1/transactions/:id` - Update transaction
- `DELETE /api/v1/transactions/:id` - Delete transaction
- `GET /api/v1/transactions/summary` - Financial summary
- `GET /api/v1/transactions/analytics` - Analytics data
- `GET /api/v1/transactions/export` - Export transactions

### Marketplace
- `GET /api/v1/products` - Get all products (public)
- `POST /api/v1/products` - Create product (business owners)
- `GET /api/v1/products/:id` - Get product details
- `PUT /api/v1/products/:id` - Update product (owner only)
- `DELETE /api/v1/products/:id` - Delete product (owner only)
- `GET /api/v1/products/my-products` - Get user's products
- `POST /api/v1/products/:id/view` - Increment view count

### Reminders
- `GET /api/v1/reminders` - Get user's reminders
- `POST /api/v1/reminders` - Create reminder
- `PUT /api/v1/reminders/:id` - Update reminder
- `DELETE /api/v1/reminders/:id` - Delete reminder
- `GET /api/v1/reminders/upcoming` - Get upcoming reminders

### Guidance Hub
- `GET /api/v1/guidance/steps` - Get legalization steps
- `GET /api/v1/guidance/templates` - Get document templates
- `POST /api/v1/guidance/progress` - Save progress

### Admin (Admin Role Required)
- `GET /api/v1/admin/users` - Get all users
- `GET /api/v1/admin/statistics` - Platform statistics
- `PUT /api/v1/admin/products/:id/flag` - Flag product
- `GET /api/v1/admin/products/flagged` - Get flagged products

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with cost factor 12
- **Rate Limiting**: 15 requests per minute per IP
- **CORS Protection**: Configurable origin restrictions
- **Helmet Security**: Security headers
- **Input Validation**: Request validation with express-validator
- **File Upload Security**: Type and size validation
- **SQL Injection Protection**: Sequelize ORM with parameterized queries

## 📁 Project Structure

```
src/
├── config/           # Database and app configuration
├── controllers/      # Request handlers
├── middlewares/      # Authentication, validation, security
├── models/          # Database models
├── routes/          # API route definitions
├── services/        # Business logic layer
├── seeders/         # Database seed data
├── utils/           # Helper functions
├── app.js           # Express app setup
└── server.js        # Server entry point
```

## 🧪 Testing

### Manual Testing with Swagger UI
1. Start the server: `npm run dev`
2. Open http://localhost:3000/api-docs
3. Use the interactive interface to test endpoints

### Example API Requests

**Register a new user:**
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "role": "business_owner",
    "business_name": "Test Business"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## 🔄 Automated Features

- **Reminder Notifications**: Daily cron job at 9:00 AM UTC
- **Image Processing**: Automatic image compression and resizing
- **Database Sync**: Automatic table creation and updates
- **Logging**: Comprehensive request and error logging

## 🚀 Deployment

### Environment Variables for Production
```env
NODE_ENV=production
DATABASE_URL=postgres://user:pass@host:port/db
JWT_SECRET=your-production-secret
JWT_REFRESH_SECRET=your-production-refresh-secret
EMAIL_HOST=your-smtp-host
EMAIL_USER=your-email
EMAIL_PASS=your-password
CORS_ORIGIN=https://yourdomain.com
```

### Database Setup
```bash
# Run migrations
npm run migrate

# Seed with initial data (optional)
npm run seed
```

## 📝 Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run migrate` - Run database migrations
- `npm run seed` - Seed database with sample data
- `npm run migrate:undo` - Undo last migration
- `npm run seed:undo` - Undo all seeds

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Email: support@bizgrow.com
- Documentation: http://localhost:3000/api-docs
- Health Check: http://localhost:3000/health

---

**Happy coding! 🚀**
