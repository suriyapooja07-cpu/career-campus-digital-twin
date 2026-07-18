const express  = require('express');
const router   = express.Router();
const Team     = require('../../models/Team');
const Student  = require('../../models/Student');
const Project  = require('../../models/Project');
const { collaborateAuth } = require('../../middleware/collaborateAuth');

/**
 * Calculate team strength score:
 * Average of ALL technical skill ratings across ALL members.
 * Returns 0-100 (rating scale 0-5, so we multiply avg by 20).
 */
async function calculateTeamStrength(memberIds) {
  const students = await Student.find({ _id: { $in: memberIds } }).lean();
  if (!students.length) return 0;

  let totalSum = 0;
  let totalCount = 0;

  for (const student of students) {
    const skills = student.technicalSkills || {};
    const vals = Object.values(skills).filter(v => typeof v === 'number');
    totalSum   += vals.reduce((s, v) => s + v, 0);
    totalCount += vals.length;
  }

  if (totalCount === 0) return 0;
  return Math.round(((totalSum / totalCount) / 5) * 100 * 10) / 10;
}

/**
 * Compute missing skills: required skills where ALL members have rating < 2
 */
async function computeMissingSkills(requiredSkills, memberIds) {
  if (!requiredSkills || requiredSkills.length === 0) return [];
  const students = await Student.find({ _id: { $in: memberIds } }).lean();

  return requiredSkills.filter(skill => {
    const key = skill.charAt(0).toLowerCase() + skill.slice(1);
    return students.every(s => {
      const skills = s.technicalSkills || {};
      return (skills[key] || skills[skill] || 0) < 2;
    });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/collaborate/teams/
// Create a team: { projectId, name, memberIds[] }
// ─────────────────────────────────────────────────────────────────────────────
router.post('/', collaborateAuth, async (req, res) => {
  try {
    const { projectId, name, memberIds } = req.body;
    if (!projectId || !name) {
      return res.status(400).json({ error: 'projectId and name are required' });
    }

    const ids = memberIds && memberIds.length ? memberIds : [req.user.id];

    const strengthScore  = await calculateTeamStrength(ids);

    // Get required skills from project for missing skills calc
    let missingSkills = [];
    const project = await Project.findById(projectId).lean();
    if (project && project.requiredSkills) {
      missingSkills = await computeMissingSkills(project.requiredSkills, ids);
    }

    const members = ids.map(id => ({
      student:  id,
      role:     id.toString() === req.user.id ? 'creator' : 'member',
      joinedAt: new Date(),
    }));

    const team = await Team.create({
      projectId,
      name,
      members,
      strengthScore,
      missingSkills,
    });

    // Update project with teamId
    await Project.findByIdAndUpdate(projectId, { $set: { teamId: team._id } });

    // Update each member's teamHistory
    await Student.updateMany(
      { _id: { $in: ids } },
      {
        $push: {
          teamHistory: {
            teamId:    team._id,
            projectId: projectId,
            role:      'member',
          },
        },
      }
    );

    const populated = await Team.findById(team._id)
      .populate('members.student', 'name email department year')
      .populate('projectId', 'title domain')
      .lean();

    return res.status(201).json({ team: populated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/teams/my
// Get the current user's team
// ─────────────────────────────────────────────────────────────────────────────
router.get('/my', collaborateAuth, async (req, res) => {
  try {
    const team = await Team.findOne({ 'members.student': req.user.id })
      .populate('members.student', 'name email department year technicalSkills softSkills')
      .populate('projectId', 'title domain status deadline requiredSkills')
      .lean();

    if (!team) return res.status(404).json({ error: 'No team found for this user' });
    return res.json({ team });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/teams/:id
// Get team dashboard: members, project, tasks, strengthScore, missingSkills
// ─────────────────────────────────────────────────────────────────────────────
router.get('/:id', collaborateAuth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('members.student', 'name email department year technicalSkills softSkills learningGoals githubUrl linkedinUrl')
      .populate('projectId', 'title domain description status deadline requiredSkills teamSize createdBy')
      .populate('tasks.assignedTo', 'name email')
      .lean();

    if (!team) return res.status(404).json({ error: 'Team not found' });
    return res.json({ team });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/collaborate/teams/:id/tasks
// Add a task to the team
// ─────────────────────────────────────────────────────────────────────────────
router.post('/:id/tasks', collaborateAuth, async (req, res) => {
  try {
    const { title, description, assignedTo, status } = req.body;
    if (!title) return res.status(400).json({ error: 'Task title is required' });

    const newTask = {
      title,
      description: description || '',
      assignedTo:  assignedTo  || null,
      status:      status      || 'todo',
      createdAt:   new Date(),
    };

    const team = await Team.findByIdAndUpdate(
      req.params.id,
      { $push: { tasks: newTask } },
      { new: true }
    ).populate('tasks.assignedTo', 'name email');

    if (!team) return res.status(404).json({ error: 'Team not found' });
    return res.status(201).json({ tasks: team.tasks });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/collaborate/teams/:id/tasks/:taskId
// Update task status
// ─────────────────────────────────────────────────────────────────────────────
router.put('/:id/tasks/:taskId', collaborateAuth, async (req, res) => {
  try {
    const { title, description, assignedTo, status } = req.body;

    const updateFields = {};
    if (title       !== undefined) updateFields['tasks.$.title']       = title;
    if (description !== undefined) updateFields['tasks.$.description'] = description;
    if (assignedTo  !== undefined) updateFields['tasks.$.assignedTo']  = assignedTo;
    if (status      !== undefined) updateFields['tasks.$.status']      = status;

    const team = await Team.findOneAndUpdate(
      { _id: req.params.id, 'tasks._id': req.params.taskId },
      { $set: updateFields },
      { new: true }
    ).populate('tasks.assignedTo', 'name email');

    if (!team) return res.status(404).json({ error: 'Team or task not found' });
    return res.json({ tasks: team.tasks });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/collaborate/teams/:id/tasks/:taskId
// Delete a task from the team
// ─────────────────────────────────────────────────────────────────────────────
router.delete('/:id/tasks/:taskId', collaborateAuth, async (req, res) => {
  try {
    const team = await Team.findByIdAndUpdate(
      req.params.id,
      { $pull: { tasks: { _id: req.params.taskId } } },
      { new: true }
    );

    if (!team) return res.status(404).json({ error: 'Team not found' });
    return res.json({ tasks: team.tasks, message: 'Task deleted' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
