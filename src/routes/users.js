const express = require('express');
const router = express.Router();
const { UserController, upload } = require('../controllers/userController');
const { authenticateToken } = require('../middlewares/auth');
const { validateUserUpdate, validateUUID } = require('../middlewares/validation');

// All routes require authentication
router.use(authenticateToken);

/**
 * @swagger
 * /api/v1/users/profile:
 *   get:
 *     summary: Get current user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *                     business_name:
 *                       type: string
 *                     business_logo_url:
 *                       type: string
 *                     phone_number:
 *                       type: string
 *                     location:
 *                       type: string
 *                     is_registered_business:
 *                       type: boolean
 *       401:
 *         description: Unauthorized
 */
router.get('/profile', UserController.getProfile);

/**
 * @swagger
 * /api/v1/users/profile:
 *   put:
 *     summary: Update user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               business_name:
 *                 type: string
 *                 example: My Business
 *               phone_number:
 *                 type: string
 *                 example: +1234567890
 *               location:
 *                 type: string
 *                 example: New York, NY
 *               is_registered_business:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.put('/profile', validateUserUpdate, UserController.updateProfile);

/**
 * @swagger
 * /api/v1/users/profile/avatar:
 *   post:
 *     summary: Upload business logo/avatar
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Avatar uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     business_logo_url:
 *                       type: string
 *       400:
 *         description: No file uploaded
 *       401:
 *         description: Unauthorized
 */
router.post('/profile/avatar', upload.single('avatar'), UserController.uploadAvatar);

/**
 * @swagger
 * /api/v1/users/profile:
 *   delete:
 *     summary: Delete user account (soft delete)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Account deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
router.delete('/profile', UserController.deleteAccount);

module.exports = router;
