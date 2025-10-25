const jwt = require('jsonwebtoken');
const { User } = require('../models');
const jwtConfig = require('../config/jwt');
const emailConfig = require('../config/email');

class AuthService {
  static async register(userData) {
    try {
      // Check if user already exists
      const existingUser = await User.findOne({ where: { email: userData.email } });
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Create new user
      const user = await User.create(userData);
      
      // Generate tokens
      const tokens = this.generateTokens(user.id);
      
      return {
        user: user.toJSON(),
        ...tokens
      };
    } catch (error) {
      throw error;
    }
  }

  static async login(email, password) {
    try {
      // Find user by email
      const user = await User.findOne({ where: { email } });
      if (!user) {
        throw new Error('Invalid credentials');
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        throw new Error('Invalid credentials');
      }

      // Generate tokens
      const tokens = this.generateTokens(user.id);
      
      return {
        user: user.toJSON(),
        ...tokens
      };
    } catch (error) {
      throw error;
    }
  }

  static async refreshToken(refreshToken) {
    try {
      const decoded = jwt.verify(refreshToken, jwtConfig.refreshSecret);
      const user = await User.findByPk(decoded.userId);
      
      if (!user) {
        throw new Error('Invalid refresh token');
      }

      const tokens = this.generateTokens(user.id);
      return tokens;
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  static generateTokens(userId) {
    const accessToken = jwt.sign(
      { userId },
      jwtConfig.secret,
      { expiresIn: jwtConfig.expiresIn }
    );

    const refreshToken = jwt.sign(
      { userId },
      jwtConfig.refreshSecret,
      { expiresIn: jwtConfig.refreshExpiresIn }
    );

    return { accessToken, refreshToken };
  }

  static async forgotPassword(email) {
    try {
      const user = await User.findOne({ where: { email } });
      if (!user) {
        throw new Error('User not found');
      }

      // Generate reset token
      const resetToken = jwt.sign(
        { userId: user.id, type: 'password_reset' },
        jwtConfig.secret,
        { expiresIn: '1h' }
      );

      // Send email (implement email service)
      await this.sendPasswordResetEmail(user.email, resetToken);

      return { message: 'Password reset email sent' };
    } catch (error) {
      throw error;
    }
  }

  static async resetPassword(token, newPassword) {
    try {
      const decoded = jwt.verify(token, jwtConfig.secret);
      
      if (decoded.type !== 'password_reset') {
        throw new Error('Invalid token type');
      }

      const user = await User.findByPk(decoded.userId);
      if (!user) {
        throw new Error('User not found');
      }

      user.password = newPassword;
      await user.save();

      return { message: 'Password reset successfully' };
    } catch (error) {
      throw error;
    }
  }

  static async sendPasswordResetEmail(email, token) {
    try {
      const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}`;
      
      const mailOptions = {
        from: emailConfig.from,
        to: email,
        subject: 'Password Reset Request - BizGrow',
        html: `
          <h2>Password Reset Request</h2>
          <p>You requested a password reset for your BizGrow account.</p>
          <p>Click the link below to reset your password:</p>
          <a href="${resetUrl}">Reset Password</a>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
        `
      };

      await emailConfig.transporter.sendMail(mailOptions);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = AuthService;
