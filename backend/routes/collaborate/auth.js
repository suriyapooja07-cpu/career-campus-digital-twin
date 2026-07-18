const express  = require('express');
const router   = express.Router();
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const Student  = require('../../models/Student');
const Faculty  = require('../../models/Faculty');

/** Sign a JWT token */
function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/collaborate/auth/register
// ─────────────────────────────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const {
      name, email, password, registerNumber, department, year, college,
      technicalSkills, softSkills, learningGoals, githubUrl, linkedinUrl,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'name, email and password are required' });
    }

    const existing = await Student.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const studentData = {
      name,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      registerNumber,
      department,
      year,
      college,
    };
    if (technicalSkills) studentData.technicalSkills = technicalSkills;
    if (softSkills)      studentData.softSkills      = softSkills;
    if (learningGoals)  studentData.learningGoals   = learningGoals;
    if (githubUrl)      studentData.githubUrl        = githubUrl;
    if (linkedinUrl)    studentData.linkedinUrl      = linkedinUrl;

    const student = await Student.create(studentData);

    const token = signToken({ id: student._id, role: 'student' });

    return res.status(201).json({
      token,
      user: {
        _id:            student._id,
        id:             student._id,
        name:           student.name,
        email:          student.email,
        role:           student.role,
        department:     student.department,
        year:           student.year,
        college:        student.college,
        registerNumber: student.registerNumber,
        technicalSkills: student.technicalSkills,
        softSkills:      student.softSkills,
        learningGoals:   student.learningGoals,
        githubUrl:       student.githubUrl,
        linkedinUrl:     student.linkedinUrl,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/collaborate/auth/login
// ─────────────────────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    const student = await Student.findOne({ email: email.toLowerCase().trim() });
    if (!student) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, student.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signToken({ id: student._id, role: 'student' });

    return res.json({
      token,
      user: {
        _id:            student._id,
        id:             student._id,
        name:           student.name,
        email:          student.email,
        role:           student.role,
        department:     student.department,
        year:           student.year,
        college:        student.college,
        registerNumber: student.registerNumber,
        technicalSkills: student.technicalSkills,
        softSkills:      student.softSkills,
        learningGoals:   student.learningGoals,
        githubUrl:       student.githubUrl,
        linkedinUrl:     student.linkedinUrl,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/collaborate/auth/faculty/register
// ─────────────────────────────────────────────────────────────────────────────
router.post('/faculty/register', async (req, res) => {
  try {
    const { name, email, password, department, college } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'name, email and password are required' });
    }

    const existing = await Faculty.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const faculty = await Faculty.create({
      name,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      department,
      college,
    });

    const token = signToken({ id: faculty._id, role: 'faculty' });

    return res.status(201).json({
      token,
      user: {
        id:         faculty._id,
        name:       faculty.name,
        email:      faculty.email,
        role:       faculty.role,
        department: faculty.department,
        college:    faculty.college,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/collaborate/auth/faculty/login
// ─────────────────────────────────────────────────────────────────────────────
router.post('/faculty/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    const faculty = await Faculty.findOne({ email: email.toLowerCase().trim() });
    if (!faculty) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, faculty.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signToken({ id: faculty._id, role: 'faculty' });

    return res.json({
      token,
      user: {
        id:         faculty._id,
        name:       faculty.name,
        email:      faculty.email,
        role:       faculty.role,
        department: faculty.department,
        college:    faculty.college,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
