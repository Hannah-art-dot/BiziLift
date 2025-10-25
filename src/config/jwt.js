module.exports = {
  secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-here',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key-here',
  expiresIn: process.env.JWT_EXPIRE || '15m',
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRE || '7d'
};
