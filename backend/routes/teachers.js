const router = require('express').Router();
const auth = require('../middleware/auth');
const { getStudents, getAnalytics, getRecommendations } = require('../controllers/teacherController');

function teacherOnly(req, res, next) {
    if (req.user.role !== 'teacher') {
        return res.status(403).json({ message: 'Access denied. Teachers only.' });
    }
    next();
}

router.get('/students', auth, teacherOnly, getStudents);
router.get('/analytics', auth, teacherOnly, getAnalytics);
router.get('/recommendations', auth, teacherOnly, getRecommendations);

module.exports = router;
