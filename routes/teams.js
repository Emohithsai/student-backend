const express = require('express');
const Team = require('../models/Team');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Create a new team
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, memberIds } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Team name is required' });
    }

    // Include the user who created it as the lead, and ensure they are also in the members array if not already
    const leaderId = req.user.id;
    let newMembers = Array.isArray(memberIds) ? [...memberIds] : [];
    
    if (!newMembers.includes(leaderId)) {
      newMembers.push(leaderId);
    }

    const team = new Team({
      name,
      lead: leaderId,
      members: newMembers,
      progress: 0,
      status: 'Not Started'
    });

    await team.save();

    // Populate user references before returning
    await team.populate('lead', 'fullName email');
    await team.populate('members', 'fullName email college');

    res.status(201).json({ message: 'Team created successfully', team });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all teams (primarily for teachers)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const teams = await Team.find()
      .populate('lead', 'fullName email')
      .populate('members', 'fullName email college')
      .sort({ createdAt: -1 });
    res.status(200).json(teams);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get teams for the logged-in user
router.get('/my-team', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const teams = await Team.find({ members: userId })
      .populate('lead', 'fullName email')
      .populate('members', 'fullName email college')
      .sort({ createdAt: -1 });
    res.status(200).json(teams);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Assuming teachers might update feedback, progress, or status
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { progress, status, feedback, members } = req.body;
    
    // Only update allowed fields
    const updates = {};
    if (progress !== undefined) updates.progress = progress;
    if (status !== undefined) updates.status = status;
    if (feedback !== undefined) updates.feedback = feedback;
    if (members !== undefined) updates.members = members;

    const team = await Team.findByIdAndUpdate(req.params.id, updates, { new: true })
      .populate('lead', 'fullName email')
      .populate('members', 'fullName email college');

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    res.status(200).json({ message: 'Team updated successfully', team });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete a team
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }
    res.status(200).json({ message: 'Team deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
