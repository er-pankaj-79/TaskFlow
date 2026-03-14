const express = require('express');
const router = express.Router();
const { getTasks, getTask, createTask, updateTask, deleteTask } = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const { createTaskValidator, updateTaskValidator, taskQueryValidator } = require('../middleware/validate');

// All task routes are protected
router.use(protect);

router.route('/')
  .get(taskQueryValidator, getTasks)
  .post(createTaskValidator, createTask);

router.route('/:id')
  .get(getTask)
  .put(updateTaskValidator, updateTask)
  .delete(deleteTask);

module.exports = router;
