const winston = require('winston');

// Configure logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  logger.error({
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    const message = err.errors.map(error => error.message).join(', ');
    error = {
      message: 'Validation Error',
      details: message
    };
    return res.status(400).json({
      success: false,
      message: error.message,
      details: error.details
    });
  }

  // Sequelize unique constraint error
  if (err.name === 'SequelizeUniqueConstraintError') {
    const message = 'Duplicate field value';
    error = {
      message: 'Duplicate Error',
      details: message
    };
    return res.status(400).json({
      success: false,
      message: error.message,
      details: error.details
    });
  }

  // Sequelize foreign key constraint error
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    const message = 'Referenced record not found';
    error = {
      message: 'Reference Error',
      details: message
    };
    return res.status(400).json({
      success: false,
      message: error.message,
      details: error.details
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = {
      message: 'Authentication Error',
      details: message
    };
    return res.status(401).json({
      success: false,
      message: error.message,
      details: error.details
    });
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = {
      message: 'Authentication Error',
      details: message
    };
    return res.status(401).json({
      success: false,
      message: error.message,
      details: message
    });
  }

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    const message = 'File too large';
    error = {
      message: 'Upload Error',
      details: message
    };
    return res.status(400).json({
      success: false,
      message: error.message,
      details: message
    });
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    const message = 'Too many files';
    error = {
      message: 'Upload Error',
      details: message
    };
    return res.status(400).json({
      success: false,
      message: error.message,
      details: message
    });
  }

  // Default error
  res.status(err.statusCode || 500).json({
    success: false,
    message: error.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

module.exports = {
  errorHandler,
  notFound,
  logger
};
