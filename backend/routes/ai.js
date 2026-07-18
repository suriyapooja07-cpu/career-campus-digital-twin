const router = require('express').Router();
const auth = require('../middleware/auth');
const { predictDomain, generateResume, interviewQuestions, trainingAdvice } = require('../controllers/aiController');

router.post('/predict-domain', auth, predictDomain);
router.post('/generate-resume', auth, generateResume);
router.post('/interview-questions', auth, interviewQuestions);
router.post('/training-advice', auth, trainingAdvice);

module.exports = router;
