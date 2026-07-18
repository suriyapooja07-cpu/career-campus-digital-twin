const express    = require('express');
const router     = express.Router();
const Invitation = require('../../models/Invitation');
const Team       = require('../../models/Team');
const Project    = require('../../models/Project');
const Student    = require('../../models/Student');
const { collaborateAuth } = require('../../middleware/collaborateAuth');
const { getRecommendations } = require('../../utils/recommendationEngine');

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/collaborate/invitations/
// Send invitation: { toStudentId, projectId, teamId, message }
// ─────────────────────────────────────────────────────────────────────────────
router.post('/', collaborateAuth, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Student access only' });
    }

    const { toStudentId, projectId, teamId, message } = req.body;
    if (!toStudentId || !projectId) {
      return res.status(400).json({ error: 'toStudentId and projectId are required' });
    }

    // Prevent self-invitation
    if (toStudentId.toString() === req.user.id) {
      return res.status(400).json({ error: 'Cannot invite yourself' });
    }

    // Prevent duplicate invitations
    const existing = await Invitation.findOne({
      fromStudent: req.user.id,
      toStudent:   toStudentId,
      projectId,
      status:      'pending',
    });
    if (existing) {
      return res.status(409).json({ error: 'Invitation already sent to this student for this project' });
    }

    // Run recommendation engine to get compatibility score
    const project    = await Project.findById(projectId).lean();
    const toStudent  = await Student.findById(toStudentId).select('-password').lean();

    if (!project)   return res.status(404).json({ error: 'Project not found' });
    if (!toStudent) return res.status(404).json({ error: 'Target student not found' });

    let existingTeamMemberIds = [];
    if (teamId) {
      const team = await Team.findById(teamId).lean();
      if (team) existingTeamMemberIds = team.members.map(m => m.student.toString());
    }

    // Score only the target student
    const recs = getRecommendations(project, [toStudent], existingTeamMemberIds);
    const match = recs.length > 0 ? recs[0] : { score: 0, matchingSkills: [], missingSkills: [], reason: '' };

    const invitation = await Invitation.create({
      fromStudent:        req.user.id,
      toStudent:          toStudentId,
      projectId,
      teamId:             teamId || undefined,
      message:            message || '',
      compatibilityScore: match.score,
      matchingSkills:     match.matchingSkills,
      missingSkills:      match.missingSkills,
      reason:             match.reason,
      status:             'pending',
    });

    return res.status(201).json({ invitation });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/invitations/received
// Get all invitations sent TO current user
// ─────────────────────────────────────────────────────────────────────────────
router.get('/received', collaborateAuth, async (req, res) => {
  try {
    const invitations = await Invitation.find({ toStudent: req.user.id })
      .populate('fromStudent', 'name email department year')
      .populate('projectId',   'title domain description requiredSkills status')
      .populate('teamId',      'name strengthScore')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ invitations, total: invitations.length });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/invitations/sent
// Get all invitations sent BY current user
// ─────────────────────────────────────────────────────────────────────────────
router.get('/sent', collaborateAuth, async (req, res) => {
  try {
    const invitations = await Invitation.find({ fromStudent: req.user.id })
      .populate('toStudent',  'name email department year')
      .populate('projectId',  'title domain description requiredSkills status')
      .populate('teamId',     'name strengthScore')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ invitations, total: invitations.length });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/collaborate/invitations/:id/accept
// Accept invitation: add student to team, update project teamId if needed
// ─────────────────────────────────────────────────────────────────────────────
router.put('/:id/accept', collaborateAuth, async (req, res) => {
  try {
    const invitation = await Invitation.findById(req.params.id);
    if (!invitation) return res.status(404).json({ error: 'Invitation not found' });

    if (invitation.toStudent.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to accept this invitation' });
    }

    if (invitation.status !== 'pending') {
      return res.status(400).json({ error: `Invitation is already ${invitation.status}` });
    }

    invitation.status = 'accepted';
    await invitation.save();

    // Add student to team if teamId present
    if (invitation.teamId) {
      const team = await Team.findById(invitation.teamId);
      if (team) {
        const alreadyMember = team.members.some(
          m => m.student.toString() === req.user.id
        );
        if (!alreadyMember) {
          team.members.push({ student: req.user.id, role: 'member', joinedAt: new Date() });
          await team.save();
        }

        // Update project with teamId if not already set
        if (invitation.projectId) {
          await Project.findByIdAndUpdate(
            invitation.projectId,
            { $set: { teamId: invitation.teamId } },
            { new: false }
          );
        }

        // Add to student's teamHistory
        await Student.findByIdAndUpdate(req.user.id, {
          $push: {
            teamHistory: {
              teamId:    invitation.teamId,
              projectId: invitation.projectId,
              role:      'member',
            },
          },
        });
      }
    }

    const updated = await Invitation.findById(req.params.id)
      .populate('fromStudent', 'name email')
      .populate('projectId',   'title domain')
      .populate('teamId',      'name')
      .lean();

    return res.json({ invitation: updated, message: 'Invitation accepted' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/collaborate/invitations/:id/reject
// Reject an invitation
// ─────────────────────────────────────────────────────────────────────────────
router.put('/:id/reject', collaborateAuth, async (req, res) => {
  try {
    const invitation = await Invitation.findById(req.params.id);
    if (!invitation) return res.status(404).json({ error: 'Invitation not found' });

    if (invitation.toStudent.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to reject this invitation' });
    }

    if (invitation.status !== 'pending') {
      return res.status(400).json({ error: `Invitation is already ${invitation.status}` });
    }

    invitation.status = 'rejected';
    await invitation.save();

    return res.json({ invitation, message: 'Invitation rejected' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
