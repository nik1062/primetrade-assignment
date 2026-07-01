const express = require('express');
const { body, param, query } = require('express-validator');
const validate = require('../../middleware/validate');
const { protect } = require('../../middleware/auth');
const {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
} = require('../../controllers/taskController');

const router = express.Router();

router.use(protect); // every task route requires authentication

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: CRUD operations on tasks. Regular users only see/manage their own tasks; admins see and manage all.
 */

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Create a task
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               status: { type: string, enum: [pending, in-progress, completed] }
 *               priority: { type: string, enum: [low, medium, high] }
 *               dueDate: { type: string, format: date }
 *     responses:
 *       201: { description: Task created }
 *   get:
 *     summary: List tasks (own tasks for users, all tasks for admins)
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [pending, in-progress, completed] }
 *       - in: query
 *         name: priority
 *         schema: { type: string, enum: [low, medium, high] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200: { description: List of tasks }
 */
router
  .route('/')
  .post(
    [
      body('title').trim().notEmpty().withMessage('Title is required'),
      body('status').optional().isIn(['pending', 'in-progress', 'completed']),
      body('priority').optional().isIn(['low', 'medium', 'high']),
      body('dueDate').optional().isISO8601().toDate(),
    ],
    validate,
    createTask
  )
  .get(
    [
      query('status').optional().isIn(['pending', 'in-progress', 'completed']),
      query('priority').optional().isIn(['low', 'medium', 'high']),
      query('page').optional().isInt({ min: 1 }),
      query('limit').optional().isInt({ min: 1, max: 100 }),
    ],
    validate,
    getTasks
  );

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     summary: Get a task by id
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Task found }
 *       404: { description: Task not found }
 *   put:
 *     summary: Update a task
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               status: { type: string, enum: [pending, in-progress, completed] }
 *               priority: { type: string, enum: [low, medium, high] }
 *               dueDate: { type: string, format: date }
 *     responses:
 *       200: { description: Task updated }
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Task deleted }
 */
router
  .route('/:id')
  .get([param('id').isMongoId().withMessage('Invalid task id')], validate, getTask)
  .put(
    [
      param('id').isMongoId().withMessage('Invalid task id'),
      body('title').optional().trim().notEmpty(),
      body('status').optional().isIn(['pending', 'in-progress', 'completed']),
      body('priority').optional().isIn(['low', 'medium', 'high']),
      body('dueDate').optional().isISO8601().toDate(),
    ],
    validate,
    updateTask
  )
  .delete([param('id').isMongoId().withMessage('Invalid task id')], validate, deleteTask);

module.exports = router;
