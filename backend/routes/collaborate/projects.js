const express  = require('express');
const router   = express.Router();
const Project  = require('../../models/Project');
const Student  = require('../../models/Student');
const Invitation = require('../../models/Invitation');
const { collaborateAuth } = require('../../middleware/collaborateAuth');
const { getRecommendations } = require('../../utils/recommendationEngine');

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/collaborate/projects/
// Create a project (student auth required)
// ─────────────────────────────────────────────────────────────────────────────
router.post('/', collaborateAuth, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Student access only' });
    }

    const { title, description, domain, requiredSkills, teamSize, deadline, tags } = req.body;

    if (!title || !description) {
      return res.status(400).json({ error: 'title and description are required' });
    }

    const project = await Project.create({
      title,
      description,
      domain,
      requiredSkills: requiredSkills || [],
      teamSize:       teamSize || 4,
      deadline,
      tags:           tags || [],
      createdBy:      req.user.id,
      status:         'open',
    });

    return res.status(201).json({ project });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/projects/
// List open projects, supports ?domain=&search=
// ─────────────────────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { domain, search } = req.query;
    const query = { status: 'open' };

    if (domain)  query.domain = domain;
    if (search)  query.title  = { $regex: search, $options: 'i' };

    const projects = await Project.find(query)
      .populate('createdBy', 'name email department year college')
      .populate('teamId', 'name members strengthScore')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ projects, total: projects.length });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/projects/:id
// Get project detail with populated team
// ─────────────────────────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('createdBy', 'name email department year')
      .populate({
        path: 'teamId',
        populate: { path: 'members.student', select: 'name email department year technicalSkills' },
      })
      .lean();

    if (!project) return res.status(404).json({ error: 'Project not found' });
    return res.json({ project });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/projects/:id/recommendations
// Run recommendation engine and return top 20 candidates
// ─────────────────────────────────────────────────────────────────────────────
router.get('/:id/recommendations', collaborateAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).lean();
    if (!project) return res.status(404).json({ error: 'Project not found' });

    // Fetch all students (excluding password)
    const allStudents = await Student.find({}).select('-password').lean();

    // Collect already-invited student IDs to this project
    const existingInvitations = await Invitation.find({
      projectId: project._id,
      status: { $ne: 'rejected' },
    }).select('toStudent').lean();
    const invitedIds = existingInvitations.map(inv => inv.toStudent.toString());

    // Collect existing team members if team is formed
    let existingTeamMemberIds = [];
    if (project.teamId) {
      const Team = require('../../models/Team');
      const team = await Team.findById(project.teamId).lean();
      if (team) {
        existingTeamMemberIds = team.members.map(m => m.student.toString());
      }
    }

    // Merge invited + team members for filtering
    const filterOut = [...new Set([...existingTeamMemberIds, ...invitedIds])];

    const recommendations = getRecommendations(project, allStudents, filterOut);

    return res.json({ recommendations, total: recommendations.length });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/collaborate/projects/:id
// Update project (creator only)
// ─────────────────────────────────────────────────────────────────────────────
router.put('/:id', collaborateAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (project.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Only the project creator can update it' });
    }

    const allowed = ['title', 'description', 'domain', 'requiredSkills', 'teamSize', 'deadline', 'status', 'tags'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const updated = await Project.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true });
    return res.json({ project: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/collaborate/projects/:id
// Delete project (creator only)
// ─────────────────────────────────────────────────────────────────────────────
router.delete('/:id', collaborateAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (project.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Only the project creator can delete it' });
    }

    await Project.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/collaborate/projects/:id/join
// Student requests to join a project (creates a self-invitation with pending status)
// ─────────────────────────────────────────────────────────────────────────────
router.post('/:id/join', collaborateAuth, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Student access only' });
    }

    const project = await Project.findById(req.params.id).lean();
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (project.status !== 'open') {
      return res.status(400).json({ error: 'This project is not accepting new members' });
    }

    // Check if already invited / already requested
    const existing = await Invitation.findOne({
      projectId:  project._id,
      toStudent:  req.user.id,
      status:     'pending',
    });
    if (existing) {
      return res.status(409).json({ error: 'You have already requested to join this project' });
    }

    // Self-request: fromStudent === toStudent
    const invitation = await Invitation.create({
      fromStudent: req.user.id,
      toStudent:   req.user.id,
      projectId:   project._id,
      teamId:      project.teamId || undefined,
      message:     req.body.message || 'I would like to join this project.',
      status:      'pending',
    });

    return res.status(201).json({ invitation, message: 'Join request sent to project creator' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
