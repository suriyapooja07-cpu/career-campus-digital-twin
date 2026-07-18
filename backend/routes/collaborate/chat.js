const express  = require('express');
const router   = express.Router();
const Message  = require('../../models/Message');
const Team     = require('../../models/Team');
const { collaborateAuth } = require('../../middleware/collaborateAuth');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/chat/:teamId
// Get last 100 messages for a team (sender name populated)
// ─────────────────────────────────────────────────────────────────────────────
router.get('/:teamId', collaborateAuth, async (req, res) => {
  try {
    const { teamId } = req.params;

    // Verify team exists
    const team = await Team.findById(teamId).lean();
    if (!team) return res.status(404).json({ error: 'Team not found' });

    const messages = await Message.find({ teamId })
      .populate('sender', 'name email')
      .sort({ timestamp: -1 })
      .limit(100)
      .lean();

    // Return in chronological order
    messages.reverse();

    return res.json({ messages, total: messages.length });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/collaborate/chat/:teamId
// Post a new message { content }
// ─────────────────────────────────────────────────────────────────────────────
router.post('/:teamId', collaborateAuth, async (req, res) => {
  try {
    const { teamId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    // Verify team exists
    const team = await Team.findById(teamId).lean();
    if (!team) return res.status(404).json({ error: 'Team not found' });

    const message = await Message.create({
      teamId,
      sender:    req.user.id,
      content:   content.trim(),
      timestamp: new Date(),
    });

    const populated = await Message.findById(message._id)
      .populate('sender', 'name email')
      .lean();

    return res.status(201).json({ message: populated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
