const Task = require('../models/Task');
const { encrypt, decrypt } = require('../utils/encryption');

// @GET /api/tasks — with pagination, filter, search
const getTasks = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = { user: userId };

    if (req.query.status && req.query.status !== '') {
      filter.status = req.query.status;
    }

    if (req.query.search && req.query.search.trim() !== '') {
      const searchRegex = new RegExp(req.query.search.trim(), 'i');
      filter.title = searchRegex;
    }

    const [tasks, total] = await Promise.all([
      Task.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Task.countDocuments(filter)
    ]);

    // Decrypt descriptions before sending
    const decryptedTasks = tasks.map(task => ({
      ...task,
      description: task.description ? decrypt(task.description) : ''
    }));

    res.json({
      success: true,
      data: {
        tasks: decryptedTasks,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
          hasNextPage: page < Math.ceil(total / limit),
          hasPrevPage: page > 1
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

// @GET /api/tasks/:id
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id }).lean();
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    task.description = task.description ? decrypt(task.description) : '';
    res.json({ success: true, data: { task } });
  } catch (err) {
    next(err);
  }
};

// @POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const { title, description, status } = req.body;

    const task = await Task.create({
      title,
      description: description ? encrypt(description) : '',
      status: status || 'todo',
      user: req.user._id
    });

    // Return decrypted version
    const taskObj = task.toObject();
    taskObj.description = description || '';

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: { task: taskObj }
    });
  } catch (err) {
    next(err);
  }
};

// @PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const { title, description, status } = req.body;

    if (title !== undefined) task.title = title;
    if (status !== undefined) task.status = status;
    if (description !== undefined) task.description = description ? encrypt(description) : '';

    await task.save();

    const taskObj = task.toObject();
    taskObj.description = description !== undefined ? description : (task.description ? decrypt(task.description) : '');

    res.json({ success: true, message: 'Task updated', data: { task: taskObj } });
  } catch (err) {
    next(err);
  }
};

// @DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };
