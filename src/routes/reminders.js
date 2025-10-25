const express = require('express');
const router = express.Router();
const ReminderController = require('../controllers/reminderController');
const { authenticateToken } = require('../middlewares/auth');
const { validateReminder, validateUUID, validatePagination } = require('../middlewares/validation');

// All routes require authentication
router.use(authenticateToken);

/**
 * @swagger
 * /api/v1/reminders:
 *   get:
 *     summary: Get user's reminders
 *     tags: [Reminders]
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
 *         name: reminder_type
 *         schema:
 *           type: string
 *           enum: [tax_deadline, report_submission, custom]
 *         description: Filter by reminder type
 *       - in: query
 *         name: is_sent
 *         schema:
 *           type: boolean
 *         description: Filter by sent status
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [due_date, created_at, title]
 *           default: due_date
 *         description: Sort by field
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: ASC
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Reminders retrieved successfully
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
 */
router.get('/', validatePagination, ReminderController.getReminders);

/**
 * @swagger
 * /api/v1/reminders:
 *   post:
 *     summary: Create a custom reminder
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - due_date
 *             properties:
 *               title:
 *                 type: string
 *                 example: Pay quarterly taxes
 *               message:
 *                 type: string
 *                 example: Don't forget to pay your quarterly taxes
 *               reminder_type:
 *                 type: string
 *                 enum: [tax_deadline, report_submission, custom]
 *                 default: custom
 *               due_date:
 *                 type: string
 *                 format: date
 *                 example: 2024-04-15
 *     responses:
 *       201:
 *         description: Reminder created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/', validateReminder, ReminderController.createReminder);

/**
 * @swagger
 * /api/v1/reminders/{id}:
 *   get:
 *     summary: Get a single reminder
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Reminder ID
 *     responses:
 *       200:
 *         description: Reminder retrieved successfully
 *       404:
 *         description: Reminder not found
 *       401:
 *         description: Unauthorized
 */
router.get('/:id', validateUUID, ReminderController.getReminder);

/**
 * @swagger
 * /api/v1/reminders/{id}:
 *   put:
 *     summary: Update a reminder
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Reminder ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               message:
 *                 type: string
 *               reminder_type:
 *                 type: string
 *                 enum: [tax_deadline, report_submission, custom]
 *               due_date:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Reminder updated successfully
 *       404:
 *         description: Reminder not found
 *       401:
 *         description: Unauthorized
 */
router.put('/:id', validateUUID, validateReminder, ReminderController.updateReminder);

/**
 * @swagger
 * /api/v1/reminders/{id}:
 *   delete:
 *     summary: Delete a reminder
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Reminder ID
 *     responses:
 *       200:
 *         description: Reminder deleted successfully
 *       404:
 *         description: Reminder not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/:id', validateUUID, ReminderController.deleteReminder);

/**
 * @swagger
 * /api/v1/reminders/upcoming:
 *   get:
 *     summary: Get upcoming reminders (next 7 days)
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 30
 *           default: 7
 *         description: Number of days to look ahead
 *     responses:
 *       200:
 *         description: Upcoming reminders retrieved successfully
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
 *       401:
 *         description: Unauthorized
 */
router.get('/upcoming', ReminderController.getUpcomingReminders);

/**
 * @swagger
 * /api/v1/reminders/tax-deadlines:
 *   post:
 *     summary: Create tax deadline reminders
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Tax deadline reminders created successfully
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
 *                   type: array
 *                   items:
 *                     type: object
 *       401:
 *         description: Unauthorized
 */
router.post('/tax-deadlines', ReminderController.createTaxDeadlineReminders);

module.exports = router;
