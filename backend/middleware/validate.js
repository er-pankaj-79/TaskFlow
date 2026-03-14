const { body, query, param, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }
  next();
};

// Auth validators
const registerValidator = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  handleValidationErrors
];

const loginValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

// Task validators
const createTaskValidator = [
  body('title').trim().isLength({ min: 2, max: 100 }).withMessage('Title must be 2–100 characters')
    .escape(),
  body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description max 1000 chars')
    .escape(),
  body('status').optional().isIn(['todo', 'in-progress', 'done']).withMessage('Invalid status'),
  handleValidationErrors
];

const updateTaskValidator = [
  param('id').isMongoId().withMessage('Invalid task ID'),
  body('title').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Title must be 2–100 chars')
    .escape(),
  body('description').optional().trim().isLength({ max: 1000 }).escape(),
  body('status').optional().isIn(['todo', 'in-progress', 'done']).withMessage('Invalid status'),
  handleValidationErrors
];

const taskQueryValidator = [
  query('page').optional().isInt({ min: 1 }).toInt().withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt().withMessage('Limit must be 1–50'),
  query('status').optional().isIn(['todo', 'in-progress', 'done', '']).withMessage('Invalid status filter'),
  query('search').optional().trim().isLength({ max: 100 }).escape(),
  handleValidationErrors
];

module.exports = {
  registerValidator,
  loginValidator,
  createTaskValidator,
  updateTaskValidator,
  taskQueryValidator
};
