const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Create a task (owned by the requesting user)
// @route   POST /api/v1/tasks
// @access  Private
const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate } = req.body;

  const task = await Task.create({
    title,
    description,
    status,
    priority,
    dueDate,
    owner: req.user._id,
  });

  res.status(201).json({ success: true, data: { task } });
});

// @desc    List tasks - users see only their own, admins see all (with filters + pagination)
// @route   GET /api/v1/tasks
// @access  Private
const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, page = 1, limit = 10 } = req.query;

  const filter = req.user.role === 'admin' ? {} : { owner: req.user._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('owner', 'name email'),
    Task.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      tasks,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    },
  });
});

// @desc    Get a single task by id
// @route   GET /api/v1/tasks/:id
// @access  Private (owner or admin)
const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate('owner', 'name email');
  if (!task) throw new ApiError(404, 'Task not found.');

  if (req.user.role !== 'admin' && task.owner._id.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You do not have access to this task.');
  }

  res.status(200).json({ success: true, data: { task } });
});

// @desc    Update a task
// @route   PUT /api/v1/tasks/:id
// @access  Private (owner or admin)
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found.');

  if (req.user.role !== 'admin' && task.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You do not have access to this task.');
  }

  const { title, description, status, priority, dueDate } = req.body;
  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate;

  await task.save();
  res.status(200).json({ success: true, data: { task } });
});

// @desc    Delete a task
// @route   DELETE /api/v1/tasks/:id
// @access  Private (owner or admin)
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found.');

  if (req.user.role !== 'admin' && task.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You do not have access to this task.');
  }

  await task.deleteOne();
  res.status(200).json({ success: true, message: 'Task deleted successfully' });
});

module.exports = { createTask, getTasks, getTask, updateTask, deleteTask };
