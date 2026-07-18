const router = require('express').Router();
const auth = require('../middleware/auth');
const { getProfile, updateProfile, predict, getResume, generateResume, getInterview } = require('../controllers/studentController');

router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.post('/predict', auth, predict);
router.get('/resume', auth, getResume);
router.post('/resume/generate', auth, generateResume);
router.get('/interview', auth, getInterview);

module.exports = router;
