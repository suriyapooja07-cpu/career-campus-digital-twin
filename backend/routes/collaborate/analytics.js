const express    = require('express');
const router     = express.Router();
const Student    = require('../../models/Student');
const Project    = require('../../models/Project');
const Team       = require('../../models/Team');
const Invitation = require('../../models/Invitation');
const { collaborateAuth } = require('../../middleware/collaborateAuth');

/** Faculty-only guard */
function facultyOnly(req, res, next) {
  if (!req.user || req.user.role !== 'faculty') {
    return res.status(403).json({ error: 'Faculty access only' });
  }
  return next();
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/analytics/overview
// { totalStudents, activeProjects, teamsFormed, totalInvitations }
// ─────────────────────────────────────────────────────────────────────────────
router.get('/overview', collaborateAuth, facultyOnly, async (req, res) => {
  try {
    const [totalStudents, activeProjects, teamsFormed, totalInvitations] = await Promise.all([
      Student.countDocuments(),
      Project.countDocuments({ status: 'open' }),
      Team.countDocuments(),
      Invitation.countDocuments(),
    ]);

    return res.json({ totalStudents, activeProjects, teamsFormed, totalInvitations });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/analytics/skills
// Top 10 skills by average rating across all students
// ─────────────────────────────────────────────────────────────────────────────
router.get('/skills', collaborateAuth, facultyOnly, async (req, res) => {
  try {
    const students = await Student.find({}).select('technicalSkills').lean();

    const skillTotals = {};
    const skillCounts = {};

    for (const student of students) {
      const skills = student.technicalSkills || {};
      for (const [key, val] of Object.entries(skills)) {
        if (typeof val !== 'number') continue;
        skillTotals[key] = (skillTotals[key] || 0) + val;
        skillCounts[key] = (skillCounts[key] || 0) + 1;
      }
    }

    const skillAverages = Object.keys(skillTotals).map(skill => ({
      skill,
      averageRating: skillCounts[skill] > 0
        ? Math.round((skillTotals[skill] / skillCounts[skill]) * 100) / 100
        : 0,
      totalStudents: skillCounts[skill] || 0,
    }));

    skillAverages.sort((a, b) => b.averageRating - a.averageRating);

    return res.json({ skills: skillAverages.slice(0, 10) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/analytics/departments
// Group students by department, count
// ─────────────────────────────────────────────────────────────────────────────
router.get('/departments', collaborateAuth, facultyOnly, async (req, res) => {
  try {
    const result = await Student.aggregate([
      {
        $group: {
          _id:   '$department',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      {
        $project: {
          _id:        0,
          department: '$_id',
          count:      1,
        },
      },
    ]);

    return res.json({ departments: result });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/analytics/domains
// Group projects by domain, count
// ─────────────────────────────────────────────────────────────────────────────
router.get('/domains', collaborateAuth, facultyOnly, async (req, res) => {
  try {
    const result = await Project.aggregate([
      {
        $group: {
          _id:   '$domain',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      {
        $project: {
          _id:    0,
          domain: '$_id',
          count:  1,
        },
      },
    ]);

    return res.json({ domains: result });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/analytics/students
// Paginated list of all students with profile summary
// Query: ?page=1&limit=20
// ─────────────────────────────────────────────────────────────────────────────
router.get('/students', collaborateAuth, facultyOnly, async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page,  10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const skip  = (page - 1) * limit;

    const [students, total] = await Promise.all([
      Student.find({})
        .select('name email department year college learningGoals technicalSkills softSkills createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Student.countDocuments(),
    ]);

    return res.json({
      students,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
