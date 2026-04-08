const express = require('express');
const Task = require('../models/Task');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Create a new task
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, team, assignee, priority, dueDate } = req.body;

    if (!title || !team) {
      return res.status(400).json({ message: 'Title and Team ID are required' });
    }

    const task = new Task({
      title,
      team,
      assignee: assignee || 'Unassigned',
      priority: priority || 'Medium',
      dueDate: dueDate ? new Date(dueDate) : undefined,
      createdBy: req.user.id
    });

    await task.save();
    
    // Populate team reference
    await task.populate('team', 'name');

    res.status(201).json({ message: 'Task created successfully', task });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all tasks across all teams (Teacher view)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate('team', 'name')
      .populate('createdBy', 'fullName')
      .sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all tasks for a specific team (Student view)
router.get('/team/:teamId', authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find({ team: req.params.teamId })
      .populate('team', 'name')
      .populate('createdBy', 'fullName')
      .sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update a task (status, etc.)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { status, priority, assignee } = req.body;
    
    const updates = {};
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;
    if (assignee !== undefined) updates.assignee = assignee;

    const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true })
      .populate('team', 'name');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json({ message: 'Task updated successfully', task });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete a task
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
