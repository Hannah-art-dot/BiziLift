const express = require('express');
const router = express.Router();
const GuidanceController = require('../controllers/guidanceController');
const { authenticateToken } = require('../middlewares/auth');

// All routes require authentication
router.use(authenticateToken);

/**
 * @swagger
 * /api/v1/guidance/steps:
 *   get:
 *     summary: Get legalization steps based on business status
 *     tags: [Guidance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Legalization steps retrieved successfully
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
 *                     properties:
 *                       id:
 *                         type: string
 *                       title:
 *                         type: string
 *                       description:
 *                         type: string
 *                       priority:
 *                         type: string
 *                         enum: [high, medium, low]
 *                       estimated_time:
 *                         type: string
 *                       requirements:
 *                         type: array
 *                         items:
 *                           type: string
 *                       steps:
 *                         type: array
 *                         items:
 *                           type: string
 *       401:
 *         description: Unauthorized
 */
router.get('/steps', GuidanceController.getLegalizationSteps);

/**
 * @swagger
 * /api/v1/guidance/templates:
 *   get:
 *     summary: Get document templates
 *     tags: [Guidance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Document templates retrieved successfully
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
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       description:
 *                         type: string
 *                       category:
 *                         type: string
 *                       download_url:
 *                         type: string
 *       401:
 *         description: Unauthorized
 */
router.get('/templates', GuidanceController.getDocumentTemplates);

/**
 * @swagger
 * /api/v1/guidance/progress:
 *   post:
 *     summary: Save user's progress through guidance steps
 *     tags: [Guidance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - step_id
 *               - completed
 *             properties:
 *               step_id:
 *                 type: string
 *                 example: business_registration
 *               completed:
 *                 type: boolean
 *                 example: true
 *               notes:
 *                 type: string
 *                 example: Completed business registration successfully
 *     responses:
 *       200:
 *         description: Progress saved successfully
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
 *                     step_id:
 *                       type: string
 *                     completed:
 *                       type: boolean
 *                     notes:
 *                       type: string
 *                     saved_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/progress', GuidanceController.saveProgress);

module.exports = router;
