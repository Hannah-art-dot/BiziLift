const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const { authenticateToken, requireAdmin } = require('../middlewares/auth');
const { validateUUID, validatePagination } = require('../middlewares/validation');

// All routes require admin authentication
router.use(authenticateToken, requireAdmin);

/**
 * @swagger
 * /api/v1/admin/users:
 *   get:
 *     summary: Get all users (admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [business_owner, consumer, admin]
 *         description: Filter by user role
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in email and business name
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [created_at, email, business_name]
 *           default: created_at
 *         description: Sort by field
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: DESC
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                 pagination:
 *                   type: object
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin role required
 */
router.get('/users', validatePagination, AdminController.getAllUsers);

/**
 * @swagger
 * /api/v1/admin/statistics:
 *   get:
 *     summary: Get platform statistics
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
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
 *                     overview:
 *                       type: object
 *                       properties:
 *                         totalUsers:
 *                           type: integer
 *                         totalBusinessOwners:
 *                           type: integer
 *                         totalProducts:
 *                           type: integer
 *                         totalTransactions:
 *                           type: integer
 *                         totalReminders:
 *                           type: integer
 *                         totalRevenue:
 *                           type: number
 *                     growth:
 *                       type: object
 *                       properties:
 *                         newUsersLast30Days:
 *                           type: integer
 *                         newProductsLast30Days:
 *                           type: integer
 *                     userGrowth:
 *                       type: array
 *                       items:
 *                         type: object
 *                     platformHealth:
 *                       type: object
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin role required
 */
router.get('/statistics', AdminController.getStatistics);

/**
 * @swagger
 * /api/v1/admin/products/{id}/flag:
 *   put:
 *     summary: Flag inappropriate products
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Product ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 example: Inappropriate content
 *     responses:
 *       200:
 *         description: Product flagged successfully
 *       404:
 *         description: Product not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin role required
 */
router.put('/products/:id/flag', validateUUID, AdminController.flagProduct);

/**
 * @swagger
 * /api/v1/admin/products/flagged:
 *   get:
 *     summary: Get flagged products
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [created_at, updated_at, title]
 *           default: updated_at
 *         description: Sort by field
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: DESC
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Flagged products retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin role required
 */
router.get('/products/flagged', validatePagination, AdminController.getFlaggedProducts);

/**
 * @swagger
 * /api/v1/admin/products/{id}/unflag:
 *   put:
 *     summary: Unflag a product
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Product ID
 *     responses:
 *       200:
 *         description: Product unflagged successfully
 *       404:
 *         description: Product not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin role required
 */
router.put('/products/:id/unflag', validateUUID, AdminController.unflagProduct);

/**
 * @swagger
 * /api/v1/admin/users/{id}:
 *   delete:
 *     summary: Delete a user (admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       404:
 *         description: User not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin role required
 */
router.delete('/users/:id', validateUUID, AdminController.deleteUser);

module.exports = router;
