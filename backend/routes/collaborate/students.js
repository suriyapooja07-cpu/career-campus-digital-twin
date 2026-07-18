const express  = require('express');
const router   = express.Router();
const Student  = require('../../models/Student');
const { collaborateAuth } = require('../../middleware/collaborateAuth');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/students/
// Faculty only — list all students, supports ?search=&department=&skill=
// ─────────────────────────────────────────────────────────────────────────────
router.get('/', collaborateAuth, async (req, res) => {
  try {
    if (req.user.role !== 'faculty') {
      return res.status(403).json({ error: 'Faculty access only' });
    }

    const { search, department, skill } = req.query;
    const query = {};

    if (department) query.department = { $regex: department, $options: 'i' };
    if (search)     query.name       = { $regex: search,     $options: 'i' };

    let students = await Student.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    // Filter by skill rating (>= 1) if provided
    if (skill) {
      const skillKey = skill.trim();
      students = students.filter(s => {
        const skills = s.technicalSkills || {};
        return (skills[skillKey] || 0) >= 1;
      });
    }

    return res.json({ students, total: students.length });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/students/profile
// Get own profile (auth required)
// ─────────────────────────────────────────────────────────────────────────────
router.get('/profile', collaborateAuth, async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select('-password').lean();
    if (!student) return res.status(404).json({ error: 'Student not found' });
    return res.json({ student });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/collaborate/students/profile
// Update own profile (auth required)
// ─────────────────────────────────────────────────────────────────────────────
router.put('/profile', collaborateAuth, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Student access only' });
    }

    // Fields that can be updated
    const allowed = [
      'name', 'registerNumber', 'department', 'year', 'college',
      'technicalSkills', 'softSkills', 'learningGoals',
      'githubUrl', 'linkedinUrl', 'resumeUrl', 'certificates',
    ];

    const updates = {};
    allowed.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const student = await Student.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: false }
    ).select('-password');

    if (!student) return res.status(404).json({ error: 'Student not found' });
    return res.json({ student });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/collaborate/students/:id
// Public — get any student's profile
// ─────────────────────────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).select('-password').lean();
    if (!student) return res.status(404).json({ error: 'Student not found' });
    return res.json({ student });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
