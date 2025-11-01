const express = require('express');
const router = express.Router();

const {
  createTask,
  listTasks,
  getTaskById,
  updateTask
} = require('../services/task.service');

router.post('/', (req, res) => {
  const { title, description, priority, due_date, status } = req.body;

  
  if (!title || !due_date || !priority) {
    return res.status(400).json({ error: 'Missing required fields: title, priority, due_date' });
  }
  
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due_date)) {
    return res.status(400).json({ error: 'due_date must be in YYYY-MM-DD format' });
  }

  try {
    const task = createTask({ title, description, priority, due_date, status });
    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create task' });
  }
});


router.get('/', (req, res) => {
  const { status, priority, sort, order } = req.query;
  try {
    const tasks = listTasks({ status, priority, sort, order });
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});


router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid id' });

  const body = req.body;
  try {
    const updated = updateTask(id, body);
    if (!updated) return res.status(404).json({ error: 'Task not found' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update task' });
  }
});


router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid id' });
  const task = getTaskById(id);
  if (!task) return res.status(404).json({ error: 'Not found' });
  res.json(task);
});

module.exports = router;
