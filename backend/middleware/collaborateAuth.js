const jwt     = require('jsonwebtoken');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');

/**
 * Strict auth middleware — rejects if no valid token.
 * Attaches req.user = { id, role, name, email }
 */
async function collaborateAuth(req, res, next) {
  try {
    const authHeader = req.headers['authorization'] || req.headers['Authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Malformed authorization header' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtErr) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Try Student first, then Faculty
    let user = await Student.findById(decoded.id).lean();
    if (user) {
      req.user = { id: user._id.toString(), role: user.role || 'student', name: user.name, email: user.email };
      return next();
    }

    user = await Faculty.findById(decoded.id).lean();
    if (user) {
      req.user = { id: user._id.toString(), role: user.role || 'faculty', name: user.name, email: user.email };
      return next();
    }

    return res.status(401).json({ error: 'User not found' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

/**
 * Optional auth middleware — does NOT reject if token is absent/invalid.
 * Attaches req.user if a valid token is present.
 */
async function collaborateAuthOptional(req, res, next) {
  try {
    const authHeader = req.headers['authorization'] || req.headers['Authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.split(' ')[1];
    if (!token) return next();

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return next();
    }

    let user = await Student.findById(decoded.id).lean();
    if (user) {
      req.user = { id: user._id.toString(), role: user.role || 'student', name: user.name, email: user.email };
      return next();
    }

    user = await Faculty.findById(decoded.id).lean();
    if (user) {
      req.user = { id: user._id.toString(), role: user.role || 'faculty', name: user.name, email: user.email };
    }

    return next();
  } catch {
    return next();
  }
}

module.exports = { collaborateAuth, collaborateAuthOptional };
